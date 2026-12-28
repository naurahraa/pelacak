# Pelacak

Website untuk mahasiswa yang melamar beberapa magang sekaligus. Pelacak menunjukkan lamaran mana yang perlu diurus hari ini, info apa yang masih perlu ditanyakan ke HR, dan magang mana yang bentrok dengan hari kuliah.

## Menjalankan di laptop

Perlu Node.js 22 atau lebih baru.

```
npm install
npm run dev
```

Lalu buka alamat yang muncul, biasanya http://localhost:5173. Untuk mengetes aturan follow-up, bentrok, dan tanggal: `npm test`.

## Isi folder

| Folder | Isi |
| --- | --- |
| `src/halaman` | Satu file per halaman: akun (masuk, daftar, lupa password), Beranda, Lamaran, hari kuliah, halaman nggak ketemu |
| `src/komponen` | Komponen yang sama dengan di Figma: tombol, kolom isian, kartu, form, kalender |
| `src/konteks` | Data yang dipakai banyak halaman: status login, daftar lamaran, pesan singkat |
| `src/lib` | Aturan Pelacak, tanggal, dan sambungan ke Supabase |
| `src/gaya` | Warna, teks, dan tata letak. `mobile.css` berlaku di bawah 1024 px |
| `supabase/migrations` | Tabel dan aturan akses database |

## Data dan keamanan

- Login dan data memakai Supabase. Aturan di database membuat tiap orang hanya bisa membuka lamarannya sendiri.
- Kunci di `.env` adalah kunci publik yang memang dipakai di browser. Secret key dan password database tidak boleh ditaruh di sini.
- Coba tanpa akun (`/contoh`) memakai data contoh di browser. Tidak ada yang dikirim ke Supabase.
- Hapus akun ada di menu akun. Email, hari kuliah, dan semua lamarannya ikut terhapus.
- Nama di Pesan ke HR hanya diingat di browser yang dipakai, dan dihapus saat keluar.
- Lupa password memakai email bawaan Supabase, yang hanya terkirim ke anggota tim project. Supaya berlaku untuk semua orang, pasang layanan email sendiri di Supabase.
