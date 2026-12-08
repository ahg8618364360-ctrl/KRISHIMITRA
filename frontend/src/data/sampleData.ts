import type { ChatMessageItem, FarmerProfileSample } from '../types';

/**
 * Clearly labeled demo UI fixtures for Milestone 1 preview only.
 * Never represents live backend authentication, real farmer records, live weather, or live APMC market prices.
 */
export const SAMPLE_FARMER_PROFILE: FarmerProfileSample = {
  id: 'demo-farmer-01',
  isDemoData: true,
  fullNameEn: 'Basavaraj Gowda (Demo)',
  fullNameKn: 'ಬಸವರಾಜ ಗೌಡ (ಡೆಮೊ)',
  phoneNumberMasked: '+91 98••••4321',
  isPhoneVerified: false,
  districtEn: 'Mandya',
  districtKn: 'ಮಂಡ್ಯ',
  talukEn: 'Maddur',
  talukKn: 'ಮದ್ದೂರು',
  villageEn: 'Shivapura (Demo)',
  villageKn: 'ಶಿವಪುರ (ಡೆಮೊ)',
  landAcres: 3.5,
  soilTypeEn: 'Red Loamy',
  soilTypeKn: 'ಕೆಂಪು ಗೋಡು ಮಣ್ಣು',
  irrigationEn: 'Canal + Borewell',
  irrigationKn: 'ಕಾಲುವೆ + ಕೊಳವೆ ಬಾವಿ',
  primaryCropsEn: ['Ragi', 'Paddy', 'Sugarcane'],
  primaryCropsKn: ['ರಾಗಿ', 'ಭತ್ತ', 'ಕಬ್ಬು'],
};

export const INITIAL_ASSISTANT_MESSAGES: ChatMessageItem[] = [
  {
    id: 'msg-welcome',
    sender: 'assistant',
    textEn:
      'Namaskara! This is the KrishiMitra AI Assistant UI preview. Gemini AI is not connected yet in Milestone 1. You can test typing questions in English or Kannada below.',
    textKn:
      'ನಮಸ್ಕಾರ! ಇದು ಕೃಷಿಮಿತ್ರ AI ಸಹಾಯಕನ UI ಪೂರ್ವವೀಕ್ಷಣೆ ಆಗಿದೆ. ಮೈಲ್‌ಸ್ಟೋನ್ ೧ ರಲ್ಲಿ Gemini AI ಇನ್ನೂ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ. ಕೆಳಗೆ ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಟೈಪ್ ಮಾಡಿ ಪರೀಕ್ಷಿಸಬಹುದು.',
    timestampLabel: 'Preview',
    timestampLabelKn: 'ಪೂರ್ವವೀಕ್ಷಣೆ',
    isPreviewStub: true,
  },
];

export const SAMPLE_STARTER_PROMPTS = [
  {
    id: 'prompt-ragi',
    textEn: 'What soil preparation is needed before sowing Kharif Ragi in Mandya?',
    textKn: 'ಮಂಡ್ಯದಲ್ಲಿ ಮುಂಗಾರು ರಾಗಿ ಬಿತ್ತನೆಗೆ ಮೊದಲು ಮಣ್ಣಿನ ಸಿದ್ಧತೆ ಹೇಗೆ ಮಾಡಬೇಕು?',
  },
  {
    id: 'prompt-tomato',
    textEn: 'My tomato leaves have brown spots. What details should I check?',
    textKn: 'ನನ್ನ ಟೊಮೆಟೊ ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಚುಕ್ಕೆಗಳಿವೆ. ಏನನ್ನು ಗಮನಿಸಬೇಕು?',
  },
  {
    id: 'prompt-spray',
    textEn: 'What safety precautions should I follow before spraying pesticides?',
    textKn: 'ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸುವ ಮೊದಲು ಯಾವ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳನ್ನು ಪಾಲಿಸಬೇಕು?',
  },
];
