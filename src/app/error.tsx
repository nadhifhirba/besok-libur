"use client";

import Link from "next/link";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="shell">
      <div className="notice-page">
        <h1>Halaman gagal dimuat</h1>
        <p>
          Ada gangguan saat mengambil data acara. Coba lagi; kalau tetap gagal, kembali ke agenda dan buka
          ulang acaranya.
        </p>
        <p className="detail-note">{error.message}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={reset}>
            Coba lagi
          </button>
          <Link className="btn btn-line" href="/">
            Kembali ke agenda
          </Link>
        </div>
      </div>
    </div>
  );
}
