# Master Template Undangan Pernikahan Digital — Website Basic

Template undangan pernikahan digital berbasis website (*single-page scroll*) dengan konsep **Elegant Luxury Wedding (Ivory, Cream & Champagne Gold)**. Dirancang agar **reusable** untuk banyak pelanggan menggunakan satu domain dan satu hosting (Vercel) berbasis konfigurasi JSON.

---

## Fitur Utama

- **Multi-Pelanggan (Multi-Slug)**: Satu template melayani banyak URL pelanggan (`https://domainanda.com/raka-aulia`, `https://domainanda.com/andi-siti`, dll).
- **Personalisasi Nama Tamu**: Tambahkan `?to=Nama%20Tamu` di akhir URL.
- **Konfigurasi JSON**: Ubah nama mempelai, orang tua, foto, tanggal, lokasi, hingga tema warna tanpa menyentuh kode HTML/CSS/JS.
- **Acara Fleksibel**: Mendukung 2 acara (Akad & Resepsi) atau 1 acara saja (acara yang nonaktif otomatis disembunyikan).
- **Google Maps & Embed**: Tombol buka Google Maps + peta sematan (*embed*) opsional yang aman jika kosong.
- **Galeri Foto Opsional**: Nonaktif secara default; dapat diaktifkan per pelanggan lengkap dengan fitur *Lightbox*.
- **Tombol Bagikan**: Bagikan langsung via WhatsApp atau fitur *Share* bawaan HP.
- **Mobile-First & Cepat**: Tanpa framework berat, tanpa musik/audio, tanpa RSVP, dan mendukung `prefers-reduced-motion`.

---

## Struktur Direktori

```text
├── public/
│   ├── assets/                  # Aset default (placeholder & demo)
│   └── data/
│       ├── images/              # Folder foto per pelanggan (mis. raka-aulia/)
│       └── invitations/         # File JSON konfigurasi per pelanggan
│           ├── _template.json   # Template kosong untuk disalin
│           ├── demo.json        # Data demo saat membuka domain utama (/)
│           ├── raka-aulia.json
│           ├── andi-siti.json
│           └── budi-rina.json
├── src/
│   ├── css/
│   │   ├── style.css            # Desain utama & variabel tema
│   │   ├── animations.css       # Animasi & scroll reveal
│   │   └── responsive.css       # Tampilan tablet & desktop
│   ├── js/
│   │   ├── main.js              # Entry point aplikasi
│   │   ├── invitation-loader.js # Pembaca slug, validasi JSON & render DOM
│   │   └── interactions.js      # Tombol buka, scroll reveal, share, lightbox
│   └── index.html               # Kerangka halaman utama
├── package.json
├── vite.config.js
├── vercel.json                  # Konfigurasi routing slug di Vercel
└── README.md
```

---

## 1. Cara Menjalankan Website Secara Lokal

Pastikan **Node.js** sudah terpasang di komputer Anda.

1. Buka terminal di folder proyek ini.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
4. Buka browser dan akses URL berikut:
   - Demo utama: `http://localhost:5173/`
   - Contoh pelanggan 1 (dengan galeri): `http://localhost:5173/raka-aulia?to=Bapak%20Ahmad`
   - Contoh pelanggan 2 (1 acara & tema Sage Ivory): `http://localhost:5173/andi-siti`
   - Contoh pelanggan 3 (tanpa embed peta & tema Dusty Rose): `http://localhost:5173/budi-rina`

---

## 2. Cara Menambahkan Pelanggan Baru

Misalnya Anda mendapat pelanggan baru bernama **Dimas & Tari** dengan link `/dimas-tari`:

1. **Buat folder foto**:
   Buat folder baru di `public/data/images/dimas-tari/` dan masukkan foto-foto pelanggan (disarankan format `.jpg` atau `.webp` dengan ukuran terkompresi di bawah 500 KB agar cepat dimuat), misalnya:
   - `cover.jpg`
   - `groom.jpg`
   - `bride.jpg`
2. **Salin file template JSON**:
   Salin file `public/data/invitations/_template.json` menjadi `public/data/invitations/dimas-tari.json`.
   > **Penting:** Nama file JSON harus sama persis dengan slug URL (huruf kecil, angka, dan tanda hubung `-` saja, tanpa spasi).
3. **Edit isi file `dimas-tari.json`** sesuai data pelanggan.

---

## 3. Cara Mengedit Informasi Pengantin, Foto, Tanggal & Lokasi

Buka file JSON pelanggan (misalnya `public/data/invitations/dimas-tari.json`):

- **Nama & Orang Tua**:
  Ubah `groomName`, `groomNickname`, `groomParents`, `brideName`, `brideNickname`, dan `brideParents`.
- **Foto**:
  Arahkan `coverImage`, `closingImage`, `groomPhoto`, dan `bridePhoto` ke path foto di folder `public/data/images/dimas-tari/`, contoh:
  ```json
  "groomPhoto": "/data/images/dimas-tari/groom.jpg"
  ```
- **Tanggal & Teks Pembuka/Penutup**:
  Ubah `weddingDate`, `openingGreeting`, `openingText`, dan `closingText`.
- **Acara (Akad & Resepsi)**:
  Ubah bagian `akad` dan `reception`. Jika pelanggan hanya mengadakan satu acara, ubah `"enabled": false` pada acara yang tidak digunakan.
- **Lokasi & Google Maps**:
  Ubah `venueName`, `venueAddress`, dan `googleMapsUrl`.
  Untuk peta sematan (`googleMapsEmbedUrl`), salin URL `src` dari fitur *Embed a map* di Google Maps, atau kosongkan `""` jika tidak digunakan.

---

## 4. Cara Mengganti Tema

Pada file JSON pelanggan, ubah nilai `"theme"` ke salah satu pilihan preset berikut:

- `"ivory-gold"` *(Default — Ivory, Cream & Champagne Gold)*
- `"sage-ivory"` *(Nuansa Hijau Sage & Ivory)*
- `"dusty-rose"` *(Nuansa Dusty Rose & Cream)*
- `"midnight-champagne"` *(Nuansa Gelap Elegan & Champagne)*

Anda juga bisa memakai warna kustom langsung di JSON:
```json
"theme": {
  "ivory": "#FAF8F2",
  "cream": "#F0E9DC",
  "gold": "#C6A66B",
  "softBrown": "#8C7865",
  "darkText": "#38332E"
}
```

---

## 5. Cara Mengaktifkan Galeri Foto

Secara default, galeri nonaktif (`"showGallery": false`). Untuk mengaktifkannya bagi pelanggan:

1. Masukkan foto galeri ke folder `public/data/images/dimas-tari/`.
2. Ubah properti berikut di file JSON pelanggan:
   ```json
   "showGallery": true,
   "galleryImages": [
     "/data/images/dimas-tari/galeri-1.jpg",
     "/data/images/dimas-tari/galeri-2.jpg",
     "/data/images/dimas-tari/galeri-3.jpg",
     "/data/images/dimas-tari/galeri-4.jpg"
   ]
   ```

---

## 6. Cara Membuat Link Undangan Baru (Personalisasi Tamu)

Setelah website di-deploy ke domain Anda, format link undangan untuk pelanggan adalah:

- Link umum:
  `https://domainanda.com/dimas-tari`
- Link khusus dengan nama tamu:
  `https://domainanda.com/dimas-tari?to=Bapak%20Ahmad%20%26%20Keluarga`

*(Ganti spasi dengan `%20` atau bagikan langsung melalui WhatsApp/browser yang otomatis meng-encode URL).*

---

## 7. Panduan Deployment ke Vercel (Dari GitHub) & Custom Domain

### A. Upload ke GitHub & Deploy ke Vercel
1. Buat repository baru di **GitHub** dan push seluruh kode proyek ini ke GitHub.
2. Buka [vercel.com](https://vercel.com), login menggunakan akun GitHub Anda.
3. Klik **Add New Project** → pilih repository undangan ini → klik **Import**.
4. Pada bagian **Framework Preset**, pilih **Vite** (Vercel biasanya mendeteksi otomatis):
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Klik **Deploy**. File `vercel.json` sudah otomatis mengatur agar semua link `/nama-pasangan` dapat dibuka tanpa error 404.

### B. Cara Melakukan Deployment Ulang (Setiap Ada Pelanggan Baru)
1. Tambahkan file JSON dan folder foto pelanggan baru di komputer Anda.
2. Commit dan push perubahan ke GitHub:
   ```bash
   git add .
   git commit -m "Tambah undangan pelanggan dimas-tari"
   git push
   ```
3. Vercel akan otomatis melakukan *build* dan *deploy* ulang dalam hitungan detik.

### C. Menghubungkan Domain Sendiri (Custom Domain)
1. Buka dashboard proyek Anda di Vercel → masuk ke tab **Settings** → **Domains**.
2. Ketik nama domain Anda (misal `undangananda.com`) lalu klik **Add**.
3. Ikuti instruksi DNS yang muncul (tambahkan **A Record** atau **CNAME Record** di panel penyedia domain Anda seperti Niagahoster, Rumahweb, Cloudflare, atau Namecheap).
4. Tunggu propagasi DNS selesai (biasanya beberapa menit hingga beberapa jam) dan SSL HTTPS akan aktif otomatis.
