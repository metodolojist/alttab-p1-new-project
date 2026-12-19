// İş kurallarının testleri: listeleme, kontenjan, check-in ve kayıt iptali.
import { describe, expect, test } from "vitest";
import {
  cancelRegistration,
  checkIn,
  createEvent,
  getEventDetail,
  listEvents,
  registerAttendee,
} from "@/lib/services";
import {
  addAttendee,
  addEvent,
  unwrap,
  setupTemporaryDatabase,
  validAttendee,
  validEvent,
} from "./helpers";

setupTemporaryDatabase();

describe("etkinlikler", () => {
  test("yeni veritabanında etkinlik yoktur", () => {
    expect(listEvents()).toEqual([]);
  });

  test("etkinlikler tarihe göre sıralanır", () => {
    addEvent({ title: "Sonraki", date: "2030-06-01" });
    addEvent({ title: "Önceki", date: "2030-01-01" });

    const titles = listEvents().map((event) => event.title);
    expect(titles).toEqual(["Önceki", "Sonraki"]);
  });

  test("açıklamalı etkinlik açıklamasıyla kaydedilir", () => {
    const event = addEvent({ description: "Etkinlik içeriği" });
    const detail = unwrap(getEventDetail(event.id));
    expect(detail.event.description).toBe("Etkinlik içeriği");
  });

  test("açıklamasız etkinliğin açıklaması boştur", () => {
    const event = addEvent();
    expect(unwrap(getEventDetail(event.id)).event.description).toBe("");
  });

  test("500 karakterden uzun açıklamalı etkinlik oluşturulmaz", () => {
    expect(
      createEvent({ ...validEvent, description: "a".repeat(501) }),
    ).toEqual({
      ok: false,
      reason: "invalid",
      errors: ["Açıklama en fazla 500 karakter olabilir."],
    });
    expect(listEvents()).toEqual([]);
  });

  test("geçmiş tarihli etkinlik oluşturulmaz", () => {
    expect(createEvent({ ...validEvent, date: "2029-12-31" })).toEqual({
      ok: false,
      reason: "invalid",
      errors: ["Etkinlik tarihi bugünden önce olamaz."],
    });
    expect(listEvents()).toEqual([]);
  });

  test("bugünün tarihiyle etkinlik oluşturulur", () => {
    expect(createEvent({ ...validEvent, date: "2030-01-01" }).ok).toBe(true);
  });

  test("listede her etkinliğin kendi kayıt sayısı görünür", () => {
    const event = addEvent();
    addEvent();
    addAttendee(event.id);

    const counts = listEvents().map((item) => item.registeredCount);
    expect(counts).toEqual([1, 0]);
  });
});

describe("katılımcı kaydı", () => {
  test("kayıt etkinliğin katılımcı listesine eklenir", () => {
    const event = addEvent();
    const registration = addAttendee(event.id);

    const detail = unwrap(getEventDetail(event.id));
    expect(detail.registrations).toEqual([registration]);
    expect(registration).toMatchObject({ ...validAttendee, checkedInAt: null });
  });

  test("kontenjandaki son yere kayıt yapılabilir", () => {
    const event = addEvent({ capacity: 1 });
    expect(registerAttendee(event.id, validAttendee).ok).toBe(true);
  });

  test("etkinlik doluyken kayıt reddedilir", () => {
    const event = addEvent({ capacity: 1 });
    addAttendee(event.id);

    expect(registerAttendee(event.id, validAttendee)).toEqual({
      ok: false,
      reason: "conflict",
      errors: ["Kontenjan doldu."],
    });
    expect(unwrap(getEventDetail(event.id)).registrations).toHaveLength(1);
  });

  test("olmayan etkinliğe kayıt reddedilir", () => {
    const result = registerAttendee(999, validAttendee);
    expect(result).toMatchObject({ ok: false, reason: "not_found" });
  });
});

describe("check-in", () => {
  test("check-in yapılınca saat kaydedilir", () => {
    const registration = addAttendee(addEvent().id);
    const checkedIn = unwrap(checkIn(registration.id));
    expect(checkedIn.checkedInAt).not.toBeNull();
  });

  test("ikinci check-in reddedilir ve ilk saat korunur", () => {
    const event = addEvent();
    const first = unwrap(checkIn(addAttendee(event.id).id));

    expect(checkIn(first.id)).toMatchObject({ ok: false, reason: "conflict" });
    expect(unwrap(getEventDetail(event.id)).registrations).toEqual([first]);
  });

  test("olmayan kayda check-in yapılamaz", () => {
    expect(checkIn(999)).toMatchObject({ ok: false, reason: "not_found" });
  });

  test("özet; kayıtlı, check-in yapan ve boş kontenjan sayılarını verir", () => {
    const event = addEvent({ capacity: 5 });
    checkIn(addAttendee(event.id).id);
    addAttendee(event.id);

    expect(unwrap(getEventDetail(event.id)).summary).toEqual({
      registered: 2,
      checkedIn: 1,
      available: 3,
    });
  });
});

describe("kayıt iptali", () => {
  test("iptal edilen kayıt silinir ve kontenjan boşalır", () => {
    const event = addEvent({ capacity: 2 });
    const cancelled = addAttendee(event.id);
    const kept = addAttendee(event.id);

    expect(unwrap(cancelRegistration(cancelled.id))).toEqual(cancelled);

    const detail = unwrap(getEventDetail(event.id));
    expect(detail.registrations).toEqual([kept]);
    expect(detail.summary).toEqual({
      registered: 1,
      checkedIn: 0,
      available: 1,
    });
  });

  test("dolu etkinlikte iptal sonrası yeni kayıt alınabilir", () => {
    const event = addEvent({ capacity: 1 });
    cancelRegistration(addAttendee(event.id).id);

    expect(registerAttendee(event.id, validAttendee).ok).toBe(true);
  });

  test("check-in yapılmış kayıt iptal edilemez ve korunur", () => {
    const event = addEvent();
    const checkedIn = unwrap(checkIn(addAttendee(event.id).id));

    expect(cancelRegistration(checkedIn.id)).toEqual({
      ok: false,
      reason: "conflict",
      errors: ["Check-in yapılmış kayıt iptal edilemez."],
    });
    expect(unwrap(getEventDetail(event.id)).registrations).toEqual([checkedIn]);
  });

  test("olmayan kayıt iptal edilemez", () => {
    expect(cancelRegistration(999)).toEqual({
      ok: false,
      reason: "not_found",
      errors: ["Kayıt bulunamadı."],
    });
  });
});
