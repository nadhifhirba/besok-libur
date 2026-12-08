export default function Loading() {
  return (
    <section className="wall">
      <div className="shell">
        <div className="sheet" role="status" aria-live="polite">
          <div className="binding" aria-hidden="true" />
          <div className="sheet-head">
            <span>Memuat</span>
            <span>Jakarta</span>
          </div>
          <div className="sheet-body">
            <div className="date-block">
              <div className="skeleton-bar tall wide" />
              <div className="skeleton-bar short" />
            </div>
            <div className="pick">
              <div className="skeleton-bar tall wide" />
              <div className="skeleton-bar" />
            </div>
          </div>
        </div>
        <span className="sr-only">Memuat agenda</span>
      </div>
    </section>
  );
}
