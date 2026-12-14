# Catatan keputusan Ask AKUR

> **Untuk agen AI saat integrasi nanti**
>
> Dokumen ini sengaja disertakan di branch `codex/ask-akur` untuk review. Jangan merge branch `codex/ask-akur`. Setelah review, gunakan `git cherry-pick --no-commit` untuk mengambil perubahan yang disetujui. Kecualikan `docs/DECISION.md` sebelum membuat commit di branch tujuan.

Dokumen sementara untuk melanjutkan diskusi dan implementasi. Tambahkan keputusan baru beserta tanggal dan alasannya di sini. Hapus dokumen ini setelah konteksnya tidak lagi diperlukan.

## 14 Desember 2026 — Akses berdasarkan wilayah

**Status** — Diimplementasikan. Daftar wilayah tersimpan di `src/lib/server/regions.ts`.

### Keputusan

- Tetap gunakan Gemini Free untuk Ask AKUR.
- Pertahankan allowlist agar wilayah yang belum dikonfirmasi tidak otomatis mendapat akses AI. Pindahkan daftar dari `src/lib/server/assistant.ts` ke `src/lib/server/regions.ts`. Simpan di kode agar perubahan bisa ditinjau melalui Git. Daftar ini tidak perlu masuk ke `.env`.
- Semua pengunjung dapat membuka terminal dan menggunakan perintah lokal. Pembatasan wilayah hanya berlaku untuk permintaan ke Gemini.
- Tampilkan pemberitahuan di dalam terminal sejak Ask AKUR dibuka jika wilayah pengunjung berada di luar allowlist. Pengunjung tidak perlu mengirim pertanyaan terlebih dahulu untuk mengetahui batasan ini.

### Perilaku yang diharapkan

| Kondisi | Saat terminal dibuka | Saat pengunjung mengetik |
| --- | --- | --- |
| Wilayah diizinkan, termasuk Indonesia | Tampilkan sambutan biasa | Pertanyaan AI dan perintah lokal tersedia |
| Wilayah di luar allowlist | Tampilkan pemberitahuan sesuai bahasa antarmuka | Perintah lokal tetap berfungsi. Untuk pertanyaan biasa, arahkan ke `/help` tanpa menghubungi Gemini |
| Lokasi tidak diketahui atau pemeriksaan gagal | Jelaskan bahwa ketersediaan AI belum bisa diperiksa | Hanya perintah lokal yang tersedia. Arahkan ke `/help` tanpa menghubungi Gemini |

**Teks pemberitahuan**

| Bahasa | Pesan |
| --- | --- |
| English | AI chat isn’t available in your region on Google’s free tier. You can still use local commands. |
| Indonesia | Chat AI belum tersedia di wilayahmu dengan paket gratis Google. Kamu tetap bisa menggunakan perintah lokal. |

### Catatan implementasi

Terminal memeriksa status melalui `GET /api/chat` saat dibuka. Di Vercel, server memeriksa `x-vercel-ip-country` untuk GET dan POST dengan aturan yang sama. GET hanya mengembalikan status dan tidak memanggil Gemini.

Bahasa antarmuka menentukan bahasa pemberitahuan. Lokasi pengunjung ditentukan secara terpisah melalui [header Vercel](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country). Saat meninjau allowlist, periksa [wilayah yang didukung Google](https://aistudio.google.com/docs/available-regions) dan [ketentuan Gemini API](https://aistudio.google.com/docs/terms#use-restrictions), termasuk ketentuan layanan berbayar untuk EEA, Inggris, dan Swiss.

### Konteks keputusan sebelumnya

- Ask AKUR menggunakan tampilan terminal dalam bahasa Inggris dan Indonesia. Nama model tidak ditampilkan.
- `/help`, `/about`, `/projects`, `/skills`, dan `/contact` menampilkan informasi di terminal. `/goto` membuka bagian halaman. `/clear` menghapus percakapan. Semua perintah ini berjalan secara lokal.
- Riwayat hanya berada di memori. Meminimalkan terminal mempertahankan percakapan hingga halaman dimuat ulang.
- AKUR berasal dari Akbar Kurnia, bagian dari nama lengkap Iqmal Akbar Kurnia. Gunakan placeholder untuk identitas dan kontak sebelum mengirim konteks ke AI. Nilai publik berasal dari `src/lib/content/profile.ts`. Biarkan data yang belum diisi tetap kosong.

## 14 Desember 2026 — Informasi usia dan privasi

**Status** — Diimplementasikan. Pemberitahuan usia dan modal Privacy Policy menggantikan konfirmasi terpisah. Kolom `adult` sudah dihapus.

Portofolio ini ditujukan kepada perekrut, calon rekan kerja, dan pengunjung profesional. [Ketentuan usia Gemini API](https://aistudio.google.com/docs/terms#age-requirements) juga mempertimbangkan kemungkinan situs diakses oleh orang di bawah 18 tahun. Google tidak menetapkan bentuk pop-up tertentu dalam klausul tersebut. Pemberitahuan ini menjelaskan batas usia kepada pengunjung, tetapi tidak memverifikasi usia atau memastikan kelayakan audiens.

### Teks di bawah kolom input

Tampilkan sejak terminal dibuka saat AI tersedia. Tombol **Learn more** atau **Selengkapnya** membuka modal kebijakan privasi di terminal. Dalam mode perintah lokal, tampilkan petunjuk `/help` dan status ketersediaan AI.

**English**

> Your messages are sent to Google to generate replies. Please keep personal and sensitive details private. If you’re under 18, please don’t use this AI chat. **Learn more**

**Indonesia**

> Pesanmu dikirim ke Google untuk menghasilkan jawaban. Jangan bagikan informasi pribadi atau sensitif. Kalau usiamu belum 18 tahun, mohon jangan gunakan chat AI ini. **Selengkapnya**

### Modal Privacy Policy / Kebijakan Privasi

Sediakan dalam bahasa Inggris dan Indonesia. Pengunjung bisa membacanya sebelum mengirim pesan dan kembali ke terminal tanpa kehilangan draf atau riwayat. Sertakan tautan ke [ketentuan Gemini API](https://aistudio.google.com/docs/terms) dan [kebijakan privasi Google](https://policies.google.com/privacy).

Jelaskan alur data sesuai implementasi saat fitur dirilis.

- Perintah lokal diproses di browser. Untuk pertanyaan AI, server meneruskan pesan, konteks portofolio, dan hingga lima pasang pertanyaan dan jawaban AI sebelumnya ke Google.
- Konteks mencakup ID publik halaman, bagian, atau proyek yang sedang dilihat saat pertanyaan dikirim. Informasi ini membantu AI memahami rujukan seperti “proyek ini”.
- Aplikasi menyimpan riwayat chat di memori halaman. Menghapus chat atau memuat ulang halaman menghapus salinan lokal. Google dapat menggunakan pesan dan jawaban untuk meningkatkan layanannya, termasuk melalui peninjauan manusia.
- Vercel memperkirakan negara pengunjung dari alamat IP. Server memakai kode negara untuk memeriksa ketersediaan AI dan alamat IP untuk membatasi frekuensi permintaan.
- Jelaskan batas usia dan minta pengunjung tidak mengirim informasi pribadi, sensitif, atau rahasia.

Pengunjung memilih isi pesan. Pemberitahuan tidak menghapus kewajiban pengembang terkait data yang diteruskan ke [layanan gratis Google](https://aistudio.google.com/docs/terms#unpaid-services). Lihat [Google APIs Terms bagian 2(a) dan 3(d)](https://developers.google.com/terms).

## 14 Desember 2026 — Penyamaran data pengunjung

**Status** — Diimplementasikan di browser dan server.

Jika filter mendeteksi informasi pribadi atau rahasia, ganti bagian yang terdeteksi dengan placeholder dan tetap kirim versi yang sudah disamarkan ke Gemini. Pertahankan isi pertanyaan lainnya agar AI bisa menjawab tanpa mengetahui nilai aslinya.

**Contoh pesan pengunjung**

> Email saya nama@example.com, nomor saya +62 812 3456 7890. Bagaimana cara menghubungi Iqmal?

**Pesan yang diteruskan ke Gemini**

> Email saya {visitor_email}, nomor saya {visitor_phone}. Bagaimana cara menghubungi {nickname}?

### Panduan implementasi

- Prioritaskan pola yang bisa dikenali dengan cukup andal, seperti alamat email, nomor telepon, API key, dan token akses. Samarkan setiap kemunculan, termasuk jika ada beberapa jenis data dalam satu pesan.
- Samarkan pesan di browser sebelum memanggil `/api/chat`. Periksa kembali di server sebelum menghubungi Gemini. Terapkan juga pada riwayat yang disertakan agar nilai asli tidak ikut terkirim dalam percakapan lanjutan.
- Pisahkan placeholder pengunjung dari placeholder profil. Misalnya, `{visitor_email}` milik pengunjung dan `{email}` milik pemilik portofolio. Jika AI mengulang placeholder pengunjung, jangan isi dengan data profil atau nilai pribadi asli.
- Nama pemilik profil yang sudah diketahui tetap disamarkan. Nama orang lain dan informasi pribadi yang hanya bisa dikenali dari konteks tidak selalu dapat dideteksi. Jelaskan keterbatasan ini di modal privasi dan tetap minta pengunjung menghindari informasi pribadi, sensitif, atau rahasia.

## 14 Desember 2026 — Gemini menjawab pertanyaan pengunjung

**Status** — Diimplementasikan. Keputusan ini menggantikan perilaku lama yang menjawab pertanyaan umum secara lokal.

### Pembagian tugas

- Hanya slash command yang diproses sebagai perintah lokal. Autocomplete, validasi tujuan `/goto`, dan pesan untuk perintah tidak dikenal tetap berjalan tanpa Gemini.
- Saat AI tersedia, teruskan semua pertanyaan biasa ke Gemini setelah penyamaran data. Ini termasuk pertanyaan tentang AKUR, kontak, proyek, navigasi, serta pertanyaan contoh yang diklik pengunjung.
- Gemini memahami maksud dan bahasa pertanyaan, memilih fakta yang relevan, lalu menyusun jawaban. Hapus pencocokan pertanyaan dengan regex, daftar frasa, perbandingan dengan teks tombol contoh, dan jawaban siap pakai untuk percakapan biasa. Regex masih dapat digunakan untuk penyamaran data dan pemrosesan format.
- Jika AI tidak tersedia, tampilkan status yang sesuai dan arahkan ke `/help`. Jangan menghidupkan kembali pencocokan pertanyaan lokal sebagai cadangan.

### Konteks untuk Gemini

Susun konteks di server dari sumber konten yang sama dengan situs. Ambil daftar proyek dan proyek pilihan secara dinamis agar perubahan portofolio ikut terbawa. Berikan hanya fakta publik yang sudah disamarkan. Instruksikan Gemini untuk menjawab dalam bahasa pertanyaan, menyebut pemilik profil sebagai orang ketiga, serta mengakui informasi yang tidak tersedia.

| Bagian | Informasi yang bisa dijelaskan Gemini |
| --- | --- |
| Home | Peran Software Engineer, pengantar, serta cara menjelajahi meja 3D, lampu, tanaman, dan monitor. Di taskbar monitor, pengunjung bisa berpindah dari editor kode ke Chrome untuk mencoba Rubik 3×3, memutar sisi, mengacak, dan menyelesaikannya. |
| About (`#about`) | Pengalaman bekerja di frontend dan backend, cara berdiskusi dalam tim, motivasi membuat proyek, dan hobi panahan sesuai teks publik. |
| Projects (`#work`) | Perbedaan proyek pilihan di beranda, katalog `/projects`, dan halaman detail. Sertakan ID, nama, kategori, ringkasan, deskripsi, peran, teknologi, serta ketersediaan galeri, video, demo, repositori, atau unduhan untuk tiap proyek. Kaitkan demo peta interaktif dengan TogetherSafe. |
| Skills & Tools (`#skills`) | Kelompok skill dan teknologi dari situs. Jangan menyimpulkan tingkat kemahiran, lama pengalaman, atau stack harian dari daftar tersebut. |
| Contact (`#contact`) | Kanal publik yang sudah diisi beserta placeholder masing-masing. Jika nomor telepon masih kosong, jangan mengarang nomor atau menyebutnya tersedia. |
| Ask AKUR | Fungsi setiap slash command, tujuan `/goto` yang valid, pilihan bahasa, cara menghapus riwayat, dan cara membuka kebijakan privasi. |

### Asal nama AKUR

Nilai pada tabel berikut hanya untuk pemetaan lokal. Gemini menerima token beserta hubungan maknanya. Browser mengisi nilai publik saat menampilkan jawaban.

| Token | Nilai lokal | Makna |
| --- | --- | --- |
| `{brand}` | AKUR | Nama brand |
| `{nickname}` | Iqmal | Nama panggilan untuk percakapan sehari-hari |
| `{last_name}` | Akbar Kurnia | Dua kata terakhir dari nama lengkap yang menjadi asal brand. Tidak menyatakan hubungan nama keluarga. |
| `{name}` | Iqmal Akbar Kurnia | Nama lengkap pemilik portofolio |

Contoh instruksi untuk Gemini, tanpa menetapkan kalimat jawaban akhir

> Use {nickname} in conversation. Use {name} for the owner's full name when requested or when explaining the brand. Treat {brand} as the portfolio owner's personal brand. It comes from {last_name}, the final two words of the full name {name}. When asked about its meaning or origin, explain that relationship naturally in the visitor's language. Preserve these placeholders exactly. Do not invent an acronym expansion or a family history.

Untuk pertanyaan “AKUR itu apa?”, kirim “{brand} itu apa?”. Pastikan penyamaran memprioritaskan nama lengkap sebelum bagian nama dan mempertahankan token yang sudah disamarkan saat riwayat dikirim ulang.

### Verifikasi

Tes offline memakai respons simulasi. Uji langsung terhadap Gemini tidak dilakukan. Format `[[go:ID]]` dalam jawaban menghasilkan tombol hanya untuk ID yang dikenali aplikasi.

## 14 Desember 2026 — Navigasi dan konteks halaman aktif

**Status** — Diimplementasikan.

- Saat pengunjung meminta “Buka proyek Panara”, Gemini menjawab dan menyarankan tujuan. Aplikasi menampilkan tombol menuju detail Panara. Halaman baru dibuka setelah pengunjung menekan tombol. Perintah `/goto` yang diketik sendiri tetap langsung menjalankan navigasi.
- Aplikasi membuat tautan sesuai bahasa situs dari ID tujuan yang dikenali. Abaikan tujuan yang tidak dikenal dan jangan menjalankan perintah dari teks jawaban.
- Saat mengirim pertanyaan, sertakan hanya ID publik halaman, bagian, atau proyek aktif sebagai konteks lokasi di situs. Jangan kirim URL mentah, parameter pencarian, atau isi halaman pengunjung. Jika ID tidak dikenali, hilangkan konteks lokasi tersebut.
- Contoh uji di halaman detail Panara, pertanyaan “Proyek ini menyimpan datanya di mana?” harus dapat dijawab berdasarkan informasi Panara tanpa pengunjung mengetik ulang nama proyek.

## 14 Desember 2026 — Kontak dinamis

**Status** — Diimplementasikan. Tambahkan kontak publik di `profile.contacts` dalam `src/lib/content/profile.ts`. Entri yang sama digunakan untuk konteks Gemini, penyamaran nilai, substitusi jawaban, dan `/contact`. Nilai kosong dilewati.

Gemini menerima objek berisi pasangan nama field dan placeholder. Misalnya, `githubProfile` berisi `{github}` dan `personalWebsite` berisi `{domain}`. Nama field dapat diatur melalui `context`. Jika pengunjung menanyakan kanal yang belum diisi, Gemini diarahkan untuk menjelaskan bahwa informasinya belum tersedia dan menyarankan kanal publik lain.
