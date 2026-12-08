import {
  ArrowRight,
  Camera,
  CloudSun,
  LayoutDashboard,
  LogIn,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StatusBanner } from '../../components/common/StatusBanner';

export function LandingPage() {
  const { dict } = useLanguage();

  const features = [
    {
      icon: MessageSquareText,
      title: dict.landing.featureAiTitle,
      desc: dict.landing.featureAiDesc,
    },
    {
      icon: Camera,
      title: dict.landing.featureDiseaseTitle,
      desc: dict.landing.featureDiseaseDesc,
    },
    {
      icon: CloudSun,
      title: dict.landing.featureWeatherTitle,
      desc: dict.landing.featureWeatherDesc,
    },
    {
      icon: MapPin,
      title: dict.landing.featureFarmTitle,
      desc: dict.landing.featureFarmDesc,
    },
  ];

  const steps = [
    {
      title: dict.landing.step1Title,
      desc: dict.landing.step1Desc,
    },
    {
      title: dict.landing.step2Title,
      desc: dict.landing.step2Desc,
    },
    {
      title: dict.landing.step3Title,
      desc: dict.landing.step3Desc,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-agri-primary px-5 py-6 text-white shadow-card sm:px-8 sm:py-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-agri-secondary">
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>
              {dict.brand.name} · {dict.brand.kannadaName} · {dict.brand.milestoneBadge}
            </span>
          </div>

          <div className="max-w-2xl space-y-3">
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
              {dict.landing.heroTitle}
            </h1>

            <p className="text-sm leading-relaxed text-agri-secondary sm:text-base">
              {dict.landing.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="heroPrimary" fullWidth>
                <span>{dict.landing.ctaRegister}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>

            <Link to="/login" className="w-full sm:w-auto">
              <Button variant="heroOutline" fullWidth>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{dict.landing.ctaLogin}</span>
              </Button>
            </Link>

            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button variant="heroGhost" fullWidth>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>{dict.landing.ctaPreviewDashboard}</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <StatusBanner
        tone="notice"
        title={dict.common.previewOnly}
        body={dict.landing.statusNote}
      />

      <section aria-labelledby="features-heading" className="space-y-4">
        <div className="space-y-1">
          <h2 id="features-heading" className="text-2xl font-bold text-agri-ink">
            {dict.landing.featuresHeading}
          </h2>
          <p className="text-sm text-agri-muted sm:text-base">
            {dict.landing.featuresSubheading}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((item) => (
            <Card key={item.title} className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-agri-secondary text-agri-primary">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-agri-ink">{item.title}</h3>
                <p className="text-sm leading-relaxed text-agri-muted">{item.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="space-y-4">
        <h2 id="steps-heading" className="text-2xl font-bold text-agri-ink">
          {dict.landing.howItWorksHeading}
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <Card key={step.title} className="space-y-2 bg-white">
              <h3 className="text-base font-bold text-agri-primaryDark">{step.title}</h3>
              <p className="text-sm leading-relaxed text-agri-muted">{step.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="border-agri-tint bg-agri-secondary/50">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-agri-primary" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-agri-primaryDark">
              {dict.common.safetyDisclaimerTitle}
            </h2>
            <p className="text-sm leading-relaxed text-agri-ink/90">
              {dict.common.safetyDisclaimerBody}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
