import {
  ArrowRight,
  Camera,
  CloudSun,
  IndianRupee,
  MapPin,
  MessageSquareText,
  Settings,
  Sprout,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StatusBanner } from '../../components/common/StatusBanner';
import { SAMPLE_FARMER_PROFILE } from '../../data/sampleData';

export function DashboardPage() {
  const { language, dict } = useLanguage();
  const sampleCrops =
    language === 'kn'
      ? SAMPLE_FARMER_PROFILE.primaryCropsKn
      : SAMPLE_FARMER_PROFILE.primaryCropsEn;
  const farmerName =
    language === 'kn' ? SAMPLE_FARMER_PROFILE.fullNameKn : SAMPLE_FARMER_PROFILE.fullNameEn;

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-3xl bg-agri-primary p-5 text-white shadow-card sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-agri-tint">{dict.dashboard.title}</p>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {dict.common.demoDataBadge}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {dict.dashboard.welcomePrefix} {farmerName}
            </h1>
            <p className="inline-flex items-center gap-1.5 text-sm text-agri-secondary">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{dict.dashboard.sampleFarmTag}</span>
            </p>
          </div>

          <Link to="/profile" className="w-full shrink-0 sm:w-auto">
            <Button variant="heroOutline" fullWidth>
              <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{dict.dashboard.actionProfileCta}</span>
            </Button>
          </Link>
        </div>
      </section>

      <StatusBanner
        tone="notice"
        title={dict.dashboard.previewBannerTitle}
        body={dict.dashboard.previewBannerBody}
      />

      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <h2 id="quick-actions-heading" className="text-lg font-bold text-agri-ink">
          {dict.dashboard.quickActionsHeading}
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="flex flex-col justify-between gap-4 border-agri-tint bg-white">
            <div className="space-y-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-agri-secondary text-agri-primary">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-agri-ink">{dict.dashboard.actionAiTitle}</h3>
              <p className="text-sm text-agri-muted">{dict.dashboard.actionAiDesc}</p>
            </div>
            <Link to="/assistant">
              <Button fullWidth>
                <span>{dict.dashboard.actionAiCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </Card>

          <Card className="flex flex-col justify-between gap-4 border-agri-tint bg-white">
            <div className="space-y-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-agri-secondary text-agri-primary">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-agri-ink">
                {dict.dashboard.actionDiseaseTitle}
              </h3>
              <p className="text-sm text-agri-muted">{dict.dashboard.actionDiseaseDesc}</p>
            </div>
            <Link to="/disease">
              <Button variant="secondary" fullWidth>
                <span>{dict.dashboard.actionDiseaseCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </Card>

          <Card className="flex flex-col justify-between gap-4 bg-white">
            <div className="space-y-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-agri-bg text-agri-primary">
                <Settings className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-agri-ink">
                {dict.dashboard.actionProfileTitle}
              </h3>
              <p className="text-sm text-agri-muted">{dict.dashboard.actionProfileDesc}</p>
            </div>
            <Link to="/profile">
              <Button variant="outline" fullWidth>
                <span>{dict.dashboard.actionProfileCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CloudSun className="h-5 w-5 text-agri-primary" aria-hidden="true" />
              <h2 className="text-base font-bold text-agri-ink">{dict.dashboard.weatherCardTitle}</h2>
            </div>
            <span className="rounded-full bg-agri-amberBg px-2.5 py-1 text-xs font-semibold text-agri-amberText">
              {dict.dashboard.weatherStatusBadge}
            </span>
          </div>

          <div className="rounded-xl border border-dashed border-agri-border bg-agri-bg p-4 space-y-1.5">
            <p className="text-sm font-semibold text-agri-ink">
              {dict.dashboard.weatherPlaceholderTitle}
            </p>
            <p className="text-sm leading-relaxed text-agri-muted">
              {dict.dashboard.weatherPlaceholderBody}
            </p>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Sprout className="h-5 w-5 text-agri-primary" aria-hidden="true" />
              <h2 className="text-base font-bold text-agri-ink">{dict.dashboard.cropCardTitle}</h2>
            </div>
            <span className="rounded-full bg-agri-secondary px-2.5 py-1 text-xs font-semibold text-agri-primaryDark">
              {dict.dashboard.cropStatusBadge}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {sampleCrops.map((crop) => (
              <span
                key={crop}
                className="rounded-xl border border-agri-tint bg-agri-secondary/60 px-3 py-1.5 text-sm font-semibold text-agri-primaryDark"
              >
                {crop}
              </span>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-agri-muted">
            {dict.dashboard.cropPlaceholderNote}
          </p>
        </Card>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <IndianRupee className="h-5 w-5 text-agri-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-agri-ink">{dict.dashboard.marketCardTitle}</h2>
          </div>
          <span className="rounded-full bg-agri-amberBg px-2.5 py-1 text-xs font-semibold text-agri-amberText">
            {dict.dashboard.marketStatusBadge}
          </span>
        </div>

        <div className="rounded-xl border border-dashed border-agri-border bg-agri-bg p-4 space-y-2">
          <p className="text-sm font-semibold text-agri-ink">
            {dict.dashboard.marketPlaceholderTitle}
          </p>
          <p className="text-sm leading-relaxed text-agri-muted">
            {dict.dashboard.marketPlaceholderBody}
          </p>
          <p className="text-xs font-medium text-agri-primaryDark">
            {dict.dashboard.marketColumnsPreview}
          </p>
        </div>
      </Card>
    </div>
  );
}
