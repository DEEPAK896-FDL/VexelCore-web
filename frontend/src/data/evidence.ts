export interface EvidenceStat {
  id: string;
  metric: string;
  value: string;
  context: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const VERIFIED_EVIDENCE: EvidenceStat[] = [
  {
    id: 'mha-2023-2024',
    metric: 'Reported cyber fraud losses (2023 → 2024)',
    value: '₹7,465 Cr → ₹22,846 Cr (+206%)',
    context: 'Annual reported losses across India rose 206% year-over-year.',
    sourceLabel: 'MHA, Parliament replies',
    sourceUrl: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674',
  },
  {
    id: 'ncrp-2025',
    metric: 'NCRP reported losses (2025)',
    value: '₹22,495 Cr',
    context: 'Total cyber fraud losses reported on the National Cyber Crime Reporting Portal in 2025.',
    sourceLabel: 'NCRP / MHA',
    sourceUrl: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674',
  },
  {
    id: 'ncrp-complaints',
    metric: 'Cyber fraud complaints (FY2023-24 to FY2025-26)',
    value: '53.8 lakh+',
    context: 'More than 53.8 lakh cyber fraud complaints recorded across the three-year window.',
    sourceLabel: 'PIB (PRID 2287674)',
    sourceUrl: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674',
  },
  {
    id: 'cfcfrms-saved',
    metric: 'CFCFRMS funds saved (till 30 June 2026)',
    value: '₹11,158 Cr+',
    context: 'More than ₹11,158 crore saved across more than 32.80 lakh complaints.',
    sourceLabel: 'PIB (PRID 2290377)',
    sourceUrl: 'https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2290377',
  },
  {
    id: 'dot-ussd',
    metric: 'USSD call-forwarding suspension',
    value: '15 April 2024',
    context: 'DoT suspended USSD-based call forwarding (*21* etc.); I4C has since warned of *21* scams.',
    sourceLabel: 'DoT Circular (28 Mar 2024)',
    sourceUrl: 'https://dot.gov.in/sites/default/files/28032024%20ussd.pdf',
  },
];

export const LOSS_CHART_DATA = [
  { year: '2023', lossesCrore: 7465, label: '₹7,465 Cr' },
  { year: '2024', lossesCrore: 22846, label: '₹22,846 Cr' },
  { year: '2025', lossesCrore: 22495, label: '₹22,495 Cr' },
];
