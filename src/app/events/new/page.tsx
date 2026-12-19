// Yeni etkinlik oluşturma sayfası.
import { EventForm } from "@/components/EventForm";

export default function NewEventPage() {
  return (
    <>
      <div className="page-header">
        <h1>Yeni etkinlik</h1>
      </div>
      <div className="card">
        <EventForm />
      </div>
    </>
  );
}
