# Buku Panduan Pengguna & Kustomisasi Website SD Inpres Aru Biak

Selamat datang di sistem manajemen situs web (CMS) **SD Inpres Aru Biak Numfor, Papua**. Dokumen ini dirancang untuk membantu administrator, kepala sekolah, maupun guru dalam mengelola, memperbarui, dan mengkustomisasi informasi di website sekolah dengan mudah dan mandiri.

---

## 📋 Daftar Isi
1. [Gambaran Umum Sistem](#-gambaran-umum-sistem)
2. [Fitur Utama Website](#-fitur-utama-website)
3. [Panduan Penggunaan CMS Dashboard](#-panduan-penggunaan-cms-dashboard)
4. [Menggunakan Fitur AI Polish (Asisten Gemini AI)](#-menggunakan-fitur-ai-polish-asisten-gemini-ai)
5. [Panduan Kustomisasi Kode (Developer Guide)](#-panduan-kustomisasi-kode-developer-guide)
6. [Pemecahan Masalah (Troubleshooting)](#-pemecahan-masalah-troubleshooting)

---

## 🌐 Gambaran Umum Sistem

Website ini menggunakan arsitektur modern berbasis **React (dengan Vite)** dan **Tailwind CSS** untuk tampilan antarmuka yang cepat dan responsif. Sistem ini dilengkapi dengan dua komponen utama:
*   **Live Website (Tampilan Publik):** Halaman depan interaktif berdwibahasa (Bahasa Indonesia & Inggris) yang dapat diakses oleh publik, orang tua siswa, dan siswa.
*   **CMS Dashboard (Panel Admin):** Panel kontrol khusus di mana Anda dapat mengubah data sekolah, pengumuman, berita, profil guru, dan galeri secara langsung tanpa perlu menyentuh kode program.

---

## ✨ Fitur Utama Website

1.  **Dukungan Dwibahasa (Bilingual):** Perpindahan bahasa instan antara Bahasa Indonesia (ID) dan Bahasa Inggris (EN) dengan satu tombol.
2.  **Integrasi Google Gemini AI:** Membantu mengoptimalkan tata bahasa, memperbaiki struktur kalimat, atau menerjemahkan konten berita dan pengumuman secara otomatis.
3.  **Manajemen Pengumuman (PPDB & Kegiatan):** Tempat untuk mengunggah pengumuman penting sekolah seperti Penerimaan Peserta Didik Baru (PPDB) beserta tautan unduhan dokumen pendukung.
4.  **Galeri Foto Interaktif:** Menampilkan dokumentasi kegiatan sekolah seperti Upacara Bendera, Pramuka, Tari Yosim Pancar (Yopan), dan pameran karya P5 (menganyam tas Noken).
5.  **Daftar Tenaga Pendidik:** Menampilkan profil Kepala Sekolah dan Guru Kelas lengkap dengan foto, jabatan, dan tugas khusus mereka.

---

## 🛠️ Panduan Penggunaan CMS Dashboard

Untuk masuk dan menggunakan CMS Dashboard, ikuti langkah-langkah berikut:

### 1. Membuka Dashboard Admin
*   Di bagian atas halaman utama, klik tombol **"CMS Dashboard"** atau **"Admin Panel"** (jika tersedia) untuk berpindah ke mode manajemen konten.
*   Di panel kiri, Anda akan melihat navigasi kategori data:
    *   **Dashboard Overview:** Statistik singkat konten sekolah Anda.
    *   **School Profile:** Mengedit nama sekolah, NPSN, nomor telepon, alamat, jam operasional, dan email sekolah.
    *   **Announcements:** Mengelola pengumuman aktif sekolah.
    *   **News & Articles:** Mengelola artikel berita, prestasi siswa, dan rilis media.
    *   **Teachers & Staff:** Mengelola daftar nama guru dan foto profil.
    *   **Gallery:** Mengunggah dan mengubah dokumentasi foto kegiatan.

### 2. Mengubah Profil Sekolah (School Profile)
*   Pilih menu **School Profile** pada CMS Dashboard.
*   Isikan data resmi sekolah:
    *   **Nama Sekolah:** `SD Inpres Aru Biak`
    *   **NPSN:** `60300406`
    *   **Alamat:** `Jl. Aru Raya No. I, Biak Kota, Kabupaten Biak Numfor, Papua 98111`
*   Klik **"Save Changes"** di bagian bawah form untuk menyimpan pembaruan.

### 3. Menambah/Mengubah Berita dan Pengumuman
*   Masuk ke menu **News** atau **Announcements**.
*   Klik tombol **"Add New"** untuk membuat konten baru, atau klik tombol **"Edit"** (ikon pensil) pada baris konten yang ingin diubah.
*   Isikan Judul, Tanggal, Kategori, Deskripsi Singkat, dan tautan gambar/dokumen (jika ada).
*   Klik **"Submit"** untuk memublikasikannya secara instan di website publik.

---

## 🤖 Menggunakan Fitur AI Polish (Asisten Gemini AI)

Sistem ini terintegrasi langsung dengan **Google Gemini AI** untuk mempermudah pembuatan konten sekolah yang profesional.

### Cara menggunakan AI Polish:
1.  Saat menulis deskripsi berita atau pengumuman di form input, Anda akan melihat tombol **"AI Polish"** (ikon bintang/magis) di sebelah kolom teks.
2.  Tuliskan draf kasar atau poin-poin informasi yang ingin Anda sampaikan (misalnya: *"Adrianus menang lomba matematika tingkat kabupaten, sekolah bangga"*).
3.  Klik tombol **"AI Polish"**.
4.  Asisten AI akan mengirimkan draf tersebut ke server Gemini secara aman, memprosesnya, dan memberikan teks rekomendasi yang rapi, profesional, dan siap tayang dalam hitungan detik.
5.  Anda dapat langsung menggunakan teks hasil rekomendasi AI tersebut atau menyuntingnya kembali sebelum disimpan.

> ⚠️ **Catatan Keamanan:** Kunci API (*API Key*) Gemini Anda disimpan dengan aman di server dan tidak pernah dibocorkan ke browser pengguna demi keamanan sistem.

---

## 💻 Panduan Kustomisasi Kode (Developer Guide)

Bagi pengembang (developer) yang ingin memodifikasi struktur website secara langsung di dalam kode sumber (*source code*):

### 1. Struktur Folder Utama
*   `/src/App.tsx` : Halaman gerbang utama yang mengatur perpindahan antara *Live Website* dan *CMS Dashboard*.
*   `/src/components/LiveWebsite.tsx` : Implementasi seluruh tampilan publik, header, footer, hero section, fakta sekolah, berita, guru, galeri, dan kontak.
*   `/src/components/CmsDashboard.tsx` : Implementasi panel administrasi konten sekolah.
*   `/server.ts` : Server backend Express untuk memproses middleware Vite serta memproksikan panggilan API Gemini secara aman di sisi server.
*   `/src/types.ts` : Berisi definisi tipe data TypeScript yang digunakan di seluruh aplikasi.

### 2. Menjalankan Server Pengembangan (Dev Mode)
Untuk menjalankan aplikasi secara lokal di komputer Anda:
```bash
# Menginstal seluruh dependensi
npm install

# Menjalankan server pengembangan lokal (Vite + Express)
npm run dev
```
Aplikasi akan otomatis berjalan pada port `3000` (http://localhost:3000).

### 3. Membangun Aplikasi untuk Produksi (Build Mode)
```bash
# Mengompilasi kode React dan server backend menjadi paket siap sebar
npm run build

# Menjalankan aplikasi hasil kompilasi produksi
npm start
```

---

## 🔍 Pemecahan Masalah (Troubleshooting)

### 1. Error: "GEMINI_API_KEY is not configured"
*   **Penyebab:** Kunci API Google Gemini belum dimasukkan ke dalam konfigurasi lingkungan (*environment variable*).
*   **Solusi:**
    1.  Buka panel **Settings > Secrets** di Google AI Studio.
    2.  Tambahkan variabel lingkungan baru dengan nama `GEMINI_API_KEY`.
    3.  Masukkan kunci API Gemini Anda yang valid sebagai nilainya.
    4.  Simpan perubahan dan jalankan ulang server pengembangan.

### 2. Gambar Tidak Muncul di Galeri atau Berita
*   **Penyebab:** Tautan URL gambar rusak atau tidak valid.
*   **Solusi:** Pastikan Anda menggunakan URL gambar publik yang valid (direkomendasikan menggunakan layanan seperti Unsplash atau mengunggah gambar ke penyimpanan cloud yang tepercaya).

### 3. Tampilan Tidak Responsif di Ponsel/Tablet
*   **Penyebab:** Adanya kelas CSS kustom yang bertabrakan dengan grid responsif Tailwind.
*   **Solusi:** Gunakan prefix responsif bawaan Tailwind seperti `sm:`, `md:`, `lg:` secara konsisten pada kontainer utama di file `LiveWebsite.tsx`.

---

**SD Inpres Aru Biak Numfor, Papua** berkomitmen mendidik tunas bangsa di Bumi Cenderawasih dengan integritas, karakter Pancasila, dan kesiapan digital masa depan. 🌺
