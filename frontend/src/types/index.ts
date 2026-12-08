export type Language = 'en' | 'kn';

export interface ValidationResult {
  valid: boolean;
  errorKey?: string;
}

export interface FarmerProfileSample {
  id: string;
  isDemoData: true;
  fullNameEn: string;
  fullNameKn: string;
  phoneNumberMasked: string;
  isPhoneVerified: boolean;
  districtEn: string;
  districtKn: string;
  talukEn: string;
  talukKn: string;
  villageEn: string;
  villageKn: string;
  landAcres: number;
  soilTypeEn: string;
  soilTypeKn: string;
  irrigationEn: string;
  irrigationKn: string;
  primaryCropsEn: string[];
  primaryCropsKn: string[];
}

export interface ChatMessageItem {
  id: string;
  sender: 'user' | 'assistant';
  textEn: string;
  textKn: string;
  timestampLabel: string;
  timestampLabelKn?: string;
  isPreviewStub?: boolean;
}
