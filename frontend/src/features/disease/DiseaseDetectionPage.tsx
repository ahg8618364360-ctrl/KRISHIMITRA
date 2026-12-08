import { Camera, ImagePlus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { FormField } from '../../components/common/FormField';
import { EmptyState } from '../../components/common/StateViews';
import { StatusBanner } from '../../components/common/StatusBanner';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function DiseaseDetectionPage() {
  const { dict, format } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [cropName, setCropName] = useState('');
  const [notes, setNotes] = useState('');
  const [previewChecked, setPreviewChecked] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearSelection = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileError(null);
    setPreviewChecked(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setPreviewChecked(false);

    if (!file) return;

    if (!ACCEPTED_TYPES.has(file.type)) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError(dict.disease.fileInvalidType);
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError(dict.disease.fileTooLarge);
      event.target.value = '';
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFileError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) return;
    setPreviewChecked(true);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-agri-ink sm:text-3xl">
          {dict.disease.title}
        </h1>
        <p className="text-sm text-agri-muted sm:text-base">{dict.disease.subtitle}</p>
      </div>

      <StatusBanner
        tone="notice"
        title={dict.disease.notConnectedBannerTitle}
        body={dict.disease.notConnectedBannerBody}
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-agri-ink">{dict.disease.uploadCardTitle}</h2>
              <span className="rounded-full bg-agri-secondary px-2.5 py-1 text-xs font-semibold text-agri-primaryDark">
                {dict.disease.fileLimitBadge}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-agri-muted">{dict.disease.uploadHint}</p>

            <input
              ref={fileInputRef}
              id="disease-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />

            {!previewUrl ? (
              <EmptyState
                icon={<ImagePlus className="h-6 w-6" aria-hidden="true" />}
                title={dict.disease.emptyPreviewTitle}
                body={dict.disease.emptyPreviewBody}
                action={
                  <Button
                    variant="primary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.disease.chooseFileButton}</span>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3 rounded-2xl border border-agri-border bg-agri-bg p-3.5">
                <div className="overflow-hidden rounded-xl border border-agri-border bg-white">
                  <img
                    src={previewUrl}
                    alt={selectedFile?.name ?? dict.disease.previewAltFallback}
                    className="max-h-72 w-full object-contain"
                  />
                </div>

                {selectedFile ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-agri-muted">
                    <span className="font-semibold text-agri-ink">
                      {dict.disease.selectedFileLabel}: {selectedFile.name}
                    </span>
                    <span>
                      {dict.disease.fileSizeLabel}: {formatBytes(selectedFile.size)}
                    </span>
                  </div>
                ) : null}

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.disease.changeFileButton}</span>
                  </Button>
                  <Button variant="outline" onClick={clearSelection} className="sm:w-auto">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.disease.removeFileButton}</span>
                  </Button>
                </div>
              </div>
            )}

            {fileError ? (
              <p role="alert" className="text-sm font-medium text-red-700">
                {fileError}
              </p>
            ) : null}
          </div>

          <FormField
            id="disease-crop-name"
            label={dict.disease.cropNameLabel}
            placeholder={dict.disease.cropNamePlaceholder}
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
          />

          <div className="space-y-1.5">
            <label htmlFor="disease-notes" className="block text-sm font-semibold text-agri-ink">
              {dict.disease.notesLabel}
            </label>
            <textarea
              id="disease-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={dict.disease.notesPlaceholder}
              className="w-full rounded-xl border border-agri-border bg-white px-3.5 py-3 text-base text-agri-ink placeholder:text-agri-muted/70 focus:border-agri-primary focus:outline-none focus:ring-2 focus:ring-agri-primary/20"
            />
          </div>

          <Button type="submit" fullWidth disabled={!selectedFile}>
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{dict.disease.analyzeButton}</span>
          </Button>
        </form>
      </Card>

      {previewChecked && selectedFile ? (
        <StatusBanner
          tone="info"
          title={dict.disease.previewResultTitle}
          body={format(dict.disease.previewResultBody, { filename: selectedFile.name })}
        />
      ) : null}

      <Card className="border-agri-tint bg-agri-secondary/40">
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
