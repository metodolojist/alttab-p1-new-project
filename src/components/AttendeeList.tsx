// Katılımcı tablosu: her satırda check-in butonu veya check-in saati bulunur;
// check-in yapılmamış satırlarda kaydı iptal etme butonu da vardır.
import { cancelRegistrationAction, checkInAction } from "@/app/actions";
import { formatTime } from "@/lib/format";
import type { Registration } from "@/lib/types";

export function AttendeeList({
  registrations,
}: {
  registrations: Registration[];
}) {
  if (registrations.length === 0) {
    return <p className="muted empty-state">Henüz kayıtlı katılımcı yok.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Ad soyad</th>
            <th>E-posta</th>
            <th>Check-in</th>
            <th>İptal</th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((registration) => (
            <tr key={registration.id}>
              <td>{registration.fullName}</td>
              <td>{registration.email}</td>
              <td className="cell-nowrap">
                <CheckInCell registration={registration} />
              </td>
              <td>
                <CancelCell registration={registration} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckInCell({ registration }: { registration: Registration }) {
  const { id, eventId, checkedInAt } = registration;
  if (checkedInAt)
    return <span className="badge">{formatTime(checkedInAt)}</span>;

  return (
    <form action={checkInAction.bind(null, eventId, id)}>
      <button className="button button-small">Check-in yap</button>
    </form>
  );
}

function CancelCell({ registration }: { registration: Registration }) {
  const { id, eventId, checkedInAt } = registration;
  if (checkedInAt) return null;

  return (
    <form action={cancelRegistrationAction.bind(null, eventId, id)}>
      <button className="button button-small button-danger">İptal et</button>
    </form>
  );
}
