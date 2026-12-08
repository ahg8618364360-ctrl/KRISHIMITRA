import { Check, Languages, MapPin, ShieldAlert, User } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StatusBanner } from '../../components/common/StatusBanner';
import { SAMPLE_FARMER_PROFILE } from '../../data/sampleData';
import type { Language } from '../../types';

export function ProfilePage() {
  const { language, setLanguage, dict } = useLanguage();
  const [lowDataCompression, setLowDataCompression] = useState(true);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleLanguageSelect = (next: Language) => {
    setLanguage(next);
    setSavedFeedback(true);
  };

  const handleSavePreview = () => {
    setSavedFeedback(true);
  };

  const profile = SAMPLE_FARMER_PROFILE;
  const fullName = language === 'kn' ? profile.fullNameKn : profile.fullNameEn;
  const district = language === 'kn' ? profile.districtKn : profile.districtEn;
  const taluk = language === 'kn' ? profile.talukKn : profile.talukEn;
  const village = language === 'kn' ? profile.villageKn : profile.villageEn;
  const soil = language === 'kn' ? profile.soilTypeKn : profile.soilTypeEn;
  const irrigation = language === 'kn' ? profile.irrigationKn : profile.irrigationEn;
  const crops = language === 'kn' ? profile.primaryCropsKn : profile.primaryCropsEn;

  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-agri-ink sm:text-3xl">
          {dict.profile.title}
        </h1>
        <p className="text-sm text-agri-muted sm:text-base">{dict.profile.subtitle}</p>
      </div>

      <StatusBanner
        tone="notice"
        title={dict.profile.notConnectedBannerTitle}
        body={dict.profile.notConnectedBannerBody}
      />

      {savedFeedback ? (
        <StatusBanner
          tone="success"
          title={dict.common.saveChanges}
          body={dict.profile.savedToast}
        />
      ) : null}

      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Languages className="h-5 w-5 text-agri-primary" aria-hidden="true" />
          <h2 className="text-base font-bold text-agri-ink">{dict.profile.languageSectionTitle}</h2>
        </div>

        <p className="text-sm text-agri-muted">{dict.profile.languageSectionDesc}</p>

        <div className="grid grid-cols-2 gap-3">
          {(['kn', 'en'] as const).map((option) => {
            const active = language === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleLanguageSelect(option)}
                aria-pressed={active}
                className={[
                  'flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-agri-primary bg-agri-secondary text-agri-primaryDark'
                    : 'border-agri-border bg-white text-agri-ink hover:bg-agri-bg',
                ].join(' ')}
              >
                {active ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                <span>{option === 'kn' ? dict.language.kannada : dict.language.english}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-agri-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-agri-ink">{dict.profile.farmerSectionTitle}</h2>
          </div>
          <span className="rounded-full bg-agri-secondary px-2.5 py-1 text-xs font-semibold text-agri-primaryDark">
            {dict.common.demoDataBadge}
          </span>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.nameLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">{fullName}</dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.mobileLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">{profile.phoneNumberMasked}</dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3 sm:col-span-2">
            <dt className="text-xs font-medium text-agri-muted">
              {dict.profile.verificationLabel}
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-agri-amberText">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>{dict.profile.unverifiedBadge}</span>
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 text-agri-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-agri-ink">{dict.profile.farmSectionTitle}</h2>
          </div>
          <span className="rounded-full bg-agri-secondary px-2.5 py-1 text-xs font-semibold text-agri-primaryDark">
            {dict.common.demoDataBadge}
          </span>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.districtLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">
              {district} · {taluk}
            </dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.villageLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">{village}</dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.areaLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">
              {profile.landAcres} {dict.profile.acresUnit}
            </dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.soilLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">{soil}</dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.irrigationLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">{irrigation}</dd>
          </div>
          <div className="rounded-xl bg-agri-bg p-3">
            <dt className="text-xs font-medium text-agri-muted">{dict.profile.cropsLabel}</dt>
            <dd className="mt-1 font-semibold text-agri-ink">{crops.join(', ')}</dd>
          </div>
        </dl>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-bold text-agri-ink">{dict.profile.settingsSectionTitle}</h2>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-agri-border bg-agri-bg p-3.5">
          <span className="space-y-0.5">
            <span className="block text-sm font-semibold text-agri-ink">
              {dict.profile.lowDataModeLabel}
            </span>
            <span className="block text-xs text-agri-muted">{dict.profile.lowDataModeDesc}</span>
          </span>
          <input
            type="checkbox"
            checked={lowDataCompression}
            onChange={(e) => {
              setLowDataCompression(e.target.checked);
              setSavedFeedback(false);
            }}
            className="mt-1 h-5 w-5 rounded border-agri-border text-agri-primary focus:ring-agri-primary"
          />
        </label>

        <div className="rounded-xl border border-agri-border bg-agri-bg p-3.5">
          <p className="text-sm font-semibold text-agri-ink">{dict.profile.offlineNoticeLabel}</p>
          <p className="mt-0.5 text-xs text-agri-muted">{dict.profile.offlineNoticeDesc}</p>
        </div>

        <Button onClick={handleSavePreview} fullWidth>
          {dict.common.saveChanges}
        </Button>
      </Card>
    </div>
  );
}
