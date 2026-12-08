import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { FormField } from '../../components/common/FormField';
import { StatusBanner } from '../../components/common/StatusBanner';
import {
  normalizeDigits,
  validateFullName,
  validateIndianMobile,
  validatePinConfirmation,
  validateSixDigitPin,
} from '../../services/validation';
import type { Language } from '../../types';

interface RegisterErrors {
  fullName?: string;
  mobile?: string;
  pin?: string;
  confirmPin?: string;
}

export function RegisterPage() {
  const { language, setLanguage, dict, format } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [preferredLang, setPreferredLang] = useState<Language>(language);
  const [showPin, setShowPin] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [validatedSummary, setValidatedSummary] = useState<{
    mobile: string;
    langLabel: string;
  } | null>(null);

  const getValidationText = (key?: string): string | undefined => {
    if (!key) return undefined;
    const shortKey = key.replace('validation.', '') as keyof typeof dict.validation;
    return dict.validation[shortKey];
  };

  const handleLanguageChoice = (choice: Language) => {
    setPreferredLang(choice);
    setLanguage(choice);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidatedSummary(null);

    const nameRes = validateFullName(fullName);
    const mobileRes = validateIndianMobile(mobile);
    const pinRes = validateSixDigitPin(pin);
    const confirmRes = validatePinConfirmation(pin, confirmPin);

    const nextErrors: RegisterErrors = {
      fullName: getValidationText(nameRes.errorKey),
      mobile: getValidationText(mobileRes.errorKey),
      pin: getValidationText(pinRes.errorKey),
      confirmPin: getValidationText(confirmRes.errorKey),
    };

    setErrors(nextErrors);

    if (nameRes.valid && mobileRes.valid && pinRes.valid && confirmRes.valid) {
      setValidatedSummary({
        mobile: normalizeDigits(mobile),
        langLabel: preferredLang === 'kn' ? dict.language.kannada : dict.language.english,
      });
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-agri-ink sm:text-3xl">
          {dict.register.title}
        </h1>
        <p className="text-sm text-agri-muted sm:text-base">{dict.register.subtitle}</p>
      </div>

      <StatusBanner
        tone="notice"
        title={dict.register.notConnectedBannerTitle}
        body={dict.register.notConnectedBannerBody}
      />

      {validatedSummary ? (
        <StatusBanner
          tone="success"
          title={dict.register.previewSuccessTitle}
          body={format(dict.register.previewSuccessBody, {
            mobile: validatedSummary.mobile,
            lang: validatedSummary.langLabel,
          })}
        />
      ) : null}

      <Card>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="reg-name"
            label={dict.register.nameLabel}
            hint={dict.register.nameHint}
            error={errors.fullName}
            type="text"
            autoComplete="name"
            placeholder={dict.register.namePlaceholder}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
          />

          <FormField
            id="reg-mobile"
            label={dict.register.mobileLabel}
            hint={dict.register.mobileHint}
            error={errors.mobile}
            prefixText="+91"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="9876543210"
            value={mobile}
            onChange={(e) => {
              setMobile(normalizeDigits(e.target.value).slice(0, 10));
              if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: undefined }));
            }}
          />

          <FormField
            id="reg-pin"
            label={dict.register.pinLabel}
            hint={dict.register.pinHint}
            error={errors.pin}
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            placeholder="••••••"
            value={pin}
            onChange={(e) => {
              setPin(normalizeDigits(e.target.value).slice(0, 6));
              if (errors.pin) setErrors((prev) => ({ ...prev, pin: undefined }));
            }}
            trailingElement={
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? dict.login.hidePin : dict.login.showPin}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-agri-muted hover:bg-agri-secondary hover:text-agri-primaryDark"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <FormField
            id="reg-confirm-pin"
            label={dict.register.confirmPinLabel}
            error={errors.confirmPin}
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            placeholder="••••••"
            value={confirmPin}
            onChange={(e) => {
              setConfirmPin(normalizeDigits(e.target.value).slice(0, 6));
              if (errors.confirmPin) setErrors((prev) => ({ ...prev, confirmPin: undefined }));
            }}
          />

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-agri-ink">
              {dict.register.languageLabel}
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {(['kn', 'en'] as const).map((langOption) => {
                const isSelected = preferredLang === langOption;
                return (
                  <button
                    key={langOption}
                    type="button"
                    onClick={() => handleLanguageChoice(langOption)}
                    aria-pressed={isSelected}
                    className={[
                      'min-h-[48px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors',
                      isSelected
                        ? 'border-agri-primary bg-agri-secondary text-agri-primaryDark'
                        : 'border-agri-border bg-white text-agri-ink hover:bg-agri-bg',
                    ].join(' ')}
                  >
                    {langOption === 'kn' ? dict.language.kannada : dict.language.english}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Button type="submit" fullWidth>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>{dict.register.submitButton}</span>
          </Button>
        </form>

        <div className="mt-5 border-t border-agri-border pt-4 text-sm">
          <span className="text-agri-muted">{dict.register.haveAccountPrompt} </span>
          <Link to="/login" className="font-semibold text-agri-primary hover:underline">
            {dict.register.goToLogin}
          </Link>
        </div>
      </Card>
    </div>
  );
}
