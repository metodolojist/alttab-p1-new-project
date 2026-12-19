// Veritabanı bağlantısının testleri: eski şemalı dosyaların güncellenmesi.
import Database from "better-sqlite3";
import { describe, expect, test } from "vitest";
import { getEventDetail } from "@/lib/services";
import { setupTemporaryDatabase, unwrap } from "./helpers";

setupTemporaryDatabase();

describe("veritabanı", () => {
  test("açıklama kolonu olmayan eski veritabanına kolon eklenir", () => {
    const old = new Database(process.env.DATABASE_PATH!);
    old.exec(`
      CREATE TABLE events (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        location TEXT NOT NULL,
        capacity INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
      INSERT INTO events (title, date, location, capacity, created_at)
      VALUES ('Eski Etkinlik', '2030-05-20', 'Ankara', 10, '2030-01-01');
    `);
    old.close();

    const { event } = unwrap(getEventDetail(1));
    expect(event).toMatchObject({ title: "Eski Etkinlik", description: "" });
  });
});
