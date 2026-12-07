# Personal Digital CV — Network & Telecommunications

Website **Personal Digital CV** statis (front-end murni) dengan tema gelap minimalis bernuansa **jaringan telekomunikasi**, aksen **cyan** dan **ungu**, serta dekorasi latar belakang berupa node dan garis jaringan yang bergerak perlahan.

Dirancang ringan, responsif untuk desktop maupun smartphone, ramah aksesibilitas, dan siap di-deploy ke **Vercel** tanpa backend, database, atau API berbayar.

## Teknologi yang Digunakan

- **HTML5**: Struktur semantik (`header`, `nav`, `main`, `section`, `article`, `footer`), SEO dasar (`title`, `meta description`, Open Graph), serta atribut aksesibilitas (`aria-*`, `alt`, skip link).
- **CSS3**: Custom properties (variabel warna), Grid & Flexbox responsif, efek glassmorphism halus, gaya cetak (`@media print`) untuk fitur **Cetak CV**, serta dukungan `prefers-reduced-motion`.
- **JavaScript (ES6+)**:
  - Animasi background `<canvas>` berupa jaringan node dan garis penghubung.
  - Navigasi sticky dengan penanda section aktif dan menu drawer responsif di mobile.
  - Filter kategori keahlian (*Semua*, *Teknis Jaringan*, *Perangkat & Protokol*, *Non-Teknis*).
  - Modal detail proyek, tombol salin email profesional, cetak CV, dan tombol kembali ke atas.
- **SVG Assets**: Placeholder foto profil dan favicon vektor lokal tanpa ketergantungan gambar eksternal.

## Struktur Folder

```text
cv-personal-rifqi/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    └── images/
        ├── favicon.svg
        └── profile-placeholder.svg
```

## Cara Mengisi Data Pribadi (`[ISI DATA]`)

1. Buka `index.html` dan cari seluruh penanda **`[ISI DATA: ...]`** serta komentar HTML `<!-- [ISI DATA]: ... -->`.
2. Ganti setiap bagian placeholder pada section:
   - **Profile**: Nama lengkap, deskripsi singkat, kota domisili, dan file foto profil di `assets/images/` (perbarui atribut `src` dan `alt` pada tag `<img>`).
   - **About Me**: Minat, karakter kerja, dan tujuan karier.
   - **Education**: Riwayat kampus/sekolah, program studi, dan tahun.
   - **Skills**: Kemampuan teknis dan nonteknis beserta persentase visualnya (`--skill-level` dan `aria-valuenow`).
   - **Experience**: Pengalaman magang/kerja, organisasi, dan kepanitiaan.
   - **Projects**: Proyek atau praktikum, atribut `data-project-*` untuk modal detail, dan tautan repositori/dokumentasi.
   - **Certificates**: Nama sertifikat, penerbit, tahun, dan ID kredensial.
   - **Contact**: Email profesional (`href="mailto:..."` dan `data-copy-email`), tautan LinkedIn, dan GitHub.

> **Peringatan Keamanan Data**: Jangan pernah memasukkan **password, token, API key, nomor identitas (KTP/SIM/Paspor), alamat rumah lengkap, atau dokumen identitas** ke dalam kode maupun repositori publik.

## Cara Menjalankan Secara Lokal

Karena ini adalah proyek front-end statis, Anda dapat membukanya dengan salah satu cara berikut:

1. **Menggunakan Node.js (`npx serve`)** — direkomendasikan:
   ```bash
   npx serve .
   ```
   Lalu buka URL lokal yang tampil di terminal (misalnya `http://localhost:3000`).

2. **Menggunakan Python**:
   ```bash
   python -m http.server 8080
   ```
   Lalu buka `http://localhost:8080`.

3. **Menggunakan ekstensi Live Server di VS Code**: Klik kanan `index.html` → **Open with Live Server**.

## Cara Deploy ke Vercel

1. Unggah folder proyek ini ke repositori GitHub/GitLab/Bitbucket Anda.
2. Masuk ke [Vercel](https://vercel.com/), pilih **Add New Project**, lalu impor repositori tersebut.
3. Pada pengaturan build:
   - **Framework Preset**: `Other`
   - **Build Command**: *(kosongkan)*
   - **Output Directory**: `.` *(atau kosongkan sesuai default root)*
4. Klik **Deploy**.
