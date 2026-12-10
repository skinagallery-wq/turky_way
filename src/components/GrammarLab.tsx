import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Loader2, Turtle, Volume2 } from 'lucide-react';
import { UiLang } from '../utils/i18n';
import { playTileClickSound, speakTurkish } from '../utils/audio';
import { useTurkishAudioStatus } from './TurkishSpeechControls';

interface GrammarLabProps {
  soundEnabled: boolean;
  lang: UiLang;
}

interface AlphabetLetterSpec {
  upper: string;
  lower: string;
  ipa: string;
  exampleWord: string;
  meaningFa: string;
  meaningEn: string;
  tipFa: string;
  tipEn: string;
  kind: 'back-vowel' | 'front-vowel' | 'consonant';
  isSpecial?: boolean;
}

const TURKISH_ALPHABET: AlphabetLetterSpec[] = [
  { upper: 'A', lower: 'a', ipa: '/a/', exampleWord: 'Araba', meaningFa: 'خودرو', meaningEn: 'car', tipFa: 'آ کوتاه و باز (واکه پسین)', tipEn: 'Open "a" as in father (back vowel)', kind: 'back-vowel' },
  { upper: 'B', lower: 'b', ipa: '/b/', exampleWord: 'Balık', meaningFa: 'ماهی', meaningEn: 'fish', tipFa: 'مانند «ب» فارسی', tipEn: 'Same as English "b"', kind: 'consonant' },
  { upper: 'C', lower: 'c', ipa: '/dʒ/', exampleWord: 'Cam', meaningFa: 'شیشه', meaningEn: 'glass', tipFa: 'همیشه مانند «ج» (نه ک یا س)', tipEn: 'Always pronounced like "j" in jam', kind: 'consonant' },
  { upper: 'Ç', lower: 'ç', ipa: '/tʃ/', exampleWord: 'Çay', meaningFa: 'چای', meaningEn: 'tea', tipFa: 'حرف ویژه · همیشه صدای «چ» می‌دهد', tipEn: 'Special · always "ch" as in chair', kind: 'consonant', isSpecial: true },
  { upper: 'D', lower: 'd', ipa: '/d/', exampleWord: 'Deniz', meaningFa: 'دریا', meaningEn: 'sea', tipFa: 'مانند «د» فارسی', tipEn: 'Clear "d" sound', kind: 'consonant' },
  { upper: 'E', lower: 'e', ipa: '/e/', exampleWord: 'Elma', meaningFa: 'سیب', meaningEn: 'apple', tipFa: '«اِ» کشیده و روشن (واکه پیشین)', tipEn: 'Open "e" as in bed (front vowel)', kind: 'front-vowel' },
  { upper: 'F', lower: 'f', ipa: '/f/', exampleWord: 'Fırın', meaningFa: 'نانوایی', meaningEn: 'bakery', tipFa: 'مانند «ف» فارسی', tipEn: 'Same as English "f"', kind: 'consonant' },
  { upper: 'G', lower: 'g', ipa: '/ɡ/', exampleWord: 'Güneş', meaningFa: 'خورشید', meaningEn: 'sun', tipFa: 'همیشه «گ» سخت', tipEn: 'Always hard "g" as in go', kind: 'consonant' },
  { upper: 'Ğ', lower: 'ğ', ipa: '/ː/', exampleWord: 'Ağaç', meaningFa: 'درخت', meaningEn: 'tree', tipFa: 'حرف ویژه · صامت است و واکه قبلی را می‌کشد (آاچ)', tipEn: 'Special · silent; lengthens preceding vowel', kind: 'consonant', isSpecial: true },
  { upper: 'H', lower: 'h', ipa: '/h/', exampleWord: 'Hava', meaningFa: 'هوا', meaningEn: 'weather', tipFa: 'مانند «ه» ملفوظ فارسی', tipEn: 'Always pronounced "h"', kind: 'consonant' },
  { upper: 'I', lower: 'ı', ipa: '/ɯ/', exampleWord: 'Ilık', meaningFa: 'ولرم', meaningEn: 'lukewarm', tipFa: 'حرف ویژه بی‌نقطه · بین «اُ» و «اِ» از ته گلو (واکه پسین)', tipEn: 'Special dotless I · back unrounded vowel', kind: 'back-vowel', isSpecial: true },
  { upper: 'İ', lower: 'i', ipa: '/i/', exampleWord: 'İstanbul', meaningFa: 'استانبول', meaningEn: 'Istanbul', tipFa: 'حرف ویژه نقطه‌دار · «ای» کشیده و زیر (واکه پیشین)', tipEn: 'Special dotted İ · "ee" as in see (front vowel)', kind: 'front-vowel', isSpecial: true },
  { upper: 'J', lower: 'j', ipa: '/ʒ/', exampleWord: 'Japonya', meaningFa: 'ژاپن', meaningEn: 'Japan', tipFa: 'مانند «ژ» فارسی', tipEn: 'Like "s" in measure', kind: 'consonant' },
  { upper: 'K', lower: 'k', ipa: '/k/', exampleWord: 'Kitap', meaningFa: 'کتاب', meaningEn: 'book', tipFa: '«ک» نرم پیش از e/i، و «ق/ک» پسین پیش از a/u', tipEn: 'Crisp "k" sound', kind: 'consonant' },
  { upper: 'L', lower: 'l', ipa: '/l/', exampleWord: 'Limon', meaningFa: 'لیمو', meaningEn: 'lemon', tipFa: 'مانند «ل» فارسی', tipEn: 'Clear "l" sound', kind: 'consonant' },
  { upper: 'M', lower: 'm', ipa: '/m/', exampleWord: 'Masa', meaningFa: 'میز', meaningEn: 'table', tipFa: 'مانند «م» فارسی', tipEn: 'Same as English "m"', kind: 'consonant' },
  { upper: 'N', lower: 'n', ipa: '/n/', exampleWord: 'Nehir', meaningFa: 'رودخانه', meaningEn: 'river', tipFa: 'مانند «ن» فارسی', tipEn: 'Same as English "n"', kind: 'consonant' },
  { upper: 'O', lower: 'o', ipa: '/o/', exampleWord: 'Okul', meaningFa: 'مدرسه', meaningEn: 'school', tipFa: '«اُ» گرد و پسین (واکه پسین)', tipEn: 'Pure rounded "o" (back vowel)', kind: 'back-vowel' },
  { upper: 'Ö', lower: 'ö', ipa: '/ø/', exampleWord: 'Öğretmen', meaningFa: 'معلم', meaningEn: 'teacher', tipFa: 'حرف ویژه · لب‌ها به شکل «اُ» ولی صدای «اِ» بدهید', tipEn: 'Special · rounded lips saying "eh" (front vowel)', kind: 'front-vowel', isSpecial: true },
  { upper: 'P', lower: 'p', ipa: '/p/', exampleWord: 'Pencere', meaningFa: 'پنجره', meaningEn: 'window', tipFa: 'مانند «پ» فارسی', tipEn: 'Crisp "p" sound', kind: 'consonant' },
  { upper: 'R', lower: 'r', ipa: '/ɾ/', exampleWord: 'Renk', meaningFa: 'رنگ', meaningEn: 'color', tipFa: '«ر» ملایم و لرزشی', tipEn: 'Lightly tapped "r"', kind: 'consonant' },
  { upper: 'S', lower: 's', ipa: '/s/', exampleWord: 'Su', meaningFa: 'آب', meaningEn: 'water', tipFa: 'همیشه «س» (هرگز ز نمی‌شود)', tipEn: 'Always "s" as in sun', kind: 'consonant' },
  { upper: 'Ş', lower: 'ş', ipa: '/ʃ/', exampleWord: 'Şehir', meaningFa: 'شهر', meaningEn: 'city', tipFa: 'حرف ویژه · همیشه صدای «ش» می‌دهد', tipEn: 'Special · always "sh" as in ship', kind: 'consonant', isSpecial: true },
  { upper: 'T', lower: 't', ipa: '/t/', exampleWord: 'Tren', meaningFa: 'قطار', meaningEn: 'train', tipFa: 'مانند «ت» فارسی', tipEn: 'Clean "t" sound', kind: 'consonant' },
  { upper: 'U', lower: 'u', ipa: '/u/', exampleWord: 'Uçak', meaningFa: 'هواپیما', meaningEn: 'airplane', tipFa: '«او» کشیده و بم (واکه پسین)', tipEn: '"oo" as in moon (back vowel)', kind: 'back-vowel' },
  { upper: 'Ü', lower: 'ü', ipa: '/y/', exampleWord: 'Üzüm', meaningFa: 'انگور', meaningEn: 'grape', tipFa: 'حرف ویژه · لب‌ها غنچه «او» ولی صدای «ای» بدهید', tipEn: 'Special · rounded lips saying "ee" (front vowel)', kind: 'front-vowel', isSpecial: true },
  { upper: 'V', lower: 'v', ipa: '/v/', exampleWord: 'Vapur', meaningFa: 'کشتی شهری', meaningEn: 'ferry', tipFa: '«و» نرم لبی-دندانی', tipEn: 'Soft "v" sound', kind: 'consonant' },
  { upper: 'Y', lower: 'y', ipa: '/j/', exampleWord: 'Yol', meaningFa: 'مسیر / راه', meaningEn: 'road / path', tipFa: 'همیشه «ی» هم‌خوان', tipEn: 'Always "y" as in yes', kind: 'consonant' },
  { upper: 'Z', lower: 'z', ipa: '/z/', exampleWord: 'Zaman', meaningFa: 'زمان', meaningEn: 'time', tipFa: 'مانند «ز» فارسی', tipEn: 'Same as English "z"', kind: 'consonant' }
];

interface NounStemSpec {
  id: string;
  base: string;
  meaningEn: string;
  meaningFa: string;
  softenedStem: string;
  softenedRuleEn?: string;
  softenedRuleFa?: string;
  lastVowel: 'a' | 'ı' | 'o' | 'u' | 'e' | 'i' | 'ö' | 'ü';
  endsInVowel: boolean;
  voicelessFinal: boolean;
}

const NOUN_STEMS: NounStemSpec[] = [
  {
    id: 'ev',
    base: 'ev',
    meaningEn: 'house',
    meaningFa: 'خانه',
    softenedStem: 'ev',
    lastVowel: 'e',
    endsInVowel: false,
    voicelessFinal: false
  },
  {
    id: 'kitap',
    base: 'kitap',
    meaningEn: 'book',
    meaningFa: 'کتاب',
    softenedStem: 'kitab',
    softenedRuleEn: 'Consonant softening: p → b before a vowel',
    softenedRuleFa: 'نرم‌شدن هم‌خوان: تبدیل p به b پیش از حرف صدادار',
    lastVowel: 'a',
    endsInVowel: false,
    voicelessFinal: true
  },
  {
    id: 'mutfak',
    base: 'mutfak',
    meaningEn: 'kitchen',
    meaningFa: 'آشپزخانه',
    softenedStem: 'mutfağ',
    softenedRuleEn: 'Consonant softening: k → ğ before a vowel',
    softenedRuleFa: 'نرم‌شدن هم‌خوان: تبدیل k به ğ پیش از حرف صدادار',
    lastVowel: 'a',
    endsInVowel: false,
    voicelessFinal: true
  },
  {
    id: 'agac',
    base: 'ağaç',
    meaningEn: 'tree',
    meaningFa: 'درخت',
    softenedStem: 'ağac',
    softenedRuleEn: 'Consonant softening: ç → c before a vowel',
    softenedRuleFa: 'نرم‌شدن هم‌خوان: تبدیل ç به c پیش از حرف صدادار',
    lastVowel: 'a',
    endsInVowel: false,
    voicelessFinal: true
  },
  {
    id: 'okul',
    base: 'okul',
    meaningEn: 'school',
    meaningFa: 'مدرسه',
    softenedStem: 'okul',
    lastVowel: 'u',
    endsInVowel: false,
    voicelessFinal: false
  },
  {
    id: 'goz',
    base: 'göz',
    meaningEn: 'eye',
    meaningFa: 'چشم',
    softenedStem: 'göz',
    lastVowel: 'ö',
    endsInVowel: false,
    voicelessFinal: false
  },
  {
    id: 'kedi',
    base: 'kedi',
    meaningEn: 'cat',
    meaningFa: 'گربه',
    softenedStem: 'kedi',
    lastVowel: 'i',
    endsInVowel: true,
    voicelessFinal: false
  },
  {
    id: 'durak',
    base: 'durak',
    meaningEn: 'bus stop',
    meaningFa: 'ایستگاه',
    softenedStem: 'durağ',
    softenedRuleEn: 'Consonant softening: k → ğ before a vowel',
    softenedRuleFa: 'نرم‌شدن هم‌خوان: تبدیل k به ğ پیش از حرف صدادار',
    lastVowel: 'a',
    endsInVowel: false,
    voicelessFinal: true
  }
];

type PossessiveOption = 'none' | 'my' | 'your' | 'our';
type CaseOption = 'nom' | 'loc' | 'dat' | 'abl' | 'acc';

function isFrontVowel(v: string): boolean {
  return ['e', 'i', 'ö', 'ü'].includes(v);
}

function getFourWayVowel(v: string): 'ı' | 'i' | 'u' | 'ü' {
  if (v === 'a' || v === 'ı') return 'ı';
  if (v === 'e' || v === 'i') return 'i';
  if (v === 'o' || v === 'u') return 'u';
  return 'ü';
}

export const GrammarLab: React.FC<GrammarLabProps> = ({ soundEnabled, lang }) => {
  const isFa = lang === 'fa';
  const [labMode, setLabMode] = useState<'suffix' | 'alphabet'>('suffix');
  const [alphabetFilter, setAlphabetFilter] = useState<'all' | 'special' | 'vowels'>('all');
  const [selectedLetter, setSelectedLetter] = useState<AlphabetLetterSpec>(TURKISH_ALPHABET[3]); // Ç

  const [selectedStemId, setSelectedStemId] = useState<string>('kitap');
  const [plural, setPlural] = useState<boolean>(false);
  const [possessive, setPossessive] = useState<PossessiveOption>('my');
  const [caseEnding, setCaseEnding] = useState<CaseOption>('loc');

  const stem = useMemo(
    () => NOUN_STEMS.find((s) => s.id === selectedStemId) ?? NOUN_STEMS[0],
    [selectedStemId]
  );

  const synthesis = useMemo(() => {
    const blocks: { label: string; text: string; note: string; speakText?: string }[] = [];
    const rulesTriggered: string[] = [];

    let currentLastVowel: string = stem.lastVowel;
    let currentEndsInVowel = stem.endsInVowel;
    let currentVoicelessFinal = stem.voicelessFinal;

    const front = isFrontVowel(currentLastVowel);

    const pluralSuffix = plural ? (front ? 'ler' : 'lar') : '';
    const nextStartsWithVowelAfterStem = !plural && possessive !== 'none' && !stem.endsInVowel;
    const nextCaseStartsWithVowelAfterStem =
      !plural && possessive === 'none' && (caseEnding === 'dat' || caseEnding === 'acc');

    const shouldSoftenStem = nextStartsWithVowelAfterStem || nextCaseStartsWithVowelAfterStem;

    const renderedStem = shouldSoftenStem ? stem.softenedStem : stem.base;
    if (shouldSoftenStem) {
      const rule = isFa ? stem.softenedRuleFa : stem.softenedRuleEn;
      if (rule) rulesTriggered.push(rule);
    }

    blocks.push({
      label: isFa ? 'ریشه اسم' : 'Root Stem',
      text: renderedStem,
      note: isFa ? stem.meaningFa : stem.meaningEn,
      speakText: stem.base
    });

    let word = renderedStem;

    if (plural) {
      blocks.push({
        label: isFa ? 'جمع' : 'Plural',
        text: `-${pluralSuffix}`,
        note: front
          ? isFa
            ? 'واکه پیشین ← ler'
            : 'Front vowel (e/i/ö/ü) → -ler'
          : isFa
            ? 'واکه پسین ← lar'
            : 'Back vowel (a/ı/o/u) → -lar'
      });
      word += pluralSuffix;
      currentLastVowel = front ? 'e' : 'a';
      currentEndsInVowel = false;
      currentVoicelessFinal = false;
    }

    if (possessive !== 'none') {
      const v4 = getFourWayVowel(currentLastVowel);
      let possSuffix = '';
      if (possessive === 'my') {
        possSuffix = currentEndsInVowel ? 'm' : `${v4}m`;
      } else if (possessive === 'your') {
        possSuffix = currentEndsInVowel ? 'n' : `${v4}n`;
      } else {
        possSuffix = currentEndsInVowel ? `m${v4}z` : `${v4}m${v4}z`;
      }
      blocks.push({
        label:
          possessive === 'my'
            ? isFa
              ? 'ملکی (من)'
              : 'My (1sg)'
            : possessive === 'your'
              ? isFa
                ? 'ملکی (تو)'
                : 'Your (2sg)'
              : isFa
                ? 'ملکی (ما)'
                : 'Our (1pl)',
        text: `-${possSuffix}`,
        note: isFa ? `هماهنگی ۴گانه: «${v4}»` : `4-way harmony picks "${v4}"`
      });
      word += possSuffix;
      currentLastVowel = v4;
      currentEndsInVowel = false;
      currentVoicelessFinal = false;
    }

    if (caseEnding !== 'nom') {
      const currentFront = isFrontVowel(currentLastVowel);
      const v2 = currentFront ? 'e' : 'a';
      const v4 = getFourWayVowel(currentLastVowel);
      let caseText = '';
      let caseLabel = '';
      let caseNote = '';

      if (caseEnding === 'loc') {
        const initialD = currentVoicelessFinal ? 't' : 'd';
        if (currentVoicelessFinal) {
          rulesTriggered.push(
            isFa
              ? 'قانون Fıstıkçı Şahap: پس از هم‌خوان بی‌واک، d به t سخت می‌شود'
              : 'Fıstıkçı Şahap hardening: d → t after voiceless consonant'
          );
        }
        caseText = `${initialD}${v2}`;
        caseLabel = isFa ? 'مکانی (در)' : 'Locative (in/at)';
        caseNote = isFa
          ? `${initialD === 't' ? 't سخت‌شده' : 'd عادی'} + واکه «${v2}»`
          : `${initialD === 't' ? 'Hardened t' : 'Voiced d'} + 2-way "${v2}"`;
      } else if (caseEnding === 'abl') {
        const initialD = currentVoicelessFinal ? 't' : 'd';
        if (currentVoicelessFinal) {
          rulesTriggered.push(
            isFa
              ? 'قانون Fıstıkçı Şahap: پس از هم‌خوان بی‌واک، d به t سخت می‌شود'
              : 'Fıstıkçı Şahap hardening: d → t after voiceless consonant'
          );
        }
        caseText = `${initialD}${v2}n`;
        caseLabel = isFa ? 'مفعول‌عنه (از)' : 'Ablative (from)';
        caseNote = isFa
          ? `${initialD === 't' ? 't سخت‌شده' : 'd عادی'} + «${v2}n»`
          : `${initialD === 't' ? 'Hardened t' : 'Voiced d'} + "${v2}n"`;
      } else if (caseEnding === 'dat') {
        const buffer = currentEndsInVowel ? 'y' : '';
        if (buffer) {
          rulesTriggered.push(
            isFa
              ? 'حرف میانجی «y» بین دو حرف صدادار قرار گرفت'
              : 'Buffer consonant "y" inserted between two vowels'
          );
        }
        caseText = `${buffer}${v2}`;
        caseLabel = isFa ? 'مفعول‌الیه (به)' : 'Dative (to/toward)';
        caseNote = isFa ? `هماهنگی ۲گانه: «${v2}»` : `2-way harmony "${v2}"`;
      } else if (caseEnding === 'acc') {
        const buffer = currentEndsInVowel ? 'y' : '';
        if (buffer) {
          rulesTriggered.push(
            isFa
              ? 'حرف میانجی «y» بین دو حرف صدادار قرار گرفت'
              : 'Buffer consonant "y" inserted between two vowels'
          );
        }
        caseText = `${buffer}${v4}`;
        caseLabel = isFa ? 'مفعول صریح (را)' : 'Accusative (the)';
        caseNote = isFa ? `هماهنگی ۴گانه: «${v4}»` : `4-way harmony "${v4}"`;
      }

      blocks.push({
        label: caseLabel,
        text: `-${caseText}`,
        note: caseNote
      });
      word += caseText;
    }

    let gloss = '';
    if (isFa) {
      const baseFa = plural ? `${stem.meaningFa}ها` : stem.meaningFa;
      const possFa =
        possessive === 'my'
          ? ' من'
          : possessive === 'your'
            ? ' تو'
            : possessive === 'our'
              ? ' ما'
              : '';
      const core = `${baseFa}${possFa}`;
      if (caseEnding === 'loc') gloss = `در ${core}`;
      else if (caseEnding === 'dat') gloss = `به ${core}`;
      else if (caseEnding === 'abl') gloss = `از ${core}`;
      else if (caseEnding === 'acc') gloss = `${core} را`;
      else gloss = core;
    } else {
      const nounWord = plural ? `${stem.meaningEn}s` : stem.meaningEn;
      const ownerPrefix =
        possessive === 'my'
          ? 'my '
          : possessive === 'your'
            ? 'your '
            : possessive === 'our'
              ? 'our '
              : 'the ';
      const prepPrefix =
        caseEnding === 'loc'
          ? 'in / at '
          : caseEnding === 'dat'
            ? 'to / toward '
            : caseEnding === 'abl'
              ? 'from '
              : '';
      gloss = `${prepPrefix}${ownerPrefix}${nounWord}`.trim();
    }

    return {
      word,
      blocks,
      rulesTriggered,
      gloss,
      harmonyGroup: isFrontVowel(stem.lastVowel)
        ? isFa
          ? 'گروه واکه پیشین (İnce: e, i, ö, ü)'
          : 'Front Vowel Track (e, i, ö, ü)'
        : isFa
          ? 'گروه واکه پسین (Kalın: a, ı, o, u)'
          : 'Back Vowel Track (a, ı, o, u)'
    };
  }, [stem, plural, possessive, caseEnding, isFa]);

  const wordStatus = useTurkishAudioStatus(synthesis.word, 0.94);
  const wordSlowStatus = useTurkishAudioStatus(synthesis.word, 0.65);
  const letterWordStatus = useTurkishAudioStatus(selectedLetter.exampleWord, 0.92);

  const visibleLetters = useMemo(() => {
    if (alphabetFilter === 'special') return TURKISH_ALPHABET.filter((l) => l.isSpecial);
    if (alphabetFilter === 'vowels') return TURKISH_ALPHABET.filter((l) => l.kind !== 'consonant');
    return TURKISH_ALPHABET;
  }, [alphabetFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            <span>{isFa ? 'کارگاه ساختارواژه و آواشناسی' : 'Morphology & Phonetics Workbench'}</span>
            <span aria-hidden="true"> · </span>
            <span>{isFa ? 'از الفبای ۲۹‌گانه تا پسوندهای پیشرفته' : '29-Letter Script to Agglutination'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {isFa ? 'آزمایشگاه گرامر و الفبای صوتی ترکی' : 'Turkish Grammar & Alphabet Soundboard'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {isFa
              ? 'بین کارگاه ترکیب پسوندها و جدول صوتی ۲۹ حرف الفبای ترکی جابه‌جا شوید تا تلفظ دقیق و قوانین آوایی را با صدا بشنوید.'
              : 'Switch between the live Suffix Harmony Lab and the interactive 29-letter Turkish phonetic soundboard.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              playTileClickSound(soundEnabled);
              setLabMode('suffix');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              labMode === 'suffix'
                ? 'bg-white text-[#0F172A] shadow-sm'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            {isFa ? 'کارگاه پسوندها' : 'Suffix Lab'}
          </button>
          <button
            type="button"
            onClick={() => {
              playTileClickSound(soundEnabled);
              setLabMode('alphabet');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              labMode === 'alphabet'
                ? 'bg-white text-[#0F172A] shadow-sm'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            {isFa ? 'الفبای صوتی ترکی (۲۹ حرف)' : '29-Letter Soundboard'}
          </button>
        </div>
      </div>

      {labMode === 'alphabet' ? (
        <div className="space-y-6">
          {/* Selected Letter Spotlight Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl border border-slate-200 bg-[#F8FAFC] flex flex-col items-center justify-center shrink-0">
                <span className="font-display text-3xl font-bold text-[#0F172A] ltr-isolate">
                  {selectedLetter.upper} {selectedLetter.lower}
                </span>
                <span className="text-[11px] font-mono-tabular text-[#0D9488] ltr-isolate">
                  {selectedLetter.ipa}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span>
                    {selectedLetter.kind === 'back-vowel'
                      ? isFa
                        ? 'واکه پسین (Kalın)'
                        : 'Back Vowel (Kalın)'
                      : selectedLetter.kind === 'front-vowel'
                        ? isFa
                          ? 'واکه پیشین (İnce)'
                          : 'Front Vowel (İnce)'
                        : isFa
                          ? 'هم‌خوان (Ünsüz)'
                          : 'Consonant'}
                  </span>
                  {selectedLetter.isSpecial && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#D92B3A]">
                        {isFa ? 'حرف ویژه الفبای ترکی' : 'Special Turkish Letter'}
                      </span>
                    </>
                  )}
                </div>
                <div className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="ltr-isolate">{selectedLetter.exampleWord}</span>
                  <span className="text-sm font-medium text-slate-500">
                    ({isFa ? selectedLetter.meaningFa : selectedLetter.meaningEn})
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {isFa ? selectedLetter.tipFa : selectedLetter.tipEn}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => void speakTurkish(selectedLetter.exampleWord, 0.92)}
                className="tactile-btn-teal inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-3 text-sm font-semibold text-white cursor-pointer"
              >
                {letterWordStatus === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>
                  {isFa
                    ? `شنیدن «${selectedLetter.exampleWord}»`
                    : `Hear "${selectedLetter.exampleWord}"`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void speakTurkish(selectedLetter.exampleWord, 0.65)}
                className="tactile-btn-surface inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <Turtle className="w-4 h-4 text-[#D97706]" />
                <span>{isFa ? 'آهسته' : 'Slow'}</span>
              </button>
            </div>
          </div>

          {/* Alphabet Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'all', fa: 'همه ۲۹ حرف', en: 'All 29 Letters' },
                  { id: 'special', fa: '۷ حرف ویژه (Ç, Ğ, I, İ, Ö, Ş, Ü)', en: '7 Special Letters' },
                  { id: 'vowels', fa: '۸ حرف صدادار (واکه‌ها)', en: '8 Vowels' }
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAlphabetFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    alphabetFilter === f.id
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {isFa ? f.fa : f.en}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">
              {isFa
                ? 'روی هر حرف بزنید تا تلفظ واژه نمونه بلافاصله پخش شود'
                : 'Tap any letter tile to hear its native Turkish pronunciation'}
            </span>
          </div>

          {/* 29-Letter Soundboard Grid */}
          <div dir="ltr" className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {visibleLetters.map((item) => {
              const active = selectedLetter.upper === item.upper;
              return (
                <button
                  key={item.upper}
                  type="button"
                  onClick={() => {
                    setSelectedLetter(item);
                    void speakTurkish(item.exampleWord, 0.92);
                  }}
                  className={`tactile-btn-surface text-left rounded-xl border p-3.5 space-y-1.5 cursor-pointer transition-all ${
                    active
                      ? 'border-[#0D9488] bg-[#0D9488]/5 ring-2 ring-[#0D9488]/20'
                      : item.isSpecial
                        ? 'border-[#D92B3A]/40 bg-white hover:border-[#D92B3A]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold text-[#0F172A]">
                      {item.upper} {item.lower}
                    </span>
                    <Volume2
                      className={`w-3.5 h-3.5 ${
                        active ? 'text-[#0D9488]' : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <div className="text-xs font-semibold text-[#0D9488] truncate">
                    {item.exampleWord}
                  </div>
                  <div
                    dir={isFa ? 'rtl' : 'ltr'}
                    className="text-[11px] text-slate-500 truncate"
                  >
                    {isFa ? item.meaningFa : item.meaningEn} ·{' '}
                    <span className="font-mono-tabular ltr-isolate">{item.ipa}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-slate-600 block">
                {isFa ? '۱. انتخاب ریشه اسم (Kök)' : '1. Choose Root Noun (Kök)'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                {NOUN_STEMS.map((item) => {
                  const active = item.id === selectedStemId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playTileClickSound(soundEnabled);
                        setSelectedStemId(item.id);
                      }}
                      className={`tactile-btn-surface rounded-xl border px-3 py-2.5 text-start cursor-pointer ${
                        active
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
                          : 'border-slate-200 bg-slate-50 text-[#0F172A] hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-bold ltr-isolate">{item.base}</div>
                      <div className={`text-[11px] ${active ? 'text-white/75' : 'text-slate-500'}`}>
                        {isFa ? item.meaningFa : item.meaningEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-slate-600 block">
                {isFa ? '۲. شمار (مفرد / جمع)' : '2. Number (Çoğul Eki)'}
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    playTileClickSound(soundEnabled);
                    setPlural(false);
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    !plural ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isFa ? 'مفرد' : 'Singular'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTileClickSound(soundEnabled);
                    setPlural(true);
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    plural ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isFa ? 'جمع (-ler / -lar)' : 'Plural (-ler / -lar)'}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-slate-600 block">
                {isFa ? '۳. پسوند ملکی (İyelik Eki)' : '3. Possessive (İyelik Eki)'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                {(
                  [
                    { id: 'none', fa: 'بدون ملکی', en: 'None' },
                    { id: 'my', fa: 'مالِ من (-im)', en: 'My (-im)' },
                    { id: 'your', fa: 'مالِ تو (-in)', en: 'Your (-in)' },
                    { id: 'our', fa: 'مالِ ما (-imiz)', en: 'Our (-imiz)' }
                  ] as const
                ).map((opt) => {
                  const active = possessive === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playTileClickSound(soundEnabled);
                        setPossessive(opt.id);
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0D9488] bg-[#0D9488] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                      }`}
                    >
                      {isFa ? opt.fa : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-slate-600 block">
                {isFa ? '۴. حالت اسمی (Hal Eki)' : '4. Case Ending (Hal Eki)'}
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'nom', fa: 'ساده (فاعلی)', en: 'Base (Nominative)' },
                    { id: 'loc', fa: 'در (-de)', en: 'In / At (-de)' },
                    { id: 'dat', fa: 'به (-e)', en: 'To (-e)' },
                    { id: 'abl', fa: 'از (-den)', en: 'From (-den)' },
                    { id: 'acc', fa: 'را (-i)', en: 'Definite (-i)' }
                  ] as const
                ).map((c) => {
                  const active = caseEnding === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        playTileClickSound(soundEnabled);
                        setCaseEnding(c.id);
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D92B3A] bg-[#D92B3A] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                      }`}
                    >
                      {isFa ? c.fa : c.en}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Perspective Morphology Output */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[#0D9488]">{synthesis.harmonyGroup}</div>
                  <div
                    dir="ltr"
                    className={`text-3xl sm:text-4xl font-bold font-display tracking-tight text-[#0F172A] ${
                      isFa ? 'text-right' : 'text-left'
                    }`}
                  >
                    {synthesis.word}
                  </div>
                  <p className="text-sm text-slate-600">
                    {isFa ? 'معنی فارسی: ' : 'Meaning: '}
                    <strong className="text-[#0F172A]">«{synthesis.gloss}»</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void speakTurkish(synthesis.word, 0.94)}
                    className="tactile-btn-teal inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-3 text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
                  >
                    {wordStatus === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>{isFa ? 'تلفظ واژه' : 'Pronounce'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void speakTurkish(synthesis.word, 0.65)}
                    className="tactile-btn-surface inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-[#0F172A] whitespace-nowrap cursor-pointer"
                  >
                    {wordSlowStatus === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#D97706]" />
                    ) : (
                      <Turtle className="w-4 h-4 text-[#D97706]" />
                    )}
                    <span>{isFa ? 'آهسته' : 'Slow'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-500">
                  {isFa ? 'زنجیره پیوندی پسوندها (چپ به راست)' : 'Agglutinative Morpheme Chain'}
                </div>
                <div dir="ltr" className="flex flex-wrap items-center gap-3">
                  {synthesis.blocks.map((block, idx) => {
                    const clickable = Boolean(block.speakText);
                    return (
                      <React.Fragment key={block.label}>
                        {idx > 0 && <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />}
                        <button
                          type="button"
                          disabled={!clickable}
                          onClick={() => {
                            if (block.speakText) void speakTurkish(block.speakText, 0.92);
                          }}
                          dir={isFa ? 'rtl' : 'ltr'}
                          className={`text-start rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 shadow-[0_3px_0_0_#E2E8F0] ${
                            clickable ? 'hover:border-[#0D9488] cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                            <span>{block.label}</span>
                            {clickable && <Volume2 className="w-3 h-3 text-[#0D9488]" />}
                          </div>
                          <div
                            dir="ltr"
                            className="text-lg font-bold font-mono-tabular text-[#0F172A]"
                          >
                            {block.text}
                          </div>
                          <div className="text-[11px] text-[#0D9488] mt-0.5">{block.note}</div>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                  <BookOpen className="w-4 h-4 text-[#D92B3A]" />
                  <span>{isFa ? 'قوانین آوایی فعال‌شده' : 'Active Turkish Sound Rules'}</span>
                </div>
                {synthesis.rulesTriggered.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    {isFa
                      ? 'هماهنگی واکه‌ها بدون تغییر هم‌خوان یا نیاز به حرف میانجی اعمال شد.'
                      : 'Pure vowel harmony applies cleanly without consonant mutation or buffer letters.'}
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700">
                    {synthesis.rulesTriggered.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* 8-Vowel Harmony Matrix */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {isFa
                  ? 'جدول ۸ واکه ترکی و هماهنگی آن‌ها (Ünlü Uyumu)'
                  : 'Turkish 8-Vowel Harmony Matrix (Ünlü Uyumu)'}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pe-4 font-semibold">
                        {isFa ? 'آخرین واکه ریشه' : 'Last Stem Vowel'}
                      </th>
                      <th className="py-2.5 pe-4 font-semibold">{isFa ? 'دسته' : 'Category'}</th>
                      <th className="py-2.5 pe-4 font-semibold">
                        {isFa ? '۲گانه (-e / -a)' : '2-Way (-e / -a)'}
                      </th>
                      <th className="py-2.5 font-semibold">
                        {isFa ? '۴گانه (-i / -ı / -ü / -u)' : '4-Way (-i / -ı / -ü / -u)'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono-tabular">
                    <tr>
                      <td className="py-2.5 pe-4 font-bold text-[#D97706] ltr-isolate">a, ı</td>
                      <td className="py-2.5 pe-4 font-sans text-slate-700">
                        {isFa ? 'پسین · غیرگرد' : 'Back · Unrounded'}
                      </td>
                      <td className="py-2.5 pe-4 font-semibold text-[#0F172A] ltr-isolate">
                        a (-lar, -da)
                      </td>
                      <td className="py-2.5 font-semibold text-[#0F172A] ltr-isolate">
                        ı (-ım, -sı)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pe-4 font-bold text-[#D97706] ltr-isolate">o, u</td>
                      <td className="py-2.5 pe-4 font-sans text-slate-700">
                        {isFa ? 'پسین · گرد' : 'Back · Rounded'}
                      </td>
                      <td className="py-2.5 pe-4 font-semibold text-[#0F172A] ltr-isolate">
                        a (-lar, -da)
                      </td>
                      <td className="py-2.5 font-semibold text-[#0F172A] ltr-isolate">
                        u (-um, -su)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pe-4 font-bold text-[#0D9488] ltr-isolate">e, i</td>
                      <td className="py-2.5 pe-4 font-sans text-slate-700">
                        {isFa ? 'پیشین · غیرگرد' : 'Front · Unrounded'}
                      </td>
                      <td className="py-2.5 pe-4 font-semibold text-[#0F172A] ltr-isolate">
                        e (-ler, -de)
                      </td>
                      <td className="py-2.5 font-semibold text-[#0F172A] ltr-isolate">
                        i (-im, -si)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pe-4 font-bold text-[#0D9488] ltr-isolate">ö, ü</td>
                      <td className="py-2.5 pe-4 font-sans text-slate-700">
                        {isFa ? 'پیشین · گرد' : 'Front · Rounded'}
                      </td>
                      <td className="py-2.5 pe-4 font-semibold text-[#0F172A] ltr-isolate">
                        e (-ler, -de)
                      </td>
                      <td className="py-2.5 font-semibold text-[#0F172A] ltr-isolate">
                        ü (-üm, -sü)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
