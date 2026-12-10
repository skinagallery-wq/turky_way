import { TomerMockExam } from '../types/tomer';

export const TOMER_MOCK_EXAMS: TomerMockExam[] = [
  {
    id: 'exam-a1',
    level: 'A1',
    title: 'A1 Başlangıç TÖMER Mock Exam',
    turkishTitle: 'A1 Başlangıç Yeterlilik Denemesi',
    durationMinutes: 12,
    passingScore: 60,
    description:
      'Tests foundational survival Turkish: vowel harmony, basic locative/dative cases, present continuous (-iyor), and daily reading.',
    questions: [
      {
        id: 'a1-q1',
        section: 'Dil Bilgisi',
        prompt: 'Ben her sabah saat sekizde okul___ gidiyorum.',
        options: ['-a', '-e', '-da', '-den'],
        correctIndex: 0,
        explanation:
          '"gitmek" (to go) takes the dative case (-e/-a). "okul" ends in back vowel "u", so the correct dative suffix is "-a" → okula.'
      },
      {
        id: 'a1-q2',
        section: 'Dil Bilgisi',
        prompt: 'Masanın üstünde iki ___ var.',
        options: ['kitaplar', 'kitap', 'kitabı', 'kitapta'],
        correctIndex: 1,
        explanation:
          'In Turkish, nouns following cardinal numbers (iki, üç, beş) remain singular: "iki kitap", never "iki kitaplar".'
      },
      {
        id: 'a1-q3',
        section: 'Kelime',
        prompt: 'Which Turkish phrase politely asks "How much does this cost?" in a market?',
        options: ['Bu ne zaman?', 'Bu kaç lira?', 'Bu nerede?', 'Bu kim?'],
        correctIndex: 1,
        explanation: '"Kaç lira?" asks the price in Turkish lira.'
      },
      {
        id: 'a1-q4',
        section: 'Okuma',
        passage:
          'Merhaba! Benim adım Emre. Ben yirmi iki yaşındayım ve Ankara’da mühendislik okuyorum. Hafta sonları kütüphanede ders çalışıyorum, akşamları ise arkadaşlarımla çay içiyorum.',
        prompt: 'Emre hafta sonları nerede ders çalışıyor?',
        options: ['Evde', 'Kafede', 'Kütüphanede', 'Okul bahçesinde'],
        correctIndex: 2,
        explanation: 'The passage states: "Hafta sonları kütüphanede ders çalışıyorum."'
      },
      {
        id: 'a1-q5',
        section: 'Dinleme',
        audioText: 'Afedersiniz, Kadıköy vapuru saat kaçta kalkıyor?',
        prompt: 'Listen to the announcement question. What is the speaker asking about?',
        options: [
          'Where to buy a museum ticket',
          'What time the Kadıköy ferry departs',
          'How to reach Taksim Square by metro',
          'When the train arrives in Ankara'
        ],
        correctIndex: 1,
        explanation: '"Kadıköy vapuru saat kaçta kalkıyor?" means "At what time does the Kadıköy ferry depart?"'
      },
      {
        id: 'a1-q6',
        section: 'Dil Bilgisi',
        prompt: 'Siz Türkçe ___ musunuz?',
        options: ['biliyor', 'biliyorum', 'biliyorsun', 'bilir'],
        correctIndex: 0,
        explanation:
          'With formal/plural "Siz", the personal ending attaches to the question particle "mu": "biliyor musunuz?"'
      }
    ]
  },
  {
    id: 'exam-a2',
    level: 'A2',
    title: 'A2 Temel TÖMER Mock Exam',
    turkishTitle: 'A2 Temel Düzey Denemesi',
    durationMinutes: 15,
    passingScore: 60,
    description:
      'Assesses past tense (-di / -miş), future tense (-ecek), comparative structures, and everyday situational comprehension.',
    questions: [
      {
        id: 'a2-q1',
        section: 'Dil Bilgisi',
        prompt: 'Dün akşam çok yorgundum, bu yüzden erken ___.',
        options: ['uyuyorum', 'uyuyacağım', 'uyudum', 'uyuyor'],
        correctIndex: 2,
        explanation: '"Dün akşam" (yesterday evening) requires witnessed past tense "-du" + "-m" → uyudum.'
      },
      {
        id: 'a2-q2',
        section: 'Dil Bilgisi',
        prompt: 'İstanbul, Ankara’___ daha kalabalık bir şehirdir.',
        options: ['-da', '-dan', '-a', '-ı'],
        correctIndex: 1,
        explanation: 'Turkish comparisons use the ablative case (-den/-dan/-ten/-tan) + "daha": "Ankara’dan daha kalabalık".'
      },
      {
        id: 'a2-q3',
        section: 'Kelime',
        prompt: 'Doktora gitmeden önce hastaneden ___ almalısınız.',
        options: ['randevu', 'bilet', 'hediye', 'fatura'],
        correctIndex: 0,
        explanation: '"Randevu almak" means to make/book an appointment.'
      },
      {
        id: 'a2-q4',
        section: 'Okuma',
        passage:
          'Sevgili Zeynep, geçen hafta İzmir’den döndüm. Orada hava çok sıcaktı ama deniz harikaydı. Gelecek ay tekrar gideceğim çünkü anneannemi çok özledim.',
        prompt: 'Yazar gelecek ay neden tekrar İzmir’e gidecek?',
        options: [
          'İş toplantısı için',
          'Anneannesini çok özlediği için',
          'Hava çok soğuk olduğu için',
          'Üniversite sınavı için'
        ],
        correctIndex: 1,
        explanation: 'The letter explains: "çünkü anneannemi çok özledim."'
      },
      {
        id: 'a2-q5',
        section: 'Dinleme',
        audioText: 'Yarın sabah saat dokuzda havaalanında buluşacağız, pasaportunu unutma.',
        prompt: 'Listen carefully. What should the listener remember to bring tomorrow at 09:00?',
        options: ['Train ticket', 'Passport', 'Umbrella', 'Student ID'],
        correctIndex: 1,
        explanation: '"pasaportunu unutma" means "don’t forget your passport".'
      },
      {
        id: 'a2-q6',
        section: 'Dil Bilgisi',
        prompt: 'Çocukken her yaz köyde bisiklet ___ (used to ride).',
        options: ['sürerim', 'sürdüm', 'sürerdim', 'süreceğim'],
        correctIndex: 2,
        explanation: 'Habitual past ("used to") combines the aorist "-er" with past "-di": "sürerdim".'
      }
    ]
  },
  {
    id: 'exam-b1',
    level: 'B1',
    title: 'B1 Orta TÖMER Mock Exam',
    turkishTitle: 'B1 Orta Düzey Yeterlilik Denemesi',
    durationMinutes: 18,
    passingScore: 65,
    description:
      'Focuses on relative participles (-en, -dik), reported speech (-miş), conditional clauses (-se), and B1 workplace/academic reading.',
    questions: [
      {
        id: 'b1-q1',
        section: 'Dil Bilgisi',
        prompt: 'Dün okuduğum ___ çok etkileyiciydi.',
        options: ['kitabı', 'kitap', 'kitaptan', 'kitaba'],
        correctIndex: 1,
        explanation: '"Dün okuduğum" modifies the subject noun "kitap" directly in nominative case.'
      },
      {
        id: 'b1-q2',
        section: 'Dil Bilgisi',
        prompt: 'Zamanım ___ bu sergiden sonra müzeyi de gezerdim.',
        options: ['olsa', 'olursa', 'olsaydı', 'oldu'],
        correctIndex: 2,
        explanation: 'Unreal past conditional ("If I had had time, I would have visited...") uses "-saydı" + aorist past "-erdim".'
      },
      {
        id: 'b1-q3',
        section: 'Kelime',
        prompt: 'Çok yoğun çalışmasına ___ projeyi vaktinde bitiremedi.',
        options: ['göre', 'rağmen', 'dolayı', 'kadar'],
        correctIndex: 1,
        explanation: '"-masına rağmen" expresses concession ("despite working very hard").'
      },
      {
        id: 'b1-q4',
        section: 'Okuma',
        passage:
          'Türkiye’de toplu taşıma ağları son yıllarda hızla genişledi. Özellikle büyükşehirlerde metro ve tramvay hatlarının artması, trafik yoğunluğunu azaltmayı hedefliyor. Ancak uzmanlar, bisiklet yollarının da yaygınlaştırılması gerektiğini vurguluyor.',
        prompt: 'Metne göre uzmanlar neyi vurguluyor?',
        options: [
          'Metro biletlerinin ücretsiz olmasını',
          'Bisiklet yollarının da yaygınlaştırılması gerektiğini',
          'Otobüs seferlerinin azaltılmasını',
          'Trafik kurallarının tamamen kaldırılmasını'
        ],
        correctIndex: 1,
        explanation: 'Last sentence: "uzmanlar, bisiklet yollarının da yaygınlaştırılması gerektiğini vurguluyor."'
      },
      {
        id: 'b1-q5',
        section: 'Dinleme',
        audioText: 'Toplantı ertelendiği için sunumu yarın öğleden sonra yapacağız.',
        prompt: 'Listen to the message. Why will the presentation happen tomorrow afternoon?',
        options: [
          'Because the projector broke',
          'Because the meeting was postponed',
          'Because the manager is traveling',
          'Because the office is closed today'
        ],
        correctIndex: 1,
        explanation: '"Toplantı ertelendiği için" means "Because the meeting was postponed".'
      },
      {
        id: 'b1-q6',
        section: 'Dil Bilgisi',
        prompt: 'Bu bina ünlü bir mimar tarafından 1924 yılında ___.',
        options: ['tasarladı', 'tasarlandı', 'tasarlıyor', 'tasarlayacak'],
        correctIndex: 1,
        explanation: 'Passive voice ("was designed by a famous architect") uses the "-n" passive marker: "tasarlandı".'
      }
    ]
  },
  {
    id: 'exam-b2',
    level: 'B2',
    title: 'B2 Yüksek TÖMER Mock Exam',
    turkishTitle: 'B2 Yüksek Düzey Akademik Deneme',
    durationMinutes: 20,
    passingScore: 70,
    description:
      'Evaluates university-entry Turkish readiness: causative/reciprocal voice, complex adverbial clauses (-dikçe, -meksizin), and formal prose.',
    questions: [
      {
        id: 'b2-q1',
        section: 'Dil Bilgisi',
        prompt: 'Teknoloji geliş___ insan yaşamındaki iletişim biçimleri de köklü biçimde değişmektedir.',
        options: ['-tikçe', '-meden', '-ince', '-erek'],
        correctIndex: 0,
        explanation: '"-dikçe/-tikçe" conveys proportional change ("As technology develops, ..."). Note voiceless t after ş.'
      },
      {
        id: 'b2-q2',
        section: 'Kelime',
        prompt: 'Yeni yönetmelik, veri güvenliği konusunda önemli ___ getiriyor.',
        options: ['yaptırımlar', 'bahaneler', 'tesadüfler', 'gecikmeler'],
        correctIndex: 0,
        explanation: '"yaptırım" means sanction/enforcement measure, standard in B2/C1 legal and institutional texts.'
      },
      {
        id: 'b2-q3',
        section: 'Okuma',
        passage:
          'Tarih boyunca İpek Yolu yalnızca ticari malların taşındığı bir güzergâh olmamış; aynı zamanda bilimsel fikirlerin, sanat akımlarının ve dillerin etkileşime girdiği bir kültür köprüsü işlevi görmüştür.',
        prompt: 'Bu parçada İpek Yolu hakkında aşağıdakilerden hangisi vurgulanmaktadır?',
        options: [
          'Sadece baharat ticareti için kullanıldığı',
          'Çok yönlü bir kültürel ve düşünsel etkileşim alanı olduğu',
          'Deniz taşımacılığını tamamen ortadan kaldırdığı',
          'Yalnızca tek bir imparatorluk tarafından yönetildiği'
        ],
        correctIndex: 1,
        explanation: 'The text highlights that it was not merely commercial, but a bridge for science, art, and language.'
      },
      {
        id: 'b2-q4',
        section: 'Dinleme',
        audioText: 'Ekonomik göstergeler iyileşse bile yapısal reformların sürdürülmesi şarttır.',
        prompt: 'Listen to the commentary. What is the speaker’s main condition?',
        options: [
          'Even if indicators improve, structural reforms must continue',
          'Reforms should stop once inflation drops',
          'Economic indicators are impossible to measure',
          'Tax policy has no effect on growth'
        ],
        correctIndex: 0,
        explanation: '"iyileşse bile ... sürdürülmesi şarttır" means "even if they improve, continuing structural reforms is essential".'
      },
      {
        id: 'b2-q5',
        section: 'Dil Bilgisi',
        prompt: 'Görüşlerini kanıtlar___ somut örneklere başvurması ikna ediciliğini artırdı.',
        options: ['ken', 'casına', 'meksizin', 'dikten'],
        correctIndex: 0,
        explanation: '"kanıtlar-ken" (while proving/substantiating his/her views) uses the temporal converb "-ken".'
      }
    ]
  },
  {
    id: 'exam-c1',
    level: 'C1',
    title: 'C1 İleri TÖMER Mock Exam',
    turkishTitle: 'C1 İleri Düzey Akademik Yeterlilik',
    durationMinutes: 25,
    passingScore: 75,
    description:
      'University & graduate-level Turkish mastery: nuanced academic connectors, nominalized clauses, and high-register comprehension.',
    questions: [
      {
        id: 'c1-q1',
        section: 'Kelime',
        prompt: 'Araştırmanın ilk bulguları umut vericiydi; ___, uzun vadeli gözlemler bazı çelişkileri ortaya koydu.',
        options: ['nitekim', 'oysa', 'dolayısıyla', 'üstelik'],
        correctIndex: 1,
        explanation: '"oysa" (whereas / however in reality) introduces the contrast between initial promise and later contradictions.'
      },
      {
        id: 'c1-q2',
        section: 'Dil Bilgisi',
        prompt: 'Söz konusu makalenin, alandaki önceki yaklaşımları bütünüyle ___ görülmektedir.',
        options: ['çürüttüğü', 'çürütmesi', 'çürütecek', 'çürütülen'],
        correctIndex: 0,
        explanation: '"makalenin ... çürüttüğü görülmektedir" requires the factual nominalization "-diği" in passive impersonal framing.'
      },
      {
        id: 'c1-q3',
        section: 'Okuma',
        passage:
          'Dilbilimde anlam değişmeleri, toplumsal dönüşümlerin sessiz tanıklarıdır. Bir sözcüğün yüzyıllar içinde daralması ya da genişlemesi, o dili konuşan toplumun gündelik pratiklerinden ve değer yargılarından bağımsız düşünülemez.',
        prompt: 'Parçaya göre sözcüklerdeki anlam değişimleri neyi yansıtır?',
        options: [
          'Yazım kurallarının keyfîliğini',
          'Toplumun yaşam biçimi ve değer yargılarındaki dönüşümleri',
          'Yabancı dillerin tamamen reddedilmesini',
          'Sözlüklerin yetersizliğini'
        ],
        correctIndex: 1,
        explanation: 'The author links semantic shift directly to a society’s daily practices and value judgments.'
      },
      {
        id: 'c1-q4',
        section: 'Dinleme',
        audioText: 'Elde edilen veriler, iklim değişikliğinin tarımsal verimlilik üzerindeki etkisinin sanılandan daha erken hissedildiğini doğrulamaktadır.',
        prompt: 'Listen to the academic briefing. What do the data confirm?',
        options: [
          'Climate change impacts on agriculture are felt earlier than previously assumed',
          'Agricultural yield has doubled without intervention',
          'Data collection has been suspended until next year',
          'Previous climate models underestimated ocean depth only'
        ],
        correctIndex: 0,
        explanation: '"sanılandan daha erken hissedildiğini doğrulamaktadır" = confirms it is felt earlier than assumed.'
      },
      {
        id: 'c1-q5',
        section: 'Dil Bilgisi',
        prompt: 'Hiçbir hazırlık ___ kürsüye çıkması dinleyicileri şaşırttı.',
        options: ['yapmaksızın', 'yaparak', 'yaptıkça', 'yapalı'],
        correctIndex: 0,
        explanation: '"-maksızın / -meksizin" means "without doing X" ("without making any preparation").'
      }
    ]
  }
];
