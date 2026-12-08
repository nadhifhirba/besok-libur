# Besok Libur

Agenda akhir pekan Jakarta: satu lembar kalender dinding untuk melihat tanggal mana yang ada acaranya,
lalu daftar acara musik, seni, makanan, olahraga, dan malam di bawahnya. Semua yang kamu simpan tetap
ada di peramban ini.

![Halaman utama Besok Libur, lembar kalender dinding dengan angka tanggal besar berwarna merah](public/readme/hero.png)

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

Butuh Node 20 ke atas. Tidak ada berkas `.env`, tidak ada basis data.

## Halaman

- `/` lembar kalender bulan berjalan: angka tanggal, hari, jumlah acara di tanggal itu, kalender mini
  yang bisa diklik, saringan kategori, dan daftar acara per tanggal.
- `/event/[id]` detail acara: tanggal, jam, lokasi, penyelenggara, tautan sumber, tombol simpan, dan
  bagikan ke WhatsApp. Di bawahnya foto acara dan tiga acara serupa.
- `/saved` acara yang sudah ditandai, lengkap dengan keadaan kosong kalau belum ada.
- Keadaan memuat, galat, dan halaman 404 memakai lembar yang sama, bukan layar putih.

## Data

Data contoh ada di `src/lib/seed.ts` (12 acara Mei 2026). Tidak ada basis data, tidak ada login, dan
tidak ada pengiriman email: formulir rangkuman hanya menyimpan alamat ke `localStorage` dengan kunci
`besok-libur-digest`, dan simpanan acara memakai kunci `besok-libur-store`. Foto di halaman detail
dimuat dari URL Unsplash, jadi tampilannya bergantung pada koneksi.

## Aksesibilitas

Satu `h1` per halaman, landmark `main`/`nav`, tautan lompat ke konten, cincin fokus `:focus-visible` di
setiap kontrol, saringan memakai `aria-pressed`, dan semua animasi berhenti saat
`prefers-reduced-motion` aktif. Sasaran sentuh minimal 44 px dan tidak ada gulir mendatar di 390 px.

## Catatan desain

Tampilan mengikuti lembar kalender dinding: kertas krem, tinta hitam, spiral di kepala lembar, satu
angka tanggal merah besar dalam serif tebal (Besley), robekan kertas di kaki lembar, dan Public Sans
untuk teks. Merah dipakai hanya untuk tanggal dan keadaan aktif; sisanya tinta di atas kertas.
