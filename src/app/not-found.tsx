import Link from "next/link";


export default function NotFound() {
  return (
    <div className="shell">
      <div className="notice-page">
        <span className="notice-numeral">404</span>
        <h1>Halaman tidak ditemukan</h1>
        <p>Alamat ini tidak ada di kalender. Kembali ke kalender untuk melihat tanggal yang ada isinya.</p>
        <div className="actions">
          <Link className="btn" href="/">
            Kembali ke kalender
          </Link>
          <Link className="btn-text" href="/saved">
            Lihat acara tersimpan
          </Link>
        </div>
      </div>
    </div>
  );
}
