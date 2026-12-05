export interface CharacterLine {
  name: string;
  emoji: string;
  line: string;
}

export interface StoryPage {
  page: number;
  imageSrc: string;
  sceneBadge: string;
  chapterLabel: string;
  moodLabel: string;
  heading: string;
  sentences: string[];
  learningPrompt: string;
  characters: CharacterLine[];
}

export interface MoralValue {
  emoji: string;
  title: string;
  lightClass: string;
  darkClass: string;
  desc: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const STORY_PAGES: StoryPage[] = [
  {
    page: 1,
    imageSrc: "/images/pages/1.jpg",
    sceneBadge: "Sampul Buku",
    chapterLabel: "Halaman 1 dari 10 · Sampul",
    moodLabel: "Suasana: Ceria & Hangat",
    heading: "Kiko dan Telinga Istimewanya",
    sentences: [
      "Selamat datang di Hutan Pelangi!",
      "Mari kita baca cerita berjudul: Kiko dan Telinga Istimewanya.",
      "Ketuk tombol Dengarkan Cerita atau pilih halaman untuk mulai berpetualang bersama Kiko dan teman-temannya."
    ],
    learningPrompt:
      "Perhatikan telinga Kiko pada gambar sampul! Satu tegak dan satu terkulai. Apakah keunikan itu membuat Kiko terlihat istimewa?",
    characters: [
      { name: "Kiko", emoji: "🐰", line: "Halo! Aku Kiko. Senang sekali bertemu denganmu di Hutan Pelangi!" },
      { name: "Bimo", emoji: "🐒", line: "Hai! Aku Bimo si monyet lincah. Ayo ikut berpetualang bersama kami!" },
      { name: "Lala", emoji: "🦌", line: "Halo sahabat! Aku Lala. Mari dengarkan kisah persahabatan kami yang hangat." },
      { name: "Tupi", emoji: "🐿️", line: "Cuit-cuit! Aku Tupi si tupai kecil. Selamat membaca ya!" },
      { name: "Piko", emoji: "🦉", line: "Hoo-hoo! Aku Piko si burung hantu bijak. Banyak hikmah indah di cerita ini." },
      { name: "Pipit", emoji: "🐦", line: "Cip-cip! Aku anak burung biru kecil di Hutan Pelangi!" }
    ]
  },
  {
    page: 2,
    imageSrc: "/images/pages/2.jpg",
    sceneBadge: "Hutan Pelangi",
    chapterLabel: "Halaman 2 dari 10",
    moodLabel: "Suasana: Ceria & Ramah",
    heading: "Kiko yang Selalu Ceria",
    sentences: [
      "Di Hutan Pelangi, hiduplah seekor kelinci kecil bernama Kiko.",
      "Ia memiliki satu telinga tegak dan satu telinga terkulai.",
      "Meski berbeda dari kelinci lainnya, Kiko selalu ceria dan ingin memiliki banyak teman."
    ],
    learningPrompt:
      "Mengapa Kiko tetap merasa gembira meskipun bentuk telinganya berbeda dari kelinci lainnya?",
    characters: [
      { name: "Kiko", emoji: "🐰", line: "Aku sangat senang bermain di Hutan Pelangi dan mencari banyak teman baru!" },
      { name: "Lala", emoji: "🦌", line: "Kiko selalu tersenyum ramah kepada siapa saja yang ia temui." },
      { name: "Piko", emoji: "🦉", line: "Setiap makhluk diciptakan dengan ciri khasnya masing-masing." }
    ]
  },
  {
    page: 3,
    imageSrc: "/images/pages/3.jpg",
    sceneBadge: "Padang Rumput",
    chapterLabel: "Halaman 3 dari 10",
    moodLabel: "Suasana: Sedih & Terharu",
    heading: "Saat Kiko Ditertawakan",
    sentences: [
      "Suatu hari, ketika mereka bermain di padang rumput, Bimo menertawakan Kiko.",
      "“Lihat telingamu, Kiko! Satu tegak, satu tidur! Lucu sekali!”",
      "Tupi pun ikut tertawa. Kiko merasa sangat malu dan sedih."
    ],
    learningPrompt:
      "Bagaimana perasaanmu jika ada teman yang menertawakan kekurangan atau perbedaanmu seperti yang dialami Kiko?",
    characters: [
      { name: "Kiko", emoji: "🐰", line: "Hiks... mengapa Bimo dan Tupi menertawakan telingaku? Aku jadi merasa malu." },
      { name: "Bimo", emoji: "🐒", line: "Haha, aku tadi hanya bercanda, tapi ternyata perkataanku menyakiti hati Kiko." },
      { name: "Tupi", emoji: "🐿️", line: "Aku ikut tertawa tanpa memikirkan perasaan Kiko." }
    ]
  },
  {
    page: 4,
    imageSrc: "/images/pages/4.jpg",
    sceneBadge: "Bawah Pohon Rindang",
    chapterLabel: "Halaman 4 dari 10",
    moodLabel: "Suasana: Hangat & Penuh Empati",
    heading: "Penghiburan Hangat dari Lala",
    sentences: [
      "Melihat Kiko bersedih, Lala datang menghiburnya.",
      "“Jangan sedih, Kiko. Telingamu tidak aneh. Kamu istimewa, karena setiap makhluk memiliki keunikan masing-masing,” kata Lala dengan hangat."
    ],
    learningPrompt:
      "Sikap baik apa yang ditunjukkan Lala saat melihat Kiko menangis sendirian di bawah pohon?",
    characters: [
      { name: "Lala", emoji: "🦌", line: "Jangan menangis lagi ya, Kiko. Kamu teman yang baik dan telingamu sangat istimewa!" },
      { name: "Kiko", emoji: "🐰", line: "Terima kasih, Lala. Kata-katamu membuat hatiku terasa jauh lebih tenang." }
    ]
  },
  {
    page: 5,
    imageSrc: "/images/pages/5.jpg",
    sceneBadge: "Lingkaran Sahabat",
    chapterLabel: "Halaman 5 dari 10",
    moodLabel: "Suasana: Bijaksana & Mendidik",
    heading: "Nasihat Bijak dari Piko",
    sentences: [
      "Piko, si burung hantu bijak, mengajak semua teman berbicara.",
      "“Mengejek perbedaan dapat menyakiti hati teman. Hargai setiap keunikan, karena perbedaan justru membuat persahabatan kita lebih berwarna,” jelas Piko."
    ],
    learningPrompt:
      "Mengapa Piko menjelaskan bahwa perbedaan justru membuat persahabatan kita menjadi lebih berwarna?",
    characters: [
      { name: "Piko", emoji: "🦉", line: "Ingatlah anak-anak, mengejek perbedaan menyakiti hati, sedangkan menghargai membuat kita rukun." },
      { name: "Bimo", emoji: "🐒", line: "Aku mulai mengerti nasihat Piko. Aku tidak seharusnya mengejek Kiko." },
      { name: "Kiko", emoji: "🐰", line: "Terima kasih Piko sudah mengingatkan kami semua." }
    ]
  },
  {
    page: 6,
    imageSrc: "/images/pages/6.jpg",
    sceneBadge: "Hujan Badai di Hutan",
    chapterLabel: "Halaman 6 dari 10",
    moodLabel: "Suasana: Menegangkan",
    heading: "Hujan Deras dan Anak Burung",
    sentences: [
      "Tiba-tiba, hujan deras disertai angin topan datang ke Hutan Pelangi.",
      "Sebuah pohon tumbang dan menutupi semak-semak.",
      "Dari balik ranting, terdengar suara anak burung yang meminta tolong."
    ],
    learningPrompt:
      "Apa yang sebaiknya segera kita lakukan ketika mendengar ada teman atau makhluk lain yang meminta tolong?",
    characters: [
      { name: "Pipit", emoji: "🐦", line: "Cip-cip! Tolong aku! Ranting pohon ini menjepit semak di atasku!" },
      { name: "Kiko", emoji: "🐰", line: "Dengar! Telingaku menangkap suara anak burung meminta tolong dari balik semak!" },
      { name: "Piko", emoji: "🦉", line: "Cepat teman-teman, kita harus segera menolong anak burung itu bersama-sama!" }
    ]
  },
  {
    page: 7,
    imageSrc: "/images/pages/7.jpg",
    sceneBadge: "Aksi Gotong Royong",
    chapterLabel: "Halaman 7 dari 10",
    moodLabel: "Suasana: Berani & Kompak",
    heading: "Kekuatan Kerja Sama",
    sentences: [
      "Tanpa ragu, Kiko, Lala, Bimo, dan Tupi bekerja sama menyingkirkan ranting yang menutup anak burung.",
      "Berkat kerja sama mereka, anak burung berhasil diselamatkan dan kembali ke sarangnya dengan selamat."
    ],
    learningPrompt:
      "Perhatikan kekompakan Kiko, Bimo, Lala, dan Tupi! Pekerjaan yang berat menjadi ringan saat dikerjakan bersama.",
    characters: [
      { name: "Bimo", emoji: "🐒", line: "Ayo kita tarik ranting besar ini bersama-sama! Satu, dua, tiga!" },
      { name: "Kiko", emoji: "🐰", line: "Aku bantu menarik ujung ranting ini agar anak burung bisa keluar!" },
      { name: "Lala", emoji: "🦌", line: "Semangat teman-teman, sedikit lagi anak burung akan bebas!" },
      { name: "Pipit", emoji: "🐦", line: "Hore! Terima kasih banyak teman-teman sudah menyelamatkanku!" }
    ]
  },
  {
    page: 8,
    imageSrc: "/images/pages/8.jpg",
    sceneBadge: "Pelangi Persahabatan",
    chapterLabel: "Halaman 8 dari 10",
    moodLabel: "Suasana: Haru & Bahagia",
    heading: "Permintaan Maaf yang Tulus",
    sentences: [
      "Anak burung itu pun selamat. Semua bahagia dan semakin akrab.",
      "Bimo tersenyum kepada Kiko, “Maafkan aku, Kiko. Sekarang aku tahu, setiap perbedaan adalah keunikan yang membuat kita istimewa.”",
      "Kiko pun memaafkan. Sejak hari itu, mereka menjadi sahabat sejati."
    ],
    learningPrompt:
      "Mengapa berani meminta maaf dan mau memaafkan teman adalah sifat terpuji yang sangat mulia?",
    characters: [
      { name: "Bimo", emoji: "🐒", line: "Maafkan aku ya, Kiko. Telingamu justru membantumu mendengar teriakan anak burung tadi!" },
      { name: "Kiko", emoji: "🐰", line: "Aku sudah memaafkanmu, Bimo. Kita semua adalah sahabat baik!" },
      { name: "Pipit", emoji: "🐦", line: "Aku senang sekali melihat kalian kembali berpelukan dan rukun!" }
    ]
  },
  {
    page: 9,
    imageSrc: "/images/pages/9.jpg",
    sceneBadge: "Senja Ceria",
    chapterLabel: "Halaman 9 dari 10",
    moodLabel: "Suasana: Damai & Penuh Syukur",
    heading: "Hidup Rukun di Hutan Pelangi",
    sentences: [
      "Sejak saat itu, Kiko, Lala, Bimo, Tupi, dan Piko semakin kompak.",
      "Mereka belajar bahwa perbedaan bukan untuk diejek, tetapi untuk dihargai.",
      "Di Hutan Pelangi, mereka hidup rukun, saling menghormati, dan menjadi sahabat sejati."
    ],
    learningPrompt:
      "Sebutkan contoh sikap saling menghormati perbedaan teman yang bisa kamu lakukan di sekolah maupun di rumah!",
    characters: [
      { name: "Kiko", emoji: "🐰", line: "Betapa indahnya memiliki sahabat yang saling menyayangi dan menghormati!" },
      { name: "Tupi", emoji: "🐿️", line: "Aku berjanji tidak akan pernah mengejek perbedaan teman lagi." },
      { name: "Lala", emoji: "🦌", line: "Hutan Pelangi terasa semakin damai saat kita hidup rukun bersama." }
    ]
  },
  {
    page: 10,
    imageSrc: "/images/pages/10.jpg",
    sceneBadge: "Penutup Cerita",
    chapterLabel: "Halaman 10 dari 10 · Tamat",
    moodLabel: "Suasana: Hangat & Menginspirasi",
    heading: "Pelajaran Berharga dari Hutan Pelangi",
    sentences: [
      "Di Hutan Pelangi, Kiko dan teman-temannya menemukan pelajaran berharga:",
      "Setiap makhluk diciptakan unik dan istimewa. Mari kita saling menghargai, menerima perbedaan, dan selalu menjaga persahabatan."
    ],
    learningPrompt:
      "Selamat! Kamu telah menyelesaikan cerita Kiko. Ayo lanjutkan ke tab Pesan Moral atau Kuis Ceria untuk melatih pemahamanmu!",
    characters: [
      { name: "Kiko", emoji: "🐰", line: "Terima kasih sudah membaca ceritaku sampai selesai! Jangan lupa kerjakan Kuis Ceria ya!" },
      { name: "Piko", emoji: "🦉", line: "Ingatlah selalu: setiap makhluk diciptakan unik dan istimewa." }
    ]
  }
];

export const MORAL_VALUES: MoralValue[] = [
  {
    emoji: "🌟",
    title: "Menghargai Keunikan Diri",
    lightClass: "bg-amber-50/90 border-amber-200 text-amber-950",
    darkClass: "dark:bg-amber-950/35 dark:border-amber-800/60 dark:text-amber-100",
    desc: "Setiap anak diciptakan dengan kelebihan dan keunikan masing-masing. Jangan pernah merasa malu atau rendah diri karena berbeda."
  },
  {
    emoji: "💛",
    title: "Tidak Mengejek Teman",
    lightClass: "bg-rose-50/90 border-rose-200 text-rose-950",
    darkClass: "dark:bg-rose-950/35 dark:border-rose-800/60 dark:text-rose-100",
    desc: "Ejekan dapat melukai hati teman. Gunakanlah kata-kata yang lembut, santun, dan menyenangkan saat berbicara dengan siapa pun."
  },
  {
    emoji: "🤗",
    title: "Empati & Menghibur Sesama",
    lightClass: "bg-emerald-50/90 border-emerald-200 text-emerald-950",
    darkClass: "dark:bg-emerald-950/35 dark:border-emerald-800/60 dark:text-emerald-100",
    desc: "Seperti Lala yang menghibur Kiko, jadilah sahabat yang peduli ketika melihat teman sedang sedih atau kesulitan."
  },
  {
    emoji: "🤝",
    title: "Bekerja Sama Menolong",
    lightClass: "bg-sky-50/90 border-sky-200 text-sky-950",
    darkClass: "dark:bg-sky-950/35 dark:border-sky-800/60 dark:text-sky-100",
    desc: "Saat anak burung tertimpa ranting, Kiko dan teman-teman bahu-membahu menolongnya. Kerja sama membuat masalah sulit cepat selesai."
  },
  {
    emoji: "🕊️",
    title: "Berani Meminta & Memberi Maaf",
    lightClass: "bg-indigo-50/90 border-indigo-200 text-indigo-950",
    darkClass: "dark:bg-indigo-950/35 dark:border-indigo-800/60 dark:text-indigo-100",
    desc: "Bimo mengakui kesalahannya dan meminta maaf dengan tulus, lalu Kiko memaafkannya dengan lapang dada."
  },
  {
    emoji: "🌈",
    title: "Persahabatan dalam Keberagaman",
    lightClass: "bg-orange-50/90 border-orange-200 text-orange-950",
    darkClass: "dark:bg-orange-950/35 dark:border-orange-800/60 dark:text-orange-100",
    desc: "Perbedaan bukanlah alasan untuk bertengkar, melainkan warna indah yang membuat persahabatan semakin kuat."
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: "Apa keunikan istimewa yang dimiliki oleh Kiko si kelinci kecil?",
    options: [
      "Memiliki satu telinga tegak dan satu telinga terkulai",
      "Memiliki sayap berwarna biru seperti burung",
      "Memiliki ekor panjang bercorak seperti tupai"
    ],
    correctIndex: 0,
    explanation:
      "Benar sekali! Kiko memiliki satu telinga tegak dan satu telinga terkulai yang membuatnya unik dan istimewa."
  },
  {
    question: "Siapakah sahabat yang datang menghibur Kiko dengan hangat saat Kiko bersedih?",
    options: ["Bimo si monyet", "Lala si anak rusa", "Tupi si tupai"],
    correctIndex: 1,
    explanation:
      "Tepat! Lala menghibur Kiko dan mengingatkan bahwa setiap makhluk memiliki keunikan masing-masing."
  },
  {
    question: "Apa nasihat bijak yang disampaikan oleh Piko si burung hantu?",
    options: [
      "Sebaiknya Kiko bermain sendirian saja di hutan",
      "Hargai setiap keunikan, karena perbedaan membuat persahabatan lebih berwarna",
      "Tidak perlu menolong teman saat hujan turun"
    ],
    correctIndex: 1,
    explanation:
      "Hebat! Piko mengajarkan bahwa mengejek menyakiti hati, sedangkan menghargai membuat persahabatan berwarna."
  },
  {
    question: "Bagaimana cara Kiko, Lala, Bimo, dan Tupi menyelamatkan anak burung saat hujan badai?",
    options: [
      "Menunggu hujan berhenti keesokan harinya",
      "Bekerja sama menyingkirkan ranting pohon yang menutupi semak",
      "Memanggil angin topan agar ranting terbang"
    ],
    correctIndex: 1,
    explanation:
      "Luar biasa! Mereka bekerja sama tanpa ragu menyingkirkan ranting sehingga anak burung kembali selamat."
  },
  {
    question: "Apa pelajaran terpenting dari cerita 'Kiko dan Telinga Istimewanya'?",
    options: [
      "Perbedaan bukan untuk diejek, tetapi untuk dihargai dan disayangi",
      "Semua teman harus memiliki bentuk telinga yang sama",
      "Kita hanya boleh berteman dengan yang mirip dengan kita"
    ],
    correctIndex: 0,
    explanation:
      "Sempurna! Setiap makhluk diciptakan unik dan istimewa. Mari selalu menghargai perbedaan dan menjaga persahabatan."
  }
];
