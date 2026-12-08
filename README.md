# BESOK_LIBUR

Agenda akhir pekan Jakarta. Satu halaman daftar acara — musik, seni, makanan, olahraga — dengan
sorotan poster besar, filter kategori, dan daftar simpanan yang bertahan di peramban.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Route

- `/` poster acara terdekat, strip filter, dan grid acara.
- `/event/[id]` detail acara: tanggal, jam, lokasi, tautan sumber, bagikan ke WhatsApp.
- `/saved` acara yang ditandai.

## Status

Prototipe portofolio. Data acara adalah data contoh di `src/lib/seed.ts`; tidak ada basis data,
tidak ada login, dan tidak ada pengiriman email — formulir rangkuman hanya menyimpan alamat di
`localStorage`. Gambar dimuat dari URL luar, jadi tampilan bergantung pada koneksi.

Aksesibilitas: satu `h1` di kepala halaman, landmark `main`/`nav`, tautan lompat ke konten,
`:focus-visible` di semua kontrol, tombol filter memakai `aria-pressed`, dan animasi marquee
berhenti saat `prefers-reduced-motion` aktif.
