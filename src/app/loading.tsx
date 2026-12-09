export default function Loading() {
  return (
    <section className="shell">
      <div className="leaf" role="status" aria-live="polite">
        <div className="tear">
          <span className="tear-month">Memuat kalender</span>
        </div>
        <div className="leaf-body">
          <div className="leaf-date">
            <div className="skeleton-bar tall wide" />
            <div className="skeleton-bar short" />
          </div>
          <div className="pick">
            <div className="skeleton-bar tall wide" />
            <div className="skeleton-bar" />
            <div className="skeleton-bar short" />
          </div>
        </div>
        <span className="sr-only">Memuat kalender</span>
      </div>
    </section>
  );
}
