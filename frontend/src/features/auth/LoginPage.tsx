import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { FormField } from '../../components/common/FormField';
import { StatusBanner } from '../../components/common/StatusBanner';
import {
  normalizeDigits,
  validateIndianMobile,
  validateSixDigitPin,
} from '../../services/validation';

export function LoginPage() {
  const { dict, format } = useLanguage();
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errors, setErrors] = useState<{ mobile?: string; pin?: string }>({});
  const [validatedMobile, setValidatedMobile] = useState<string | null>(null);

  const getValidationText = (key?: string): string | undefined => {
    if (!key) return undefined;
    const shortKey = key.replace('validation.', '') as keyof typeof dict.validation;
    return dict.validation[shortKey];
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidatedMobile(null);

    const mobileResult = validateIndianMobile(mobile);
    const pinResult = validateSixDigitPin(pin);

    const nextErrors: { mobile?: string; pin?: string } = {
      mobile: getValidationText(mobileResult.errorKey),
      pin: getValidationText(pinResult.errorKey),
    };

    setErrors(nextErrors);

    if (mobileResult.valid && pinResult.valid) {
      setValidatedMobile(normalizeDigits(mobile));
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-agri-ink sm:text-3xl">
          {dict.login.title}
        </h1>
        <p className="text-sm text-agri-muted sm:text-base">{dict.login.subtitle}</p>
      </div>

      <StatusBanner
        tone="notice"
        title={dict.login.notConnectedBannerTitle}
        body={dict.login.notConnectedBannerBody}
      />

      {validatedMobile ? (
        <StatusBanner
          tone="success"
          title={dict.login.previewSuccessTitle}
          body={format(dict.login.previewSuccessBody, { mobile: validatedMobile })}
        />
      ) : null}

      <Card>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="login-mobile"
            label={dict.login.mobileLabel}
            hint={dict.login.mobileHint}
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
            id="login-pin"
            label={dict.login.pinLabel}
            hint={dict.login.pinHint}
            error={errors.pin}
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="current-password"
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

          <Button type="submit" fullWidth>
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>{dict.login.submitButton}</span>
          </Button>
        </form>

        <p className="mt-4 text-xs leading-relaxed text-agri-muted">
          {dict.login.recoveryNote}
        </p>

        <div className="mt-5 flex flex-col gap-3 border-t border-agri-border pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-agri-muted">{dict.login.noAccountPrompt} </span>
            <Link to="/register" className="font-semibold text-agri-primary hover:underline">
              {dict.login.goToRegister}
            </Link>
          </div>
          <Link to="/dashboard" className="font-semibold text-agri-primary hover:underline">
            {dict.common.openDashboard}
          </Link>
        </div>
      </Card>
    </div>
  );
}
