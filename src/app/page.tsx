// Ana sayfa: tarihe göre sıralı etkinlik listesi.
import Link from "next/link";
import { connection } from "next/server";
import { formatDate } from "@/lib/format";
import { listEvents } from "@/lib/services";

export default async function HomePage() {
  await connection(); // sayfa derlemede değil, her istekte güncel veriyle üretilsin
  const events = listEvents();

  return (
    <>
      <div className="page-header">
        <h1>Etkinlikler</h1>
        <p className="muted">Yaklaşan etkinlikler tarihe göre sıralı.</p>
      </div>
      {events.length === 0 ? (
        <p className="muted empty-state">Henüz etkinlik yok.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Başlık</th>
                <th>Tarih</th>
                <th>Yer</th>
                <th>Kayıtlı / Kontenjan</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <Link href={`/events/${event.id}`}>{event.title}</Link>
                  </td>
                  <td className="cell-nowrap">{formatDate(event.date)}</td>
                  <td>{event.location}</td>
                  <td className="cell-nowrap">
                    {event.registeredCount} / {event.capacity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
