// Etkinlik detayı: bilgiler, özet kartı, kayıt formu ve katılımcı listesi.
import { notFound } from "next/navigation";
import { AttendeeList } from "@/components/AttendeeList";
import { RegistrationForm } from "@/components/RegistrationForm";
import { SummaryCard } from "@/components/SummaryCard";
import { formatDate } from "@/lib/format";
import { getEventDetail } from "@/lib/services";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;
  const detail = getEventDetail(Number(id));
  if (!detail.ok) notFound();

  const { event, registrations, summary } = detail.value;

  return (
    <>
      <div className="page-header">
        <h1>{event.title}</h1>
        <p className="muted">
          {formatDate(event.date)} · {event.location} · Kontenjan:{" "}
          {event.capacity}
        </p>
      </div>
      <SummaryCard summary={summary} />

      <h2>Katılımcı kaydı</h2>
      {summary.available > 0 ? (
        <div className="card">
          <RegistrationForm eventId={event.id} />
        </div>
      ) : (
        <p className="notice">Kontenjan doldu</p>
      )}

      <h2>Katılımcılar</h2>
      <AttendeeList registrations={registrations} />
    </>
  );
}
