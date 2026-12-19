// Ana sayfa: karşılama alanı, genel özet ve tarihe göre sıralı etkinlik kartları.
import Link from "next/link";
import { connection } from "next/server";
import { formatDate, formatDateParts } from "@/lib/format";
import { listEvents } from "@/lib/services";
import type { EventWithCount } from "@/lib/types";

export default async function HomePage() {
  await connection(); // sayfa derlemede değil, her istekte güncel veriyle üretilsin
  const events = listEvents();
  const totalRegistered = events.reduce((sum, e) => sum + e.registeredCount, 0);
  const totalAvailable = events.reduce(
    (sum, e) => sum + Math.max(e.capacity - e.registeredCount, 0),
    0,
  );

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">Etkinlik Kayıt</p>
          <h1 className="hero-title">
            Etkinliklerini planla, katılımcılarını tek yerden yönet.
          </h1>
          <p className="hero-text">
            Etkinlik oluştur, kayıtları topla ve etkinlik günü check-in yap.
          </p>
          <div className="hero-actions">
            <Link href="/events/new" className="button button-light">
              Yeni etkinlik oluştur
            </Link>
            <a href="#etkinlikler" className="button button-ghost">
              Etkinliklere göz at
            </a>
          </div>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Etkinlik</dt>
            <dd>{events.length}</dd>
          </div>
          <div>
            <dt>Toplam kayıt</dt>
            <dd>{totalRegistered}</dd>
          </div>
          <div>
            <dt>Boş kontenjan</dt>
            <dd>{totalAvailable}</dd>
          </div>
        </dl>
      </section>

      <section id="etkinlikler" className="section">
        <div className="section-header">
          <h2>Etkinlikler</h2>
          <p className="muted">Tarihe göre sıralı.</p>
        </div>
        {events.length === 0 ? (
          <div className="empty-state">
            <p className="muted">Henüz etkinlik yok.</p>
            <Link href="/events/new" className="button">
              İlk etkinliği oluştur
            </Link>
          </div>
        ) : (
          <ul className="event-grid">
            {events.map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function EventCard({ event }: { event: EventWithCount }) {
  const { day, month } = formatDateParts(event.date);
  const available = Math.max(event.capacity - event.registeredCount, 0);
  const fill =
    event.capacity > 0
      ? Math.min((event.registeredCount / event.capacity) * 100, 100)
      : 100;
  const status =
    available === 0
      ? { label: "Dolu", className: "status-full" }
      : available <= Math.max(3, event.capacity * 0.2)
        ? { label: `Son ${available} yer`, className: "status-few" }
        : { label: "Kayıt açık", className: "status-open" };

  return (
    <Link
      href={`/events/${event.id}`}
      className={`event-card accent-${event.id % 4}`}
    >
      <div className="event-card-top">
        <div className="date-badge" aria-hidden="true">
          <span className="date-badge-day">{day}</span>
          <span className="date-badge-month">{month}</span>
        </div>
        <span className={`status-pill ${status.className}`}>
          {status.label}
        </span>
      </div>
      <h3 className="event-card-title">{event.title}</h3>
      <p className="event-card-meta">
        <time dateTime={event.date}>{formatDate(event.date)}</time>
        <span aria-hidden="true">·</span>
        <span className="event-card-location">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
            />
          </svg>
          {event.location}
        </span>
      </p>
      <div className="capacity">
        <div className="capacity-label">
          <span>Doluluk</span>
          <span>
            {event.registeredCount} / {event.capacity}
          </span>
        </div>
        <div
          className="capacity-bar"
          role="progressbar"
          aria-label="Doluluk"
          aria-valuemin={0}
          aria-valuemax={event.capacity}
          aria-valuenow={event.registeredCount}
        >
          <span style={{ width: `${fill}%` }} />
        </div>
      </div>
      <span className="event-card-cta">Detayları gör →</span>
    </Link>
  );
}
