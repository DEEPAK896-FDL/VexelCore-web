import type { IntentScoreResult, SignalMatch, UrlScoreResult, UrlSignal, VerdictLabel } from './types';

interface RuleDefinition {
  name: string;
  weight: number;
  pattern: RegExp;
}

const INTENT_RULES: RuleDefinition[] = [
  {
    name: 'USSD call-forwarding (*21* / *61* / *67*)',
    weight: 0.72,
    pattern: /(?:dial|call|press|enter)?\s*\*(?:21|61|67|401)\*[0-9*#]+/i,
  },
  {
    name: 'Malicious APK download lure',
    weight: 0.68,
    pattern: /\b[\w-]+\.apk\b|download\s+(?:the\s+)?(?:app|apk|update)\s+from/i,
  },
  {
    name: 'Urgent KYC / PAN / Aadhaar threat',
    weight: 0.58,
    pattern: /\b(?:kyc|pan\s*card|aadhaar|re-?kyc)\b[^.!?\n]{0,45}\b(?:suspend|block|expire|update|verify|freeze|pending)\b|\b(?:suspend|block|expire|update|verify|freeze)\b[^.!?\n]{0,45}\b(?:kyc|pan|aadhaar)\b/i,
  },
  {
    name: 'E-challan / traffic fine lure',
    weight: 0.56,
    pattern: /\b(?:e-?challan|traffic\s+challan|parivahan|pending\s+fine|court\s+notice)\b/i,
  },
  {
    name: 'Electricity / utility disconnection threat',
    weight: 0.55,
    pattern: /\b(?:electricity|power|meter|bill)\b[^.!?\n]{0,40}\b(?:disconnect|cut\s*off|tonight|9\s*pm|10\s*pm|overdue)\b/i,
  },
  {
    name: 'Account block / freeze coercion',
    weight: 0.48,
    pattern: /\b(?:account|upi|card|netbanking|wallet)\b[^.!?\n]{0,35}\b(?:blocked|suspended|frozen|deactivated|closed|hold)\b/i,
  },
  {
    name: 'OTP / PIN / CVV solicitation',
    weight: 0.52,
    pattern: /\b(?:share|send|enter|confirm|tell)\b[^.!?\n]{0,25}\b(?:otp|pin|cvv|mpin|upi\s*pin)\b/i,
  },
  {
    name: 'Urgency / artificial deadline',
    weight: 0.32,
    pattern: /\b(?:urgent|immediately|within\s+\d+\s*(?:min|mins|minutes|hr|hrs|hours)|today\s+only|last\s+warning|act\s+now)\b/i,
  },
  {
    name: 'Shortened or lookalike URL',
    weight: 0.46,
    pattern: /(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|is\.gd|shorturl\.at)\/[^\s]+|https?:\/\/(?:[\w-]+\.)?(?:sbi-kyc|hdfc-update|icici-verify|parivahan-pay|echallan-gov|indiapost-track)[^\s]*/i,
  },
];

const BENIGN_REASSURANCE_PATTERN =
  /\b(?:if\s+not\s+done\s+by\s+you|do\s+not\s+share\s+otp|never\s+share\s+otp|avl\s+bal|available\s+balance|debited\s+by\s+rs\.?|credited\s+with\s+rs\.?)\b/i;

function labelFromRisk(risk: number): VerdictLabel {
  if (risk >= 0.65) return 'SMISHING';
  if (risk >= 0.35) return 'SUSPICIOUS';
  return 'BENIGN';
}

/**
 * Deterministic, explainable intent scoring engine.
 * Combines independent signal weights using noisy-OR: 1 - product(1 - w_i).
 */
export function scoreIntentRules(text: string): IntentScoreResult {
  const start = performance.now();
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      risk: 0,
      label: 'BENIGN',
      signals: [],
      latencyMs: Math.max(0.05, Number((performance.now() - start).toFixed(2))),
      engine: 'rules',
    };
  }

  const signals: SignalMatch[] = [];
  let complementProduct = 1;

  for (const rule of INTENT_RULES) {
    const match = rule.pattern.exec(trimmed);
    if (match && match[0]) {
      signals.push({
        name: rule.name,
        weight: rule.weight,
        span: {
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
        },
      });
      complementProduct *= 1 - rule.weight;
    }
  }

  let risk = 1 - complementProduct;

  if (BENIGN_REASSURANCE_PATTERN.test(trimmed) && signals.length <= 1) {
    risk = Math.max(0, risk * 0.35);
  }

  risk = Number(Math.min(0.99, Math.max(0, risk)).toFixed(4));
  const latencyMs = Math.max(0.05, Number((performance.now() - start).toFixed(2)));

  return {
    risk,
    label: labelFromRisk(risk),
    signals,
    latencyMs,
    engine: 'rules',
  };
}

interface UrlRule {
  name: string;
  weight: number;
  test: (rawUrl: string, parsed: URL | null) => string | null;
}

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'shorturl.at',
  'goo.gl',
  'ow.ly',
]);

const LOOKALIKE_KEYWORDS = [
  'kyc',
  'verify',
  'update',
  'echallan',
  'parivahan',
  'sbi',
  'hdfc',
  'icici',
  'axis',
  'npci',
  'upi',
  'refund',
  'aadhaar',
  'pan',
  'reward',
];

const URL_RULES: UrlRule[] = [
  {
    name: 'Direct APK payload link',
    weight: 0.72,
    test: (raw, parsed) => {
      const target = parsed ? parsed.pathname : raw;
      return /\.apk(?:$|\?)/i.test(target) ? '.apk' : null;
    },
  },
  {
    name: 'Raw IP address host',
    weight: 0.64,
    test: (_raw, parsed) => {
      if (!parsed) return null;
      return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(parsed.hostname) ? parsed.hostname : null;
    },
  },
  {
    name: 'Punycode / IDN homograph domain',
    weight: 0.62,
    test: (_raw, parsed) => {
      if (!parsed) return null;
      return parsed.hostname.includes('xn--') ? parsed.hostname : null;
    },
  },
  {
    name: 'URL shortener obscures destination',
    weight: 0.48,
    test: (_raw, parsed) => {
      if (!parsed) return null;
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      return SHORTENER_HOSTS.has(host) ? host : null;
    },
  },
  {
    name: 'Lookalike banking / govt keyword in host',
    weight: 0.54,
    test: (_raw, parsed) => {
      if (!parsed) return null;
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      // Allow official domains to avoid false positives in demo
      if (
        host.endsWith('.gov.in') ||
        host.endsWith('.nic.in') ||
        host === 'onlinesbi.sbi' ||
        host === 'hdfcbank.com' ||
        host === 'icicibank.com'
      ) {
        return null;
      }
      const hit = LOOKALIKE_KEYWORDS.find((kw) => host.includes(kw));
      return hit ? `${hit} in ${host}` : null;
    },
  },
  {
    name: 'Unencrypted HTTP transport',
    weight: 0.25,
    test: (_raw, parsed) => {
      if (!parsed) return null;
      return parsed.protocol === 'http:' ? 'http://' : null;
    },
  },
];

export function scoreUrlRules(rawUrl: string): UrlScoreResult {
  const start = performance.now();
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      risk: 0,
      label: 'BENIGN',
      signals: [],
      latencyMs: Math.max(0.05, Number((performance.now() - start).toFixed(2))),
      engine: 'rules',
    };
  }

  let parsed: URL | null;
  try {
    parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    parsed = null;
  }

  const signals: UrlSignal[] = [];
  let complementProduct = 1;

  for (const rule of URL_RULES) {
    const matched = rule.test(trimmed, parsed);
    if (matched) {
      signals.push({ name: rule.name, weight: rule.weight, matched });
      complementProduct *= 1 - rule.weight;
    }
  }

  const risk = Number(Math.min(0.99, Math.max(0, 1 - complementProduct)).toFixed(4));
  const latencyMs = Math.max(0.05, Number((performance.now() - start).toFixed(2)));

  return {
    risk,
    label: labelFromRisk(risk),
    signals,
    latencyMs,
    engine: 'rules',
  };
}
