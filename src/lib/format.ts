// Tarih ve saatleri ekranda gösterilecek Türkçe biçime çevirir.

// "2026-05-20" → "20 Mayıs 2026"
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("tr-TR", {
    dateStyle: "long",
    timeZone: "UTC",
  });
}

// "2026-05-20T11:30:00.000Z" → "14:30" (Türkiye saati)
export function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString("tr-TR", {
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  });
}

// "2026-05-20" → { day: "20", month: "May" } (kartlardaki tarih rozeti için)
export function formatDateParts(date: string): { day: string; month: string } {
  const value = new Date(date);
  return {
    day: value.toLocaleDateString("tr-TR", { day: "numeric", timeZone: "UTC" }),
    month: value.toLocaleDateString("tr-TR", {
      month: "short",
      timeZone: "UTC",
    }),
  };
}
