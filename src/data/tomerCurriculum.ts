import { LessonUnit } from '../types/tomer';

export const TOMER_CURRICULUM: LessonUnit[] = [
  // ===================== CHAPTER 1: A1 BAŞLANGIÇ =====================
  {
    id: 'a1-u1',
    level: 'A1',
    unitNumber: 1,
    title: 'Greetings, Introductions & Etiquette',
    turkishTitle: 'Merhaba! Tanışma ve Selamlaşma',
    subtitle: 'Start from zero with exact time-of-day greetings, informal vs. polite "how are you", introductions, and farewells.',
    landmark: 'Galata Square',
    skills: ['Dinleme', 'Kelime', 'Yazma'],
    xpReward: 40,
    estimatedMinutes: 5,
    culturalTip:
      'Turkish farewells distinguish who leaves vs. who stays: the person leaving says "Hoşça kal / Hoşça kalın" (Stay well), and the person staying replies "Güle güle" (Go smiling).',
    grammarSpotlight: {
      title: 'Informal (Sen) vs. Polite (Siz) & Polite Replies',
      formula: 'Nasılsın? (informal)  |  Nasılsınız? (polite)  |  Teşekkür ederim → Rica ederim',
      example: 'Merhaba, benim adım Leyla. Memnun oldum! (Hello, my name is Leyla. Nice to meet you!)'
    },
    exercises: [
      {
        id: 'a1-u1-e1',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen carefully to the morning greeting and choose its exact translation.',
        spokenText: 'Merhaba, günaydın!',
        ipaGuide: '/meɾ.ha.ˈba ɟy.naj.ˈdɯn/',
        englishTranslation: 'Hello, good morning!',
        options: [
          { id: 'o1', label: 'Hello, good morning!' },
          { id: 'o2', label: 'Hello, good night!' },
          { id: 'o3', label: 'Good evening, goodbye!' },
          { id: 'o4', label: 'Good day, thank you!' }
        ],
        correctOptionId: 'o1',
        explanation:
          '"Merhaba" works at any hour, while "Günaydın" means "Good morning" from sunrise until late morning (around 11:00 AM).',
        grammarRuleTag: 'A1 Time-of-Day Greetings'
      },
      {
        id: 'a1-u1-e2',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Which exact form asks "Good evening, how are you?" politely to a teacher, elder, or colleague?',
        turkishSentence: 'İyi akşamlar, ___?',
        englishGloss: 'Good evening, how are you? (polite)',
        turkishAudioText: 'İyi akşamlar, nasılsınız?',
        options: [
          { id: 'o1', label: 'nasılsınız', sublabel: 'Polite / plural (Siz)' },
          { id: 'o2', label: 'nasılsın', sublabel: 'Informal / singular (Sen)' },
          { id: 'o3', label: 'iyiyim', sublabel: 'I am fine' },
          { id: 'o4', label: 'neredesin', sublabel: 'Where are you?' }
        ],
        correctOptionId: 'o1',
        explanation:
          'Use "Nasılsınız?" (with polite suffix -sınız) for strangers, elders, and formal TÖMER dialogues; use "Nasılsın?" with close friends.',
        grammarRuleTag: 'Informal (Sen) vs. Polite (Siz)'
      },
      {
        id: 'a1-u1-e3',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Build the exact polite reply: "I am fine, thank you, how are you?"',
        sourceSentence: 'I am fine, thank you, how are you?',
        targetSentence: 'İyiyim teşekkür ederim siz nasılsınız',
        tiles: ['İyiyim', 'teşekkür', 'ederim', 'siz', 'nasılsınız', 'sen', 'hoşça'],
        correctOrder: ['İyiyim', 'teşekkür', 'ederim', 'siz', 'nasılsınız'],
        explanation:
          '"İyiyim" = iyi + y (buffer) + im ("I am fine"), and "teşekkür ederim" is the standard polite thank you.',
        grammarRuleTag: 'A1 Polite Reply Structure'
      },
      {
        id: 'a1-u1-e4',
        type: 'multiple-choice',
        skill: 'Kelime',
        prompt: 'Which expression means "Nice to meet you" right after someone introduces themselves?',
        turkishSentence: 'Merhaba, benim adım Leyla. ___!',
        englishGloss: 'Hello, my name is Leyla. Nice to meet you!',
        turkishAudioText: 'Merhaba, benim adım Leyla. Memnun oldum!',
        options: [
          { id: 'o1', label: 'Memnun oldum', sublabel: 'Literally: I became pleased' },
          { id: 'o2', label: 'Benim adım', sublabel: 'My name is...' },
          { id: 'o3', label: 'Afiyet olsun', sublabel: 'Enjoy your meal' },
          { id: 'o4', label: 'Rica ederim', sublabel: 'You are welcome' }
        ],
        correctOptionId: 'o1',
        explanation:
          'After "Benim adım ...", always reply with "Memnun oldum" (Nice to meet you) or "Ben de memnun oldum" (Nice to meet you too).',
        grammarRuleTag: 'A1 Introduction Formula'
      },
      {
        id: 'a1-u1-e5',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the short introduction dialogue and select its accurate meaning.',
        spokenText: 'Adınız ne? Benim adım Emre.',
        ipaGuide: '/a.dɯ.ˈnɯz ne be.ˈnim a.ˈdɯm em.ˈɾe/',
        englishTranslation: 'What is your name? My name is Emre.',
        options: [
          { id: 'o1', label: 'What is your name? My name is Emre.' },
          { id: 'o2', label: 'Where are you from? I am from Ankara.' },
          { id: 'o3', label: 'How are you? I am very well.' },
          { id: 'o4', label: 'What time is it? It is three o’clock.' }
        ],
        correctOptionId: 'o1',
        explanation:
          '"Adın ne?" asks a friend’s name, whereas "Adınız ne?" politely asks someone’s name using the -ınız ("your", polite) suffix.',
        grammarRuleTag: 'Asking Names (Adın / Adınız ne?)'
      },
      {
        id: 'a1-u1-e6',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Arrange the words accurately to say: "My name is Kerem, I am from Iran."',
        sourceSentence: 'My name is Kerem, I am from Iran.',
        targetSentence: 'Benim adım Kerem İranlıyım',
        tiles: ['Benim', 'adım', 'Kerem', 'İranlıyım', 'nerelisin', 'sen'],
        correctOrder: ['Benim', 'adım', 'Kerem', 'İranlıyım'],
        explanation:
          'Origin suffix "-lı" follows 4-way harmony after "İran" (back vowel a) + buffer "y" + "-ım" ("I am"): İranlıyım (written without an apostrophe per TDK rules).',
        grammarRuleTag: 'Origin Suffix (-lı / -li / -lu / -lü)'
      },
      {
        id: 'a1-u1-e7',
        type: 'multiple-choice',
        skill: 'Kelime',
        prompt: 'Someone says "Çok teşekkür ederim!" (Thank you very much). What is the exact polite response?',
        turkishSentence: 'Çok teşekkür ederim! — ___!',
        englishGloss: 'Thank you very much! — You are welcome!',
        turkishAudioText: 'Çok teşekkür ederim! Rica ederim!',
        options: [
          { id: 'o1', label: 'Rica ederim', sublabel: 'You are welcome / My pleasure' },
          { id: 'o2', label: 'Özür dilerim', sublabel: 'I apologize / I am sorry' },
          { id: 'o3', label: 'Affedersiniz', sublabel: 'Excuse me' },
          { id: 'o4', label: 'Lütfen', sublabel: 'Please' }
        ],
        correctOptionId: 'o1',
        explanation:
          '"Rica ederim" is the standard polite reply to "Teşekkür ederim". Do not confuse it with "Özür dilerim" (I am sorry) or "Affedersiniz" (Excuse me).',
        grammarRuleTag: 'A1 Politeness Precision'
      },
      {
        id: 'a1-u1-e8',
        type: 'multiple-choice',
        skill: 'Kelime',
        prompt: 'Your friend is leaving your home or shop while you are staying inside. Which exact farewell do you say to them?',
        turkishSentence: 'Görüşürüz Ali! — ___!',
        englishGloss: 'See you Ali! — Farewell (go safely)!',
        turkishAudioText: 'Görüşürüz Ali! Hoşça kal, güle güle!',
        options: [
          { id: 'o1', label: 'Güle güle', sublabel: 'Said by the person staying to the one leaving' },
          { id: 'o2', label: 'Hoşça kalın', sublabel: 'Said by the person leaving to the one staying' },
          { id: 'o3', label: 'Hoş geldiniz', sublabel: 'Welcome (when someone arrives)' },
          { id: 'o4', label: 'Günaydın', sublabel: 'Good morning' }
        ],
        correctOptionId: 'o1',
        explanation:
          'TÖMER A1 key rule: the departing person says "Hoşça kal / Hoşça kalın" ("stay well"), and the person remaining behind responds "Güle güle" ("go smiling").',
        grammarRuleTag: 'Exact Farewells (Hoşça kal vs. Güle güle)'
      }
    ]
  },
  {
    id: 'a1-u0',
    level: 'A1',
    unitNumber: 2,
    title: 'Turkish Alphabet & Vowel Harmony',
    turkishTitle: 'Alfabe ve Ünlü Uyumu',
    subtitle: 'Master the 29-letter phonetic script (Ç, Ğ, I, İ, Ö, Ş, Ü), vowel harmony, and yes/no questions.',
    landmark: 'İstiklal Bookshop',
    skills: ['Dinleme', 'Dil Bilgisi', 'Kelime'],
    xpReward: 40,
    estimatedMinutes: 5,
    culturalTip:
      'Turkish is 100% phonetic: once you master the 7 special letters (ç, ğ, ı, i, ö, ş, ü), every word is read exactly as written.',
    grammarSpotlight: {
      title: 'Special Letters & Vowel Harmony (Ünlü Uyumu)',
      formula: 'Back (a, ı, o, u) → -lar / -da   |   Front (e, i, ö, ü) → -ler / -de',
      example: 'Ilık (ولرم) vs. İstanbul · ağaç (غ صامت) · evlerimizde (در خانه‌های ما)'
    },
    exercises: [
      {
        id: 'a1-u0-e1',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen carefully to the Turkish phrase with special letters (ç, ş, ü) and choose its exact match.',
        spokenText: 'Çiçek çok güzel',
        ipaGuide: '/tʃi.ˈtʃec tʃok ɟy.ˈzel/',
        englishTranslation: 'The flower is very beautiful',
        options: [
          { id: 'al1', label: 'Çiçek çok güzel' },
          { id: 'al2', label: 'Şeker çok sıcak' },
          { id: 'al3', label: 'Öğrenci çok hızlı' },
          { id: 'al4', label: 'Güneş çok parlak' }
        ],
        correctOptionId: 'al1',
        explanation:
          'Turkish "ç" always sounds like "ch" in "chair", and "ü" is pronounced with rounded lips.',
        grammarRuleTag: 'A1 Phonetics: ç / ü'
      },
      {
        id: 'a1-u0-e2',
        type: 'multiple-choice',
        skill: 'Kelime',
        prompt: 'How does the Turkish letter "Ğ / ğ" (Yumuşak G) behave between vowels like in "öğretmen"?',
        turkishSentence: 'Benim öğretmenim çok iyi.',
        englishGloss: 'My teacher is very good.',
        turkishAudioText: 'Benim öğretmenim çok iyi.',
        options: [
          { id: 'g1', label: 'It lengthens the preceding vowel smoothly (silent g)', sublabel: 'öğretmen → ööretmen' },
          { id: 'g2', label: 'It sounds like a hard English G in "go"' },
          { id: 'g3', label: 'It sounds like English J in "jam"' },
          { id: 'g4', label: 'It is pronounced like SH' }
        ],
        correctOptionId: 'g1',
        explanation:
          'Yumuşak G (ğ) never starts a word and is silent—it gently lengthens the vowel before it.',
        grammarRuleTag: 'A1 Phonetics: Yumuşak G (ğ)'
      },
      {
        id: 'a1-u0-e3',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the phrase contrasting dotted "i" and dotless "ı" and select what you hear.',
        spokenText: 'Ilık su içiyorum',
        ipaGuide: '/ɯ.ˈɫɯk su i.tʃi.ˈjo.ɾum/',
        englishTranslation: 'I am drinking lukewarm water',
        options: [
          { id: 'il1', label: 'Ilık su içiyorum' },
          { id: 'il2', label: 'İyi çay istiyorum' },
          { id: 'il3', label: 'Sıcak kahve alıyorum' },
          { id: 'il4', label: 'Soğuk süt içiyorum' }
        ],
        correctOptionId: 'il1',
        explanation:
          '"Ilık" starts with dotless back vowel I (/ɯ/), while "içiyorum" starts with dotted front vowel İ (/i/).',
        grammarRuleTag: 'I vs. İ Contrast'
      },
      {
        id: 'a1-u0-e4',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Arrange the Turkish words to write: "Good evening, thank you."',
        sourceSentence: 'Good evening, thank you.',
        targetSentence: 'İyi akşamlar teşekkür ederim',
        tiles: ['İyi', 'akşamlar', 'teşekkür', 'ederim', 'günaydın', 'merhaba'],
        correctOrder: ['İyi', 'akşamlar', 'teşekkür', 'ederim'],
        explanation:
          'Notice "ş" always sounds like "sh" in both "akşamlar" and "teşekkür".',
        grammarRuleTag: 'Special Letter: Ş / ş'
      },
      {
        id: 'a1-u0-e5',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Build the phrase "in our houses" using front-vowel harmony.',
        stem: 'ev',
        stemMeaning: 'house',
        targetMeaning: 'in our houses',
        harmonyType: 'front',
        targetResult: 'evlerimizde',
        slots: [
          { slotLabel: 'Plural', options: ['-lar', '-ler'], correctOption: '-ler' },
          { slotLabel: 'Possessive (our)', options: ['-ımız', '-imiz', '-umuz'], correctOption: '-imiz' },
          { slotLabel: 'Locative (in)', options: ['-da', '-de', '-ta'], correctOption: '-de' }
        ],
        explanation:
          'Because "ev" has the front unrounded vowel "e", every following suffix stays in the front unrounded track: -ler + -imiz + -de → evlerimizde.',
        grammarRuleTag: 'Front Vowel Harmony (e / i)'
      },
      {
        id: 'a1-u0-e6',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Choose the correct question particle to complete: "Bu bir kalem ___?"',
        turkishSentence: 'Bu bir kalem ___?',
        englishGloss: 'Is this a pen?',
        turkishAudioText: 'Bu bir kalem mi?',
        options: [
          { id: 'q1', label: 'mı' },
          { id: 'q2', label: 'mi' },
          { id: 'q3', label: 'mu' },
          { id: 'q4', label: 'mü' }
        ],
        correctOptionId: 'q2',
        explanation:
          'The last vowel of "kalem" is "e" (front unrounded). In 4-way vowel harmony, e/i always select "mi".',
        grammarRuleTag: '4-Way Question Particle (mı/mi/mu/mü)'
      }
    ]
  },
  {
    id: 'a1-u2',
    level: 'A1',
    unitNumber: 3,
    title: 'Kahvaltı & Grand Bazaar',
    turkishTitle: 'Kahvaltı ve Çarşı',
    subtitle: 'Order tea and simit, count objects, and use the locative (-de/-da) case.',
    landmark: 'Kadıköy Tea Garden',
    skills: ['Kelime', 'Okuma', 'Dil Bilgisi'],
    xpReward: 45,
    estimatedMinutes: 5,
    culturalTip:
      'Turkish breakfast (kahvaltı) literally means "under the coffee"—a light meal eaten before strong Turkish coffee.',
    grammarSpotlight: {
      title: 'Consonant Assimilation (Fıstıkçı Şahap)',
      formula: 'After f, s, t, k, ç, ş, h, p:   d → t   (mutfak + -da = mutfakta)',
      example: 'park + -ta = parkta   ·   sınıf + -ta = sınıfta'
    },
    exercises: [
      {
        id: 'a1-u2-e1',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Assemble "at the restaurants" applying back-vowel harmony!',
        stem: 'lokanta',
        stemMeaning: 'restaurant',
        targetMeaning: 'at the restaurants',
        harmonyType: 'back',
        targetResult: 'lokantalarda',
        slots: [
          { slotLabel: 'Plural', options: ['-lar', '-ler'], correctOption: '-lar' },
          { slotLabel: 'Locative', options: ['-da', '-de', '-ta'], correctOption: '-da' }
        ],
        explanation:
          '"lokanta" ends in back vowel "a", selecting "-lar". Since "r" is voiced, locative stays "-da" → lokantalarda.',
        grammarRuleTag: 'Back Vowel Locative'
      },
      {
        id: 'a1-u2-e2',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Which form correctly says "in the kitchen" (mutfak)?',
        turkishSentence: 'Annem şimdi ___ çay demliyor.',
        englishGloss: 'My mother is brewing tea in the kitchen now.',
        turkishAudioText: 'Annem şimdi mutfakta çay demliyor.',
        options: [
          { id: 'm1', label: 'mutfakda' },
          { id: 'm2', label: 'mutfakta' },
          { id: 'm3', label: 'mutfakte' },
          { id: 'm4', label: 'mutfağda' }
        ],
        correctOptionId: 'm2',
        explanation:
          '"mutfak" ends in voiceless "k" (part of f-s-t-k-ç-ş-h-p), forcing "-da" to harden into "-ta": mutfakta.',
        grammarRuleTag: 'Consonant Hardening (d → t)'
      },
      {
        id: 'a1-u2-e3',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Build the sentence: "Two glasses of tea and one simit, please."',
        sourceSentence: 'Two glasses of tea and one simit, please.',
        targetSentence: 'İki bardak çay ve bir simit lütfen',
        tiles: ['İki', 'bardak', 'çay', 've', 'bir', 'simit', 'lütfen', 'bardaklar'],
        correctOrder: ['İki', 'bardak', 'çay', 've', 'bir', 'simit', 'lütfen'],
        explanation:
          'Never pluralize nouns after numbers in Turkish: "iki bardak" (not bardaklar).',
        grammarRuleTag: 'Numbers + Singular Nouns'
      },
      {
        id: 'a1-u2-e4',
        type: 'reading-passage',
        skill: 'Okuma',
        prompt: 'Read this short note from a Turkish friend and answer the TÖMER question.',
        passageTitle: 'Pazar Kahvaltısı',
        passageText:
          'Bugün pazar. Saat dokuzda Moda’daki çay bahçesinde buluşuyoruz. Masada taze simit, beyaz peynir, zeytin ve sıcak çay var. Sen de gel!',
        passageQuestion: 'Arkadaşlar saat kaçta ve nerede buluşuyor?',
        options: [
          { id: 'r1', label: 'Saat sekizde okulda' },
          { id: 'r2', label: 'Saat dokuzda Moda’daki çay bahçesinde' },
          { id: 'r3', label: 'Saat onda kütüphanede' },
          { id: 'r4', label: 'Akşam Taksim’de' }
        ],
        correctOptionId: 'r2',
        explanation:
          '"Saat dokuzda Moda’daki çay bahçesinde buluşuyoruz" directly states 9:00 at the Moda tea garden.',
        grammarRuleTag: 'A1 Time & Location Reading'
      }
    ]
  },
  {
    id: 'a1-u3',
    level: 'A1',
    unitNumber: 4,
    title: 'City Transit & Present Tense',
    turkishTitle: 'Şehir İçi Ulaşım ve Şimdiki Zaman',
    subtitle: 'Navigate Istanbul ferries, trams, and conjugate verbs with -iyor.',
    landmark: 'Bosphorus Ferry Pier',
    skills: ['Dil Bilgisi', 'Dinleme', 'Yazma'],
    xpReward: 50,
    estimatedMinutes: 5,
    culturalTip:
      'Crossing from Europe to Asia by ferry (vapur) takes just 20 minutes and is accompanied by seagulls chasing tossed simit crumbs.',
    grammarSpotlight: {
      title: 'Present Continuous (-iyor / -ıyor / -uyor / -üyor)',
      formula: 'gel- + -iyor + -um = geliyorum   |   git- (t→d) + -iyor + -um = gidiyorum',
      example: 'oku- + -yor + -sun = okuyorsun'
    },
    exercises: [
      {
        id: 'a1-u3-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Complete the sentence with the right present continuous form of "gitmek" (to go):',
        turkishSentence: 'Ben her gün metroyla işe ___.',
        englishGloss: 'I go to work by metro every day.',
        turkishAudioText: 'Ben her gün metroyla işe gidiyorum.',
        options: [
          { id: 'g1', label: 'gitiyorum' },
          { id: 'g2', label: 'gidiyorum' },
          { id: 'g3', label: 'gidiyor' },
          { id: 'g4', label: 'gideceğim' }
        ],
        correctOptionId: 'g2',
        explanation:
          'The verb stem "git-" undergoes consonant softening (t → d) before a vowel suffix: gid + iyor + um = gidiyorum.',
        grammarRuleTag: 'Stem Consonant Softening (t → d)'
      },
      {
        id: 'a1-u3-e2',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the Istanbul transit direction and select the right translation.',
        spokenText: 'Vapur iskelesi sağda, otobüs durağı ise solda.',
        ipaGuide: '/va.ˈpuɾ is.ce.le.ˈsi saː.ˈda/',
        englishTranslation: 'The ferry pier is on the right, and the bus stop is on the left.',
        options: [
          { id: 'd1', label: 'The ferry pier is on the right, and the bus stop is on the left.' },
          { id: 'd2', label: 'The train station is straight ahead behind the bank.' },
          { id: 'd3', label: 'The ferry departs in ten minutes from platform two.' },
          { id: 'd4', label: 'The bus stop is closed today due to construction.' }
        ],
        correctOptionId: 'd1',
        explanation: '"sağda" = on the right, "solda" = on the left, "vapur iskelesi" = ferry pier.',
        grammarRuleTag: 'Spatial Directions'
      },
      {
        id: 'a1-u3-e3',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Conjugate "we are coming" from the verb stem "gel-".',
        stem: 'gel',
        stemMeaning: 'come',
        targetMeaning: 'we are coming',
        harmonyType: 'front',
        targetResult: 'geliyoruz',
        slots: [
          { slotLabel: 'Present (-iyor)', options: ['-ıyor', '-iyor', '-uyor'], correctOption: '-iyor' },
          { slotLabel: 'We (-uz)', options: ['-um', '-sun', '-uz'], correctOption: '-uz' }
        ],
        explanation:
          '"gel" takes front "-iyor", and because "-iyor" ends in back vowel "o", the personal ending harmonizes to "-uz" → geliyoruz!',
        grammarRuleTag: 'Present Continuous Harmony Shift'
      },
      {
        id: 'a1-u3-e4',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Arrange the tiles to translate: "They are waiting at the tram stop."',
        sourceSentence: 'They are waiting at the tram stop.',
        targetSentence: 'Onlar tramvay durağında bekliyorlar',
        tiles: ['Onlar', 'tramvay', 'durağında', 'bekliyorlar', 'beklemiyor', 'durakta'],
        correctOrder: ['Onlar', 'tramvay', 'durağında', 'bekliyorlar'],
        explanation:
          'Notice "bekle-" drops its final "e" before "-iyor" and narrows to "bekliyorlar".',
        grammarRuleTag: 'Vowel Narrowing (e → i)'
      }
    ]
  },

  // ===================== CHAPTER 2: A2 TEMEL =====================
  {
    id: 'a2-u1',
    level: 'A2',
    unitNumber: 5,
    title: 'Past Tense & Travel Stories',
    turkishTitle: 'Geçmiş Zaman ve Seyahat',
    subtitle: 'Narrate witnessed past events (-di) and reported/discovered facts (-miş).',
    landmark: 'Cappadocia Valley',
    skills: ['Dil Bilgisi', 'Okuma', 'Dinleme'],
    xpReward: 55,
    estimatedMinutes: 5,
    culturalTip:
      'Turkish distinguishes whether you saw an event yourself (-di) or heard/discovered it later (-miş)—a favorite TÖMER A2 grammar test!',
    grammarSpotlight: {
      title: 'Witnessed (-di) vs. Reported (-miş) Past',
      formula: 'Gördüm (I saw it myself)   vs.   Gelmiş (Apparently he arrived)',
      example: 'Dün yağmur yağdı.   ·   Gece kar yağmış!'
    },
    exercises: [
      {
        id: 'a2-u1-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'You wake up and see wet streets outside for the first time. Which verb fits best?',
        turkishSentence: 'Aaa, gece çok yağmur ___!',
        englishGloss: 'Oh, it rained heavily during the night (apparently)!',
        turkishAudioText: 'Aaa, gece çok yağmur yağmış!',
        options: [
          { id: 'p1', label: 'yağdı', sublabel: 'I watched it rain' },
          { id: 'p2', label: 'yağmış', sublabel: 'I just noticed / inferred it' },
          { id: 'p3', label: 'yağıyor', sublabel: 'Currently raining' },
          { id: 'p4', label: 'yağacak', sublabel: 'Will rain' }
        ],
        correctOptionId: 'p2',
        explanation:
          'When you notice evidence after the fact (without witnessing the action), Turkish uses "-miş/-mış/-muş/-müş".',
        grammarRuleTag: 'Evidential Past (-miş)'
      },
      {
        id: 'a2-u1-e2',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Build "I read (the book)" in witnessed past tense from "oku-".',
        stem: 'oku',
        stemMeaning: 'read',
        targetMeaning: 'I read (witnessed past)',
        harmonyType: 'back',
        targetResult: 'okudum',
        slots: [
          { slotLabel: 'Past (-dı/-du)', options: ['-dı', '-di', '-du', '-dü'], correctOption: '-du' },
          { slotLabel: 'Person (I)', options: ['-m', '-n', '-k'], correctOption: '-m' }
        ],
        explanation:
          '"oku" ends in back rounded "u", so 4-way harmony picks "-du" + "-m" = okudum.',
        grammarRuleTag: '4-Way Past Harmony'
      },
      {
        id: 'a2-u1-e3',
        type: 'reading-passage',
        skill: 'Okuma',
        prompt: 'Read the Cappadocia postcard and answer the comprehension question.',
        passageTitle: 'Göreme’den Selamlar',
        passageText:
          'Geçen hafta sonu arkadaşlarımla Kapadokya’ya gittik. Sabah saat beşte sıcak hava balonlarına bindik. Gökyüzünden peribacalarını izlemek inanılmaz bir deneyimdi.',
        passageQuestion: 'Arkadaşlar balonlara ne zaman bindi?',
        options: [
          { id: 'c1', label: 'Öğleden sonra saat ikide' },
          { id: 'c2', label: 'Sabah saat beşte' },
          { id: 'c3', label: 'Gece yarısı' },
          { id: 'c4', label: 'Pazartesi akşamı' }
        ],
        correctOptionId: 'c2',
        explanation: '"Sabah saat beşte sıcak hava balonlarına bindik" means at 5:00 AM.',
        grammarRuleTag: 'A2 Narrative Comprehension'
      },
      {
        id: 'a2-u1-e4',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Translate into Turkish: "We stayed at a small hotel yesterday."',
        sourceSentence: 'We stayed at a small hotel yesterday.',
        targetSentence: 'Dün küçük bir otelde kaldık',
        tiles: ['Dün', 'küçük', 'bir', 'otelde', 'kaldık', 'kalıyoruz', 'oteli'],
        correctOrder: ['Dün', 'küçük', 'bir', 'otelde', 'kaldık'],
        explanation: 'Adjective precedes "bir" + noun: "küçük bir otelde" (at a small hotel), and "-dık" marks "we".',
        grammarRuleTag: 'Word Order & Past Plural'
      }
    ]
  },
  {
    id: 'a2-u2',
    level: 'A2',
    unitNumber: 6,
    title: 'Future Plans & Comparisons',
    turkishTitle: 'Gelecek Zaman ve Karşılaştırma',
    subtitle: 'Talk about upcoming plans with -ecek/-acak and compare places with -den daha.',
    landmark: 'Ankara Boulevard',
    skills: ['Dil Bilgisi', 'Kelime', 'Yazma'],
    xpReward: 55,
    estimatedMinutes: 5,
    culturalTip:
      'In spoken Istanbul Turkish, "geleceğim" is often pronounced smoothly as "gelicem", though TÖMER writing requires the full spelling.',
    grammarSpotlight: {
      title: 'Future Suffix Consonant Mutation',
      formula: 'yap- + -acak + -ım → yapacağım (k → ğ)',
      example: 'git- + -ecek + -im → gideceğim'
    },
    exercises: [
      {
        id: 'a2-u2-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Which spelling is grammatically correct for "I will write a letter"?',
        turkishSentence: 'Yarın arkadaşıma uzun bir mektup ___.',
        englishGloss: 'Tomorrow I will write a long letter to my friend.',
        turkishAudioText: 'Yarın arkadaşıma uzun bir mektup yazacağım.',
        options: [
          { id: 'f1', label: 'yazacağım' },
          { id: 'f2', label: 'yazacakım' },
          { id: 'f3', label: 'yazaçağım' },
          { id: 'f4', label: 'yazıyorum' }
        ],
        correctOptionId: 'f1',
        explanation:
          '"-acak" ends in "k", which softens to "ğ" (yumuşak g) before the personal vowel "-ım": yazacağım.',
        grammarRuleTag: 'Future Mutation (k → ğ)'
      },
      {
        id: 'a2-u2-e2',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Compare cities: build "than Ankara" (used in "Istanbul is larger than Ankara").',
        stem: 'Ankara',
        stemMeaning: 'Ankara',
        targetMeaning: 'than Ankara (ablative)',
        harmonyType: 'back',
        targetResult: 'Ankaradan',
        slots: [
          { slotLabel: 'Ablative (-dan/-den)', options: ['-dan', '-den', '-tan'], correctOption: '-dan' }
        ],
        explanation:
          'Turkish comparisons use the ablative case (-dan/-den): "İstanbul, Ankara’dan daha büyük."',
        grammarRuleTag: 'Comparative Ablative'
      },
      {
        id: 'a2-u2-e3',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the appointment statement and choose what happens next week.',
        spokenText: 'Gelecek hafta pazartesi günü TÖMER sınavına gireceğim.',
        ipaGuide: '/ɟe.le.ˈdʒec haf.ˈta/',
        englishTranslation: 'Next week on Monday I will take the TÖMER exam.',
        options: [
          { id: 't1', label: 'The speaker will take the TÖMER exam next Monday.' },
          { id: 't2', label: 'The speaker already passed the exam last Friday.' },
          { id: 't3', label: 'The TÖMER office will move to a new building.' },
          { id: 't4', label: 'Classes are canceled for two weeks.' }
        ],
        correctOptionId: 't1',
        explanation: '"sınava girmek" is the idiomatic Turkish expression for "to take an exam".',
        grammarRuleTag: 'Exam Idioms (Sınava Girmek)'
      },
      {
        id: 'a2-u2-e4',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Construct: "Antalya is warmer than Erzurum."',
        sourceSentence: 'Antalya is warmer than Erzurum.',
        targetSentence: 'Antalya Erzurumdan daha sıcak',
        tiles: ['Antalya', 'Erzurumdan', 'daha', 'sıcak', 'en', 'sıcakta'],
        correctOrder: ['Antalya', 'Erzurumdan', 'daha', 'sıcak'],
        explanation: 'Order: [Subject] + [Standard + -dan] + daha + [Adjective].',
        grammarRuleTag: 'Comparative Syntax'
      }
    ]
  },
  {
    id: 'a2-u3',
    level: 'A2',
    unitNumber: 7,
    title: 'Shopping, Time & Daily Plans',
    turkishTitle: 'Saatler, Alışveriş ve Günlük Plan',
    subtitle: 'Ask prices, tell time accurately, and express needs with -malı/-meli.',
    landmark: 'Beşiktaş Market',
    skills: ['Dinleme', 'Dil Bilgisi', 'Kelime'],
    xpReward: 60,
    estimatedMinutes: 5,
    culturalTip:
      'At neighborhood weekly bazaars (semt pazarı), vendors call out prices rhythmically and weigh fresh produce in kilos.',
    grammarSpotlight: {
      title: 'Obligation Suffix (-malı / -meli)',
      formula: 'git- + -meli + -yim = gitmeliyim (I must go)',
      example: 'Saat dokuz buçukta evde olmalıyım.'
    },
    exercises: [
      {
        id: 'a2-u3-e1',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the market question and select its meaning.',
        spokenText: 'Affedersiniz, bu taze elmaların kilosu kaç lira?',
        ipaGuide: '/af.fe.deɾ.si.niz bu taː.ze/',
        englishTranslation: 'Excuse me, how much is one kilo of these fresh apples?',
        options: [
          { id: 'mk1', label: 'Excuse me, how much is one kilo of these fresh apples?' },
          { id: 'mk2', label: 'Excuse me, where is the nearest grocery store?' },
          { id: 'mk3', label: 'Do you accept credit cards at this market?' },
          { id: 'mk4', label: 'When does the evening bazaar close?' }
        ],
        correctOptionId: 'mk1',
        explanation: '"kilosu kaç lira?" literally asks "its kilo is how many lira?".',
        grammarRuleTag: 'Shopping Essentials'
      },
      {
        id: 'a2-u3-e2',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Build "I must sleep" (obligation) from the verb "uyu-".',
        stem: 'uyu',
        stemMeaning: 'sleep',
        targetMeaning: 'I must sleep',
        harmonyType: 'back',
        targetResult: 'uyumalıyım',
        slots: [
          { slotLabel: 'Must (-malı/-meli)', options: ['-malı', '-meli'], correctOption: '-malı' },
          { slotLabel: 'I (-(y)ım)', options: ['-yım', '-yim', '-yum'], correctOption: '-yım' }
        ],
        explanation:
          '"uyu" ends in back vowel "u", selecting "-malı" (2-way harmony); "-malı" ends in "ı", so 1sg adds buffer "y" + "ım" → uyumalıyım.',
        grammarRuleTag: 'Obligation Mood (-malı/-meli)'
      },
      {
        id: 'a2-u3-e3',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Arrange: "The train leaves at half past eight."',
        sourceSentence: 'The train leaves at half past eight.',
        targetSentence: 'Tren saat sekiz buçukta kalkıyor',
        tiles: ['Tren', 'saat', 'sekiz', 'buçukta', 'kalkıyor', 'çeyrek', 'geldi'],
        correctOrder: ['Tren', 'saat', 'sekiz', 'buçukta', 'kalkıyor'],
        explanation: '"buçuk" means half past, and locative "-ta" attaches after voiceless "k": buçukta.',
        grammarRuleTag: 'Telling Time'
      }
    ]
  },

  // ===================== CHAPTER 3: B1 ORTA =====================
  {
    id: 'b1-u1',
    level: 'B1',
    unitNumber: 8,
    title: 'Relative Clauses (-en & -dik)',
    turkishTitle: 'Sıfat-Fiiller (Ortaçlar)',
    subtitle: 'Connect clauses naturally with subject (-en) and object (-dik) participles.',
    landmark: 'Süleymaniye Courtyard',
    skills: ['Dil Bilgisi', 'Okuma', 'Yazma'],
    xpReward: 65,
    estimatedMinutes: 6,
    culturalTip:
      'Turkish puts relative descriptions BEFORE the noun, unlike English: "the book I read" becomes "okuduğum kitap".',
    grammarSpotlight: {
      title: 'Subject (-en) vs. Object (-dik) Participles',
      formula: 'koşan çocuk (the running child)   |   aldığım bilet (the ticket I bought)',
      example: 'Türkçe öğrenen öğrenciler başarılı oluyor.'
    },
    exercises: [
      {
        id: 'b1-u1-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Select the correct participle for "the person waiting at the door":',
        turkishSentence: 'Kapıda ___ adam kuryeymiş.',
        englishGloss: 'The man waiting at the door turned out to be the courier.',
        turkishAudioText: 'Kapıda bekleyen adam kuryeymiş.',
        options: [
          { id: 'r1', label: 'bekleyen' },
          { id: 'r2', label: 'beklediği' },
          { id: 'r3', label: 'bekledi' },
          { id: 'r4', label: 'beklerse' }
        ],
        correctOptionId: 'r1',
        explanation:
          'When the modified noun ("adam") performs the action, use the subject participle "-(y)en/-(y)an": bekleyen.',
        grammarRuleTag: 'Subject Participle (-(y)en)'
      },
      {
        id: 'b1-u1-e2',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Assemble: "The movie we watched last night was wonderful."',
        sourceSentence: 'The movie we watched last night was wonderful.',
        targetSentence: 'Dün gece izlediğimiz film harikaydı',
        tiles: ['Dün', 'gece', 'izlediğimiz', 'film', 'harikaydı', 'izleyen', 'filmi'],
        correctOrder: ['Dün', 'gece', 'izlediğimiz', 'film', 'harikaydı'],
        explanation:
          'Since "we" watched the movie, use the object participle + 1pl possessive: izle + diğ + imiz = izlediğimiz.',
        grammarRuleTag: 'Object Participle (-diğimiz)'
      },
      {
        id: 'b1-u1-e3',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen carefully and choose the matching Turkish meaning.',
        spokenText: 'Geçen yaz tanıştığımız rehber bize çok güzel yerler gösterdi.',
        ipaGuide: '/ɟe.ˈtʃen jaz ta.nɯʃ.tɯ.ɯ.ˈmɯz/',
        englishTranslation: 'The guide we met last summer showed us very beautiful places.',
        options: [
          { id: 'rel1', label: 'The guide we met last summer showed us very beautiful places.' },
          { id: 'rel2', label: 'The tourist who lost his passport went to the embassy.' },
          { id: 'rel3', label: 'The museum we visited yesterday was closed for renovation.' },
          { id: 'rel4', label: 'The train departing from Izmir arrived early.' }
        ],
        correctOptionId: 'rel1',
        explanation: '"tanıştığımız rehber" = the guide whom we met.',
        grammarRuleTag: 'B1 Listening Participles'
      }
    ]
  },
  {
    id: 'b1-u2',
    level: 'B1',
    unitNumber: 9,
    title: 'Conditionals & Wishes (-se / -sa)',
    turkishTitle: 'Dilek-Şart Kipi',
    subtitle: 'Express real conditions, hypothetical scenarios, and workplace contingencies.',
    landmark: 'Karaköy Pier',
    skills: ['Dil Bilgisi', 'Okuma', 'Yazma'],
    xpReward: 65,
    estimatedMinutes: 6,
    culturalTip:
      'Turkish uses "Keşke..." (If only...) paired with "-seydim" to express heartfelt wishes or regrets.',
    grammarSpotlight: {
      title: 'Conditional Mood (-se / -sa)',
      formula: 'gelirsen (if you come)   |   çalışsaydık (if we had studied)',
      example: 'Zamanım olsa İstanbul’u gezerdim.'
    },
    exercises: [
      {
        id: 'b1-u2-cond1',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Build "if we study" using the conditional mood (-se/-sa).',
        stem: 'çalış',
        stemMeaning: 'study / work',
        targetMeaning: 'if we study',
        harmonyType: 'back',
        targetResult: 'çalışsak',
        slots: [
          { slotLabel: 'Conditional', options: ['-sa', '-se'], correctOption: '-sa' },
          { slotLabel: 'We (-k)', options: ['-m', '-n', '-k'], correctOption: '-k' }
        ],
        explanation:
          'Conditional mood uses "-sa/-se" followed by past-type person endings: -m, -n, -, -k, -nız, -lar → çalışsak.',
        grammarRuleTag: 'Conditional Mood (-sa/-se)'
      },
      {
        id: 'b1-u2-cond2',
        type: 'reading-passage',
        skill: 'Okuma',
        prompt: 'Analyze this B1 workplace email and identify the main condition.',
        passageTitle: 'Proje Takvimi Hakkında',
        passageText:
          'Sayın ekip üyeleri, müşteriyle yaptığımız son görüşmede teslim tarihinin öne çekildiği bildirildi. Raporları cuma gününe kadar tamamlarsak hafta sonu ek mesai yapmamıza gerek kalmayacak.',
        passageQuestion: 'Hafta sonu ek mesai yapmamak için ne yapılması gerekiyor?',
        options: [
          { id: 'w1', label: 'Müşteri görüşmesinin iptal edilmesi' },
          { id: 'w2', label: 'Raporların cuma gününe kadar tamamlanması' },
          { id: 'w3', label: 'Projenin gelecek aya ertelenmesi' },
          { id: 'w4', label: 'Yeni ekip üyelerinin işe alınması' }
        ],
        correctOptionId: 'w2',
        explanation: '"Raporları cuma gününe kadar tamamlarsak" = If we complete the reports by Friday.',
        grammarRuleTag: 'B1 Conditional Clause Reading'
      },
      {
        id: 'b1-u2-cond3',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Build: "If the weather is nice tomorrow, let us go for a walk."',
        sourceSentence: 'If the weather is nice tomorrow, let us go for a walk.',
        targetSentence: 'Yarın hava güzel olursa yürüyüşe çıkalım',
        tiles: ['Yarın', 'hava', 'güzel', 'olursa', 'yürüyüşe', 'çıkalım', 'oldu'],
        correctOrder: ['Yarın', 'hava', 'güzel', 'olursa', 'yürüyüşe', 'çıkalım'],
        explanation: 'Real future condition uses aorist + "-sa": "olursa", paired with optative "çıkalım".',
        grammarRuleTag: 'Real Conditional + Optative'
      }
    ]
  },
  {
    id: 'b1-u3',
    level: 'B1',
    unitNumber: 10,
    title: 'Passive Voice & Ability',
    turkishTitle: 'Edilgen Çatı ve Yeterlilik',
    subtitle: 'Master passive constructions (-il/-in) and modal ability (-ebil/-abil).',
    landmark: 'Grand Post Office',
    skills: ['Dil Bilgisi', 'Dinleme', 'Kelime'],
    xpReward: 70,
    estimatedMinutes: 6,
    culturalTip:
      'Polite requests in Turkish almost always use the ability suffix in question form: "Bakar mısınız?" or "Yardım edebilir misiniz?"',
    grammarSpotlight: {
      title: 'Modal Ability (-ebil / -abil) & Impossibility (-eme / -ama)',
      formula: 'yapabilirim (I can do)   vs.   yapamam (I cannot do)',
      example: 'Kapı açıldı (Passive)   ·   Burada fotoğraf çekilebilir mi?'
    },
    exercises: [
      {
        id: 'b1-u2-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'How do you say "I searched, but I could not find the document"?',
        turkishSentence: 'Aradım ama belgeyi ___.',
        englishGloss: 'I searched, but I could not find the document.',
        turkishAudioText: 'Aradım ama belgeyi bulamadım.',
        options: [
          { id: 'a1', label: 'bulamadım' },
          { id: 'a2', label: 'bulmadım' },
          { id: 'a3', label: 'bulabildim' },
          { id: 'a4', label: 'bulunamadım' }
        ],
        correctOptionId: 'a1',
        explanation:
          'Negative ability ("could not") inserts "-ama/-eme" between stem and tense: bul + ama + dı + m = bulamadım.',
        grammarRuleTag: 'Impossibility Suffix (-ama/-eme)'
      },
      {
        id: 'b1-u2-e2',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the museum announcement and identify the rule.',
        spokenText: 'Bu salonda flaşsız fotoğraf çekilebilir, ancak eserlere dokunulmaz.',
        ipaGuide: '/bu sa.ɫon.ˈda fɫaʃ.ˈsɯz/',
        englishTranslation: 'Photos without flash may be taken in this hall, however artworks may not be touched.',
        options: [
          { id: 'm1', label: 'Flashless photos are allowed, but touching artworks is forbidden.' },
          { id: 'm2', label: 'All cameras must be left at the entrance locker.' },
          { id: 'm3', label: 'The exhibition closes early on Wednesdays.' },
          { id: 'm4', label: 'Guided tours start every half hour.' }
        ],
        correctOptionId: 'm1',
        explanation: 'Passive ability "çekilebilir" (can be taken) + passive negative aorist "dokunulmaz" (is not touched).',
        grammarRuleTag: 'Passive Institutional Rules'
      },
      {
        id: 'b1-u2-e3',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Form the polite request stem "can do / could you" from "yardım ed-".',
        stem: 'ed',
        stemMeaning: 'do (softened et-)',
        targetMeaning: 'can (help)',
        harmonyType: 'front',
        targetResult: 'edebilir',
        slots: [
          { slotLabel: 'Ability', options: ['-ebil', '-abil'], correctOption: '-ebil' },
          { slotLabel: 'Aorist', options: ['-ir', '-ır', '-er'], correctOption: '-ir' }
        ],
        explanation:
          '"et-" softens to "ed-" before "-ebil", and "-ebil" always takes the aorist "-ir": Yardım edebilir misiniz?',
        grammarRuleTag: 'Polite Ability Requests'
      }
    ]
  },

  // ===================== CHAPTER 4: B2 YÜKSEK =====================
  {
    id: 'b2-u1',
    level: 'B2',
    unitNumber: 11,
    title: 'Causatives & Discourse Markers',
    turkishTitle: 'Ettirgen Çatı ve Bağlaçlar',
    subtitle: 'Distinguish transitive/causative stems (-dir/-t) and high-register connectors.',
    landmark: 'Boğaziçi University',
    skills: ['Dil Bilgisi', 'Okuma', 'Kelime'],
    xpReward: 75,
    estimatedMinutes: 7,
    culturalTip:
      'In Turkish, you don’t say "I cut my hair" unless you literally held the scissors—you use the causative: "Saçımı kestirdim" (I had my hair cut).',
    grammarSpotlight: {
      title: 'Causative Voice (-dir / -t / -ir)',
      formula: 'bilmek (know) → bildirmek (notify)   |   kesmek → kestirmek',
      example: 'Öte yandan...   ·   Bununla birlikte...   ·   Ne var ki...'
    },
    exercises: [
      {
        id: 'b2-u1-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Choose the sentence that means "I had my laptop repaired yesterday":',
        turkishSentence: 'Bozulan bilgisayarımı dün teknik servise ___.',
        englishGloss: 'I had my broken computer repaired at the service center yesterday.',
        turkishAudioText: 'Bozulan bilgisayarımı dün teknik servise tamir ettirdim.',
        options: [
          { id: 'k1', label: 'tamir ettim' },
          { id: 'k2', label: 'tamir ettirdim' },
          { id: 'k3', label: 'tamir edildi' },
          { id: 'k4', label: 'tamirleştim' }
        ],
        correctOptionId: 'k2',
        explanation: '"et-" + causative "-tir" → "ettirdim" expresses having someone else perform the repair.',
        grammarRuleTag: 'Causative (-tir)'
      },
      {
        id: 'b2-u1-e2',
        type: 'reading-passage',
        skill: 'Okuma',
        prompt: 'Read the academic excerpt and determine the function of "Ne var ki".',
        passageTitle: 'Kentsel Dönüşüm ve Bellek',
        passageText:
          'Modern kent planlaması ulaşımı hızlandırmayı ve altyapıyı güçlendirmeyi amaçlar. Ne var ki, bu süreçte tarihsel dokunun korunması çoğu zaman ikinci plana itilmektedir.',
        passageQuestion: '"Ne var ki" bağlacı cümleye nasıl bir anlam katmaktadır?',
        options: [
          { id: 'b1', label: 'Neden-sonuç ilişkisi' },
          { id: 'b2', label: 'Karşıtlık ve eleştirel geçiş' },
          { id: 'b3', label: 'Zaman sıralaması' },
          { id: 'b4', label: 'Örneklendirme' }
        ],
        correctOptionId: 'b2',
        explanation: '"Ne var ki" (However / Yet) introduces a critical contrast to the previous statement.',
        grammarRuleTag: 'B2 Contrast Connectors'
      },
      {
        id: 'b2-u1-e3',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Build the B2 formal sentence: "As we read more, our vocabulary expands."',
        sourceSentence: 'As we read more, our vocabulary expands.',
        targetSentence: 'Okudukça kelime dağarcığımız genişler',
        tiles: ['Okudukça', 'kelime', 'dağarcığımız', 'genişler', 'okurken', 'daralır'],
        correctOrder: ['Okudukça', 'kelime', 'dağarcığımız', 'genişler'],
        explanation: '"-dukça" expresses "the more X happens, the more Y happens".',
        grammarRuleTag: 'Proportional Converb (-dikçe)'
      }
    ]
  },
  {
    id: 'b2-u2',
    level: 'B2',
    unitNumber: 12,
    title: 'Advanced Adverbial Clauses',
    turkishTitle: 'Zarf-Fiiller (-erek, -ince, -dikçe)',
    subtitle: 'Chain complex actions fluently without repetitive conjunctions.',
    landmark: 'Taksim Cultural Center',
    skills: ['Dil Bilgisi', 'Dinleme', 'Yazma'],
    xpReward: 75,
    estimatedMinutes: 7,
    culturalTip:
      'In TÖMER B2 writing, combining two sentences with "-erek" or "-ip" scores significantly higher than using "ve" repeatedly.',
    grammarSpotlight: {
      title: 'Manner (-erek) & Temporal Sequence (-ince)',
      formula: 'gülümseyerek (by smiling)   |   haber alınca (upon hearing the news)',
      example: 'Verileri dikkatle inceleyerek raporu hazırladık.'
    },
    exercises: [
      {
        id: 'b2-u2-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Which converb means "without making any mistake" (by not making)?',
        turkishSentence: 'Soruları hiç acele ___ dikkatlice çözdü.',
        englishGloss: 'He/she solved the questions carefully without rushing at all.',
        turkishAudioText: 'Soruları hiç acele etmeden dikkatlice çözdü.',
        options: [
          { id: 'zf1', label: 'etmeden' },
          { id: 'zf2', label: 'ederek' },
          { id: 'zf3', label: 'edince' },
          { id: 'zf4', label: 'ettikçe' }
        ],
        correctOptionId: 'zf1',
        explanation: '"-meden / -madan" means "without doing X": acele etmeden (without rushing).',
        grammarRuleTag: 'Negative Manner Converb (-meden)'
      },
      {
        id: 'b2-u2-e2',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the B2 commentary and choose the accurate interpretation.',
        spokenText: 'Güneş doğar doğmaz yola çıkarak öğleden önce şehre ulaştık.',
        ipaGuide: '/ɟy.ˈneʃ do.ˈaɾ doː.ˈmaz/',
        englishTranslation: 'Setting out as soon as the sun rose, we reached the city before noon.',
        options: [
          { id: 'conv1', label: 'They departed at sunrise and arrived before noon.' },
          { id: 'conv2', label: 'They waited until sunset to leave the city.' },
          { id: 'conv3', label: 'Heavy fog delayed their arrival until midnight.' },
          { id: 'conv4', label: 'They canceled the road trip due to traffic.' }
        ],
        correctOptionId: 'conv1',
        explanation: '"doğar doğmaz" = as soon as it rose; "çıkarak" = by setting out.',
        grammarRuleTag: 'Immediate Sequence (-r -maz)'
      },
      {
        id: 'b2-u2-e3',
        type: 'suffix-builder',
        skill: 'Dil Bilgisi',
        prompt: 'Form "upon arriving" from the verb stem "var-" (to arrive).',
        stem: 'var',
        stemMeaning: 'arrive',
        targetMeaning: 'upon arriving',
        harmonyType: 'back',
        targetResult: 'varınca',
        slots: [
          { slotLabel: 'When / Upon', options: ['-ınca', '-ince', '-unca'], correctOption: '-ınca' }
        ],
        explanation: '"var" has back unrounded vowel "a", so 4-way harmony picks "-ınca" → varınca.',
        grammarRuleTag: 'Temporal Converb (-ınca)'
      }
    ]
  },
  {
    id: 'b2-u3',
    level: 'B2',
    unitNumber: 13,
    title: 'News & Editorial Reading',
    turkishTitle: 'Haber ve Tartışma Metinleri',
    subtitle: 'Analyze Turkish newspaper editorials, indirect speech, and formal arguments.',
    landmark: 'Ankara National Library',
    skills: ['Okuma', 'Kelime', 'Dil Bilgisi'],
    xpReward: 80,
    estimatedMinutes: 7,
    culturalTip:
      'Turkish headlines often omit the final "-dir" or use the historical present/evidential "-miş" to sound concise and objective.',
    grammarSpotlight: {
      title: 'Reported Commands & Indirect Discourse',
      formula: 'gitmemi söyledi (told me to go)   |   geldiğini belirtti (stated that he came)',
      example: 'Uzmanlar, enerji tasarrufunun önemine dikkat çekti.'
    },
    exercises: [
      {
        id: 'b2-u3-e1',
        type: 'reading-passage',
        skill: 'Okuma',
        prompt: 'Read the editorial paragraph and answer the inference question.',
        passageTitle: 'Dijital Çağda Okuma Alışkanlığı',
        passageText:
          'Ekran süresinin artmasıyla birlikte uzun metinlere odaklanma süresi kısalmaktadır. Öte yandan, sesli kitaplar ve dijital dergiler farklı yaş gruplarını yeniden okumayla buluşturmaktadır.',
        passageQuestion: 'Metne göre dijital araçların olumlu yönü nedir?',
        options: [
          { id: 'ed1', label: 'Basılı gazetelerin tamamen ücretsiz olması' },
          { id: 'ed2', label: 'Sesli kitapların farklı yaş gruplarını okumayla buluşturması' },
          { id: 'ed3', label: 'Ekran süresinin odaklanmayı otomatik artırması' },
          { id: 'ed4', label: 'Kütüphanelerin kapatılması' }
        ],
        correctOptionId: 'ed2',
        explanation: '"Öte yandan" introduces the positive counterpoint: audiobooks and digital magazines reconnect readers.',
        grammarRuleTag: 'B2 Editorial Comprehension'
      },
      {
        id: 'b2-u3-e2',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Arrange: "The manager asked us to send the report early."',
        sourceSentence: 'The manager asked us to send the report early.',
        targetSentence: 'Müdür raporu erken göndermemizi istedi',
        tiles: ['Müdür', 'raporu', 'erken', 'göndermemizi', 'istedi', 'gönderdiğimizi', 'raporda'],
        correctOrder: ['Müdür', 'raporu', 'erken', 'göndermemizi', 'istedi'],
        explanation: 'Requests/wishes use "-me + possessive + accusative": gönder + me + miz + i = göndermemizi.',
        grammarRuleTag: 'Indirect Request (-memizi istedi)'
      }
    ]
  },

  // ===================== CHAPTER 5: C1 İLERİ =====================
  {
    id: 'c1-u1',
    level: 'C1',
    unitNumber: 14,
    title: 'Academic Turkish & Nominalization',
    turkishTitle: 'Akademik Türkçe ve İsim-Fiiller',
    subtitle: 'Master C1-level academic prose, gerundive chaining, and nuanced inference.',
    landmark: 'Topkapı Archive',
    skills: ['Okuma', 'Dil Bilgisi', 'Dinleme'],
    xpReward: 90,
    estimatedMinutes: 8,
    culturalTip:
      'C1 TÖMER certification grants direct exemption from Turkish preparatory year at Turkish universities.',
    grammarSpotlight: {
      title: 'Factual (-diği) vs. Potential (-mesi) Nominalization',
      formula: 'Geldiğini biliyorum (fact)   vs.   Gelmesini bekliyorum (wish/expectation)',
      example: 'Söz konusu bulguların tutarlı olduğu kanaatine varılmıştır.'
    },
    exercises: [
      {
        id: 'c1-u1-e1',
        type: 'multiple-choice',
        skill: 'Dil Bilgisi',
        prompt: 'Select the accurate nominalization for an observed fact in academic writing:',
        turkishSentence: 'Komisyon, önerilen modelin maliyetleri önemli ölçüde ___ sonucuna vardı.',
        englishGloss: 'The commission concluded that the proposed model significantly reduces costs.',
        turkishAudioText: 'Komisyon, önerilen modelin maliyetleri önemli ölçüde azalttığı sonucuna vardı.',
        options: [
          { id: 'c1', label: 'azalttığı' },
          { id: 'c2', label: 'azaltması' },
          { id: 'c3', label: 'azaltıp' },
          { id: 'c4', label: 'azaltacak' }
        ],
        correctOptionId: 'c1',
        explanation: 'A factual conclusion ("sonucuna varmak") takes the "-dığı/-tığı" factual nominalization.',
        grammarRuleTag: 'Academic Factual Nominalization'
      },
      {
        id: 'c1-u1-e2',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the academic lecture sentence and identify its core claim.',
        spokenText: 'Disiplinlerarası çalışmalar, karmaşık toplumsal sorunların tek bir perspektifle çözülemeyeceğini göstermektedir.',
        ipaGuide: '/di.sip.lin.le.ɾa.ɾa.ˈsɯ tʃa.ɫɯʃ.ma.ˈɫaɾ/',
        englishTranslation: 'Interdisciplinary studies show that complex social problems cannot be solved from a single perspective.',
        options: [
          { id: 'ac1', label: 'Complex social issues require more than a single perspective.' },
          { id: 'ac2', label: 'Academic departments should eliminate interdisciplinary seminars.' },
          { id: 'ac3', label: 'Social problems are easier to solve without empirical research.' },
          { id: 'ac4', label: 'Single-discipline theses are faster to publish.' }
        ],
        correctOptionId: 'ac1',
        explanation: '"tek bir perspektifle çözülemeyeceğini" combines passive + impossibility + future/factual "-eceği" in accusative.',
        grammarRuleTag: 'C1 Complex Clause Comprehension'
      },
      {
        id: 'c1-u1-e3',
        type: 'reading-passage',
        skill: 'Okuma',
        prompt: 'Read the C1 literary/academic commentary and identify the author’s stance.',
        passageTitle: 'Çeviri ve Kültürel Aktarım',
        passageText:
          'Bir metni başka bir dile aktarmak, yalnızca sözcüklerin karşılıklarını bulmaktan ibaret değildir; aksine, kaynak kültürün tarihsel çağrışımlarını hedef dilin duygu dünyasında yeniden kurmayı gerektirir.',
        passageQuestion: 'Yazara göre çeviri süreci neyi gerektirir?',
        options: [
          { id: 'tr1', label: 'Kelime kelime birebir sözlük aktarımı yapmayı' },
          { id: 'tr2', label: 'Kaynak kültürün çağrışımlarını hedef dilde yeniden inşa etmeyi' },
          { id: 'tr3', label: 'Yalnızca teknik terimleri değiştirmeyi' },
          { id: 'tr4', label: 'Tarihsel bağlamı tamamen göz ardı etmeyi' }
        ],
        correctOptionId: 'tr2',
        explanation: '"yeniden kurmayı gerektirir" = requires reconstructing/rebuilding in the target language’s emotional world.',
        grammarRuleTag: 'C1 Inference & Main Idea'
      }
    ]
  },
  {
    id: 'c1-u2',
    level: 'C1',
    unitNumber: 15,
    title: 'High-Register Idioms & C1 Synthesis',
    turkishTitle: 'Üst Düzey Deyimler ve C1 Sentez',
    subtitle: 'Master formal discourse connectors (nitekim, oysa) and authentic Anatolian idioms.',
    landmark: 'Istanbul University Gate',
    skills: ['Kelime', 'Dil Bilgisi', 'Yazma'],
    xpReward: 100,
    estimatedMinutes: 8,
    culturalTip:
      'In C1 oral defense, weaving even one natural Turkish idiom like "göz ardı etmemek" (not overlooking) elevates fluency dramatically.',
    grammarSpotlight: {
      title: 'C1 High-Register Connectors',
      formula: 'Nitekim (Indeed)   ·   Oysa (Whereas)   ·   -meksizin (Without doing)',
      example: 'Bu etken göz ardı edilmeksizin değerlendirilmelidir.'
    },
    exercises: [
      {
        id: 'c1-u2-e1',
        type: 'multiple-choice',
        skill: 'Kelime',
        prompt: 'Which idiom fits "to overlook / ignore an important factor"?',
        turkishSentence: 'Bu araştırmada bölgesel farklılıklar kesinlikle ___ edilmemelidir.',
        englishGloss: 'Regional differences must certainly not be overlooked in this study.',
        turkishAudioText: 'Bu araştırmada bölgesel farklılıklar kesinlikle göz ardı edilmemelidir.',
        options: [
          { id: 'id1', label: 'göz ardı' },
          { id: 'id2', label: 'kulak misafiri' },
          { id: 'id3', label: 'el ele' },
          { id: 'id4', label: 'baş başa' }
        ],
        correctOptionId: 'id1',
        explanation: '"göz ardı etmek" (literally: to put behind the eye) means to overlook or disregard.',
        grammarRuleTag: 'C1 Academic Idioms'
      },
      {
        id: 'c1-u2-e2',
        type: 'word-bank',
        skill: 'Yazma',
        prompt: 'Assemble the C1 thesis sentence: "Indeed, the findings confirm our initial hypothesis."',
        sourceSentence: 'Indeed, the findings confirm our initial hypothesis.',
        targetSentence: 'Nitekim bulgular ilk varsayımımızı doğrulamaktadır',
        tiles: ['Nitekim', 'bulgular', 'ilk', 'varsayımımızı', 'doğrulamaktadır', 'oysa', 'çürütür'],
        correctOrder: ['Nitekim', 'bulgular', 'ilk', 'varsayımımızı', 'doğrulamaktadır'],
        explanation: '"Nitekim" introduces corroborating evidence; "-maktadır" gives formal academic assertiveness.',
        grammarRuleTag: 'C1 Formal Assertive (-mektedir)'
      },
      {
        id: 'c1-u2-e3',
        type: 'listening',
        skill: 'Dinleme',
        prompt: 'Listen to the C1 summary statement and identify its exact meaning.',
        spokenText: 'Kültürel miras, gelecek kuşaklara aktarıldığı ölçüde canlılığını korur.',
        ipaGuide: '/cyl.ty.ˈɾel miː.ˈɾas/',
        englishTranslation: 'Cultural heritage preserves its vitality to the extent that it is passed on to future generations.',
        options: [
          { id: 'c1l1', label: 'Cultural heritage stays alive to the extent it is passed to future generations.' },
          { id: 'c1l2', label: 'Modern architecture replaces all historical heritage automatically.' },
          { id: 'c1l3', label: 'Future generations rarely visit open-air museums.' },
          { id: 'c1l4', label: 'Heritage preservation depends solely on private donations.' }
        ],
        correctOptionId: 'c1l1',
        explanation: '"-dığı ölçüde" means "to the extent that...".',
        grammarRuleTag: 'C1 Proportional Clause (-dığı ölçüde)'
      }
    ]
  }
];
