// Doğrulama kurallarının testleri.
import { describe, expect, test } from "vitest";
import {
  todayDate,
  validateEvent,
  validateRegistration,
} from "@/lib/validation";
import { validAttendee, validEvent } from "./helpers";

const CAPACITY_ERROR = "Kontenjan 1 veya daha büyük bir tam sayı olmalı.";
const PAST_DATE_ERROR = "Etkinlik tarihi bugünden önce olamaz.";
const TODAY = "2030-05-20";
const DESCRIPTION_ERROR = "Açıklama en fazla 500 karakter olabilir.";

function eventErrors(fields: Record<string, unknown>): string[] {
  const result = validateEvent({ ...validEvent, ...fields }, TODAY);
  return result.ok ? [] : result.errors;
}

function registrationErrors(fields: Record<string, unknown>): string[] {
  const result = validateRegistration({ ...validAttendee, ...fields });
  return result.ok ? [] : result.errors;
}

describe("etkinlik doğrulama", () => {
  test("geçerli etkinlik kabul edilir", () => {
    expect(validateEvent(validEvent, TODAY)).toEqual({
      ok: true,
      value: { ...validEvent, description: "" },
    });
  });

  test("açıklama verilirse boşlukları silinerek kabul edilir", () => {
    const result = validateEvent(
      { ...validEvent, description: "  İçerik  " },
      TODAY,
    );
    expect(result).toMatchObject({
      ok: true,
      value: { description: "İçerik" },
    });
  });

  test("açıklama 500 karakter olabilir", () => {
    expect(eventErrors({ description: "a".repeat(500) })).toEqual([]);
  });

  test("500 karakterden uzun açıklama reddedilir", () => {
    expect(eventErrors({ description: "a".repeat(501) })).toEqual([
      DESCRIPTION_ERROR,
    ]);
  });

  test("formdan metin olarak gelen kontenjan sayıya çevrilir", () => {
    const result = validateEvent({ ...validEvent, capacity: "25" }, TODAY);
    expect(result).toMatchObject({ ok: true, value: { capacity: 25 } });
  });

  test("başlığın başındaki ve sonundaki boşluklar silinir", () => {
    const result = validateEvent({ ...validEvent, title: "  Atölye  " }, TODAY);
    expect(result).toMatchObject({ ok: true, value: { title: "Atölye" } });
  });

  test.each(["", "   ", undefined])("boş başlık reddedilir: %j", (title) => {
    expect(eventErrors({ title })).toEqual(["Başlık boş olamaz."]);
  });

  test("boş yer reddedilir", () => {
    expect(eventErrors({ location: "" })).toEqual(["Yer boş olamaz."]);
  });

  test.each(["", "yarın", "2030-13-01", "2030-02-30"])(
    "geçersiz tarih reddedilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual(["Geçerli bir tarih girin."]);
    },
  );

  test.each(["2030-05-19", "2029-12-31", "2000-01-01"])(
    "bugünden önceki tarih reddedilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual([PAST_DATE_ERROR]);
    },
  );

  test.each([TODAY, "2030-05-21", "2031-01-01"])(
    "bugün ve sonraki tarih kabul edilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual([]);
    },
  );

  test("geçmiş tarih diğer hatalarla birlikte döner", () => {
    expect(eventErrors({ title: "", date: "2020-01-01" })).toEqual([
      "Başlık boş olamaz.",
      PAST_DATE_ERROR,
    ]);
  });

  test("bugün Türkiye saatine göre hesaplanır", () => {
    expect(todayDate(new Date("2030-05-19T21:30:00Z"))).toBe("2030-05-20");
    expect(todayDate(new Date("2030-05-20T20:59:00Z"))).toBe("2030-05-20");
  });

  test("kontenjan 1 olabilir", () => {
    expect(eventErrors({ capacity: 1 })).toEqual([]);
  });

  test.each([0, -5, 2.5, "", "çok", null])(
    "geçersiz kontenjan reddedilir: %j",
    (capacity) => {
      expect(eventErrors({ capacity })).toEqual([CAPACITY_ERROR]);
    },
  );

  test("birden fazla hata birlikte döner", () => {
    expect(eventErrors({ title: "", capacity: 0 })).toEqual([
      "Başlık boş olamaz.",
      CAPACITY_ERROR,
    ]);
  });
});

describe("katılımcı doğrulama", () => {
  test("geçerli katılımcı kabul edilir", () => {
    expect(validateRegistration(validAttendee)).toEqual({
      ok: true,
      value: validAttendee,
    });
  });

  test("boş ad soyad reddedilir", () => {
    expect(registrationErrors({ fullName: " " })).toEqual([
      "Ad soyad boş olamaz.",
    ]);
  });

  test("boş e-posta reddedilir", () => {
    expect(registrationErrors({ email: "" })).toEqual(["E-posta boş olamaz."]);
  });

  test.each(["deneme", "deneme@", "@example.com", "a b@example.com"])(
    "biçimi hatalı e-posta reddedilir: %j",
    (email) => {
      expect(registrationErrors({ email })).toEqual([
        "Geçerli bir e-posta adresi girin.",
      ]);
    },
  );
});
