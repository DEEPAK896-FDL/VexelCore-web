import { lazy, Suspense } from 'react';
import { HeroSection } from '../components/landing/HeroSection';
import { BRAND } from '../config/brand';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

const EvidenceAndAttackSections = lazy(
  () => import('../components/landing/EvidenceAndAttackSections'),
);
const StickyStorySection = lazy(
  () => import('../components/landing/StickyStorySection'),
);
const TryAndArchitectureSections = lazy(
  () => import('../components/landing/TryAndArchitectureSections'),
);
const BentoAndConsoleSections = lazy(
  () => import('../components/landing/BentoAndConsoleSections'),
);
const PrivacyImpactFaqSections = lazy(
  () => import('../components/landing/PrivacyImpactFaqSections'),
);

export default function HomePage() {
  useDocumentMeta({
    title: BRAND.meta.defaultTitle,
    description: BRAND.description,
  });

  return (
    <div>
      <HeroSection />
      <Suspense fallback={<div className="h-32 bg-surface" />}>
        <EvidenceAndAttackSections />
        <StickyStorySection />
        <TryAndArchitectureSections />
        <BentoAndConsoleSections />
        <PrivacyImpactFaqSections />
      </Suspense>
    </div>
  );
}
