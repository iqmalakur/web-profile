import type { en } from "./en";

export const id: typeof en = {
  nav: {
    about: "Tentang saya",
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
