import { profile } from "../content/profile.ts";
import type { en } from "./en";

export const id: typeof en = {
  chat: {
    title: "Asisten AI portofolio",
    intro: `Mau kenal ${profile.nickname} lebih dekat? Tanya soal pekerjaannya, proyeknya, atau teknologi yang ia pakai.`,
    examples: ["AKUR itu apa?", `Apa saja proyek ${profile.nickname}?`, `Apa tech stack ${profile.nickname}?`],
    prompt: "Tanya sesuatu atau ketik /",
    send: "Kirim",
    stop: "Hentikan",
    minimize: "Minimalkan chat",
    interrupted: "Jawaban dihentikan.",
    clear: "Hapus percakapan",
    thinking: "Sebentar…",
    unavailable: "AI sedang tidak tersedia. Ketik /help untuk melihat perintah lokal.",
    limited: "Batas permintaan tercapai. Coba lagi nanti atau ketik /help.",
    checking: "Memeriksa ketersediaan AI…",
    restricted: "Chat AI belum tersedia di wilayahmu dengan paket gratis Google. Kamu tetap bisa menggunakan perintah lokal.",
    unknownRegion: "Ketersediaan AI belum bisa diperiksa. Kamu tetap bisa menggunakan perintah lokal.",
    localPrompt: "Ketik / untuk melihat perintah",
    localTitle: "Perintah lokal",
    localHint: "Ketik /help untuk melihat semua perintah.",
    notice: "Pertanyaanmu dan informasi tentang aktivitas meja yang sudah kamu coba dikirim ke Google " +
      "untuk menghasilkan jawaban. Jangan bagikan informasi pribadi atau sensitif. " +
      "Kalau usiamu belum 18 tahun, mohon jangan gunakan chat AI ini.",
    learnMore: "Selengkapnya",
    dismissComment: "Tutup komentar",
    returnToDesk: "Kembali ke meja",
    hints: {
      monitor: "Kode di monitor tadi bisa kamu lihat lebih dekat, lho.",
      chrome: "Coba buka Chrome di monitor tadi. Ada yang bisa kamu mainkan 👀",
    },
    reactions: {
      rotate: {
        angle: "Gimana pemandangannya dari sana?",
        side: "Dari sisi ini mejanya kelihatan bagus, ya.",
        spot: "Lagi cari posisi yang pas buat lampunya?",
      },
      rotateBurst: {
        dizzy: "Saya mulai agak pusing 😵‍💫",
        coffee: "Awas, kopinya tumpah!",
        ride: "Kalau diputar lagi, saya perlu sabuk pengaman.",
      },
      monitor: {
        code: "Kode ini beneran dipakai buat Rubik di sini, lho.",
        tab: "Lihat ikon Chrome di bawah? Coba buka, deh.",
        review: "Mau sekalian code review? 👀",
      },
      chrome: {
        turn: "Coba geser salah satu keping di sudut Rubik.",
        game: "Mau main sebentar?",
        timer: "Santai, saya nggak hitung waktunya, kok.",
      },
      lampOn: {
        light: "Ah, akhirnya terang lagi.",
        morning: "Selamat pagi, meja!",
        plant: "Tanamannya ikut senang 🌱",
      },
      lampOff: {
        power: "Nah, sekarang lebih hemat listrik.",
        night: "Mode malam versi manual.",
        glow: "Sekarang giliran monitornya yang bersinar.",
      },
      lampBurst: {
        morse: "Lagi kirim kode Morse?",
        switch: "Kasihan saklarnya 😭",
        blink: "Lampunya lebih jago berkedip daripada saya.",
      },
      plant: {
        water: "Yang ini nggak perlu disiram, kok.",
        hello: "Kayaknya dia balas melambai 🌱",
        breeze: "Daunnya kena angin sepoi-sepoi.",
      },
      plantBurst: {
        innocent: "Tanamannya nggak salah apa-apa, lho.",
        sun: "Biar dia fotosintesis dulu, ya.",
        wind: "Kok ada angin sekencang ini di dalam ruangan?",
      },
      scramble: {
        first: "Mau mulai dari warna apa?",
        challenge: "Oke, sekarang gimana cara balikin susunannya?",
        white: "Kalau saya, mulai dari bikin tanda plus putih dulu.",
      },
      scrambleBurst: {
        enough: "Masih terlalu gampang?",
        mix: "Kurang berantakan, ya?",
        lucky: "Berharap sekali acak langsung beres?",
      },
      autoSolve: {
        algorithm: "Untung ada algoritma. Sekarang coba sendiri?",
        button: "Berani coba tanpa tombol “Selesaikan”?",
        rematch: "Acak lagi? Kali ini giliran kamu yang menyelesaikan.",
      },
      manualSolve: {
        respect: "Oke, yang ini saya akui keren.",
        teacher: "Sepertinya saya yang harus belajar dari kamu.",
        sides: "Enam sisi beres. Tanpa bantuan pula!",
      },
    },
    privacy: {
      title: "Kebijakan Privasi",
      close: "Tutup kebijakan privasi",
      terms: "Ketentuan Gemini API",
      google: "Kebijakan Privasi Google",
      sections: [
        {
          title: "Menggunakan AKUR Bot",
          body: "Chat AI hanya untuk pengunjung berusia 18 tahun ke atas. " +
            "Siapa pun bisa menggunakan perintah yang diawali dengan garis miring. " +
            "Browser memproses perintah ini secara lokal tanpa mengirimkannya ke Google.",
        },
        {
          title: "Aktivitas meja di browser ini",
          body: "Browser ini mengingat apa saja yang sudah kamu coba di meja dan versi terakhir tiap reaksi. " +
            "Browser juga menyimpan kapan reaksi berikutnya bisa muncul di tab ini. " +
            "Petunjuk dan reaksi muncul di browser tanpa menghubungi Google.",
        },
        {
          title: "Data yang diterima Google",
          body: "Saat kamu mengirim pertanyaan ke AI, server meneruskannya beserta hingga lima pasang " +
            "pertanyaan dan jawaban AI sebelumnya, informasi publik portofolio, serta ID publik halaman, " +
            "bagian, atau proyek yang sedang kamu lihat. Jika tersedia, server juga mengirim penanda ya atau " +
            "tidak untuk tiap interaksi dengan meja, monitor, Chrome, lampu, dan tanaman. Penanda lainnya " +
            "mencatat apakah kamu mengacak Rubik, memakai tombol Selesaikan, atau menyelesaikannya sendiri.",
        },
        { title: "Data yang perlu kamu jaga", body: "Hindari mengirim informasi pribadi, sensitif, atau rahasia. Chat ini menyamarkan data yang dikenali seperti email dan nomor telepon. Nama atau informasi lain dalam kalimat bisa saja luput." },
        { title: "Penggunaan pesan", body: "Google menggunakan pesan dan jawaban untuk menyediakan dan meningkatkan layanannya. Peninjau manusia juga bisa membacanya. Situs ini menyimpan riwayat di memori halaman. Memuat ulang halaman atau mengetik /clear hanya menghapus salinan lokal." },
        { title: "Lokasi dan batas permintaan", body: "Vercel memperkirakan negaramu dari alamat IP untuk memeriksa ketersediaan AI. Server juga menggunakan alamat IP untuk sementara waktu agar bisa membatasi frekuensi permintaan." },
      ],
    },
    unknown: "Perintah tidak dikenali. Ketik /help untuk melihat daftar perintah.",
    commands: {
      help: "Daftar perintah", about: `Tentang ${profile.nickname}`, experience: "Lihat pengalaman", projects: "Daftar proyek",
      skills: "Skills & Tools", contact: "Informasi kontak", goto: "Buka bagian halaman", clear: "Hapus percakapan",
    },
  },
  nav: {
    about: "Tentang saya",
    experience: "Pengalaman",
    projects: "Proyek",
    contact: "Hubungi saya",
    invitation: "Ada yang ingin kamu diskusikan?",
    languages: "Bahasa",
    skip: "Langsung ke konten",
    home: "Beranda AKUR",
    homeLink: "Beranda",
    main: "Navigasi utama",
    open: "Buka menu",
    close: "Tutup menu",
    social: "Media sosial",
  },
  home: {
    description: "Portofolio Iqmal Akbar Kurnia, seorang software engineer.",
    socialDescription: "Kenali Iqmal Akbar Kurnia lewat proyek pilihan dan teknologi yang ia gunakan.",
    intro: "Saya senang membuat aplikasi yang membantu saya berkembang dan memudahkan keseharian orang lain.",
    viewWork: "Lihat proyek pilihan",
    work: "Proyek pilihan",
    about: "Tentang saya",
    present: "Sekarang",
    paragraphs: [
      "Saya seorang software engineer yang senang **memecahkan masalah** dan membuat sesuatu yang berguna " +
        "bagi orang lain. Saya bekerja di sisi frontend dan backend, mulai dari mengembangkan fitur baru " +
        "hingga menyempurnakan sistem yang sudah ada.",
      "Dalam bekerja, saya senang memahami dulu masalah yang perlu diselesaikan sebelum " +
        "memikirkan solusinya. Kalau ada yang belum jelas atau saya punya ide lain, biasanya " +
        "saya **diskusikan dengan tim**. Dari diskusi seperti ini, saya banyak belajar, termasuk " +
        "tentang hal-hal yang mungkin tidak terpikirkan oleh saya sendiri.",
      "Di luar pekerjaan, banyak proyek saya berawal dari **rasa penasaran**. Saat memakai sebuah " +
        "aplikasi, kadang saya berpikir, “Bagaimana kalau saya coba membuatnya sendiri?” " +
        "Kadang saya hanya ingin mengubah sedikit cara kerja salah satu fiturnya. " +
        "Ada kepuasan tersendiri saat apa yang saya buat ternyata berguna bagi orang lain.",
      "Di waktu luang, saya senang berlatih **panahan**. Selain melatih fokus dan konsistensi, " +
        "panahan mengajarkan saya untuk bersabar dan menghargai setiap kemajuan kecil. " +
        "Itu yang paling saya sukai dari olahraga ini.",
    ],
  },
  projects: {
    all: "Semua proyek",
    description: "Kumpulan proyek web, mobile, dan desktop karya Iqmal Akbar Kurnia.",
    intro: "Aplikasi web, mobile, dan desktop yang pernah saya buat.",
    overview: "Ringkasan",
    role: "Peran",
    resources: "Informasi proyek",
    technologies: "Tech stack",
    links: "Tautan proyek",
    media: "Galeri proyek",
    download: "Unduh video demo",
    openVideo: "Buka video",
    openImage: "Buka gambar",
    fullSize: "Lihat gambar ukuran penuh",
    browse: "Lihat proyek",
    missing: "Proyek tidak ditemukan",
    notFound: "Halaman tidak ditemukan",
    unavailable: "Halaman tidak tersedia",
  },
  map: {
    title: "Dari laporan hingga rekomendasi rute",
    controls: "Jelajahi contoh rute",
    steps: [
      { title: "Laporkan kejadian", body: "Warga melaporkan kejadian beserta lokasinya." },
      { title: "Lihat laporan di peta", body: "Penanda di peta menunjukkan lokasi kejadian yang dilaporkan." },
      { title: "Bandingkan rute", body: "TogetherSafe menggunakan data laporan untuk menyarankan rute perjalanan." },
    ],
  },
  desk: {
    lamp: "Lampu meja",
    plant: "Goyangkan daun",
    back: "Kembali ke meja",
    left: "Putar ke kiri",
    right: "Putar ke kanan",
    drag: "Seret untuk memutar",
    swipe: "Geser untuk memutar",
    clickScreen: "Coba klik layarnya",
    tapScreen: "Coba ketuk layarnya",
    apps: "Aplikasi di monitor",
    editor: "Editor kode",
    files: "File kode",
    demo: "Demo Rubik",
    enlarge: "Perbesar monitor",
    minimize: "Perkecil monitor",
    clockLocale: "id-ID",
  },
  cube: {
    scramble: "Acak",
    solve: "Selesaikan",
    rotate: "Seret untuk melihat sisi lain",
    turn: "Geser kotak untuk memutar sisi",
    instructions: "Rubik 3 × 3. Tombol panah memutar tampilan. F B R L U D memutar sisi. " +
      "Tahan Shift untuk membalik arah putaran.",
    status: {
      scrambling: "Mengacak Rubik",
      scrambled: "Rubik sudah diacak",
      solving: "Menyelesaikan Rubik",
      kociemba: "Rubik selesai dengan algoritma Kociemba",
      reverse: "Rubik selesai dengan membalik urutan gerakan",
      solved: "Rubik selesai",
      turned: "Lapisan diputar",
    },
  },
};
