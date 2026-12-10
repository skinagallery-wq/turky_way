import { CefrLevel, SkillFocus } from '../types/tomer';

export type UiLang = 'fa' | 'en';

export const LEVEL_LABELS: Record<UiLang, Record<CefrLevel, string>> = {
  fa: {
    A1: 'A1 مقدماتی',
    A2: 'A2 پایه',
    B1: 'B1 متوسط',
    B2: 'B2 پیشرفته',
    C1: 'C1 عالی'
  },
  en: {
    A1: 'A1 Başlangıç',
    A2: 'A2 Temel',
    B1: 'B1 Orta',
    B2: 'B2 Yüksek',
    C1: 'C1 İleri'
  }
};

export const SKILL_LABELS: Record<UiLang, Record<SkillFocus, string>> = {
  fa: {
    Okuma: 'درک مطلب (Okuma)',
    Dinleme: 'شنیداری (Dinleme)',
    'Dil Bilgisi': 'دستور زبان (Dil Bilgisi)',
    Kelime: 'واژگان (Kelime)',
    Yazma: 'جمله‌سازی (Yazma)'
  },
  en: {
    Okuma: 'Okuma',
    Dinleme: 'Dinleme',
    'Dil Bilgisi': 'Dil Bilgisi',
    Kelime: 'Kelime',
    Yazma: 'Yazma'
  }
};
