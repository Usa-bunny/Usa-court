import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  date,
  time,
  decimal,
  tinyint,
  mysqlEnum,
  text,
  json,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

export const roleValues = ["penyewa", "petugas", "admin"] as const;
export const statusLapanganValues = ["aktif", "nonaktif"] as const;
export const tipeHariValues = ["weekday", "weekend"] as const;

export const statusBookingValues = [
  "menunggu_pembayaran",
  "dibayar",
  "datang",
  "tidak_datang",
  "selesai",
  "dibatalkan",
] as const;

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  nama: varchar("nama", { length: 100 }).notNull(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: mysqlEnum("role", roleValues).notNull(),
  no_hp: varchar("no_hp", { length: 15 }),
});

export const jenisLapangan = mysqlTable("jenis_lapangan", {
  id: int("id").autoincrement().primaryKey(),
  nama: varchar("nama", { length: 50 }).notNull(),
});

export const lapangan = mysqlTable("lapangan", {
  id: int("id").autoincrement().primaryKey(),
  nama: varchar("nama", { length: 100 }).notNull(),
  jenis_id: int("jenis_id")
    .notNull()
    .references(() => jenisLapangan.id),
  gambar: varchar("gambar", { length: 255 }),
  alamat: text("alamat"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  fasilitas: json("fasilitas").$type<string[]>(),
  jam_buka: time("jam_buka").notNull(),
  jam_tutup: time("jam_tutup").notNull(),
  jam_mulai_lampu: time("jam_mulai_lampu").notNull(),
  status: mysqlEnum("status", statusLapanganValues).default("aktif").notNull(),
});

export const lapanganGallery = mysqlTable("lapangan_gallery", {
  id: int("id").autoincrement().primaryKey(),
  lapangan_id: int("lapangan_id")
    .notNull()
    .references(() => lapangan.id),
  url: varchar("url", { length: 255 }).notNull(),
});

export const tarif = mysqlTable("tarif", {
  id: int("id").autoincrement().primaryKey(),
  lapangan_id: int("lapangan_id")
    .notNull()
    .references(() => lapangan.id),
  tipe_hari: mysqlEnum("tipe_hari", tipeHariValues).notNull(),
  pakai_lampu: tinyint("pakai_lampu").notNull(),
  harga_per_jam: decimal("harga_per_jam", {
    precision: 10,
    scale: 0,
  }).notNull(),
});

export const booking = mysqlTable("booking", {
  id: int("id").autoincrement().primaryKey(),
  user_id: int("user_id")
    .notNull()
    .references(() => users.id),
  lapangan_id: int("lapangan_id")
    .notNull()
    .references(() => lapangan.id),
  tanggal: date("tanggal", { mode: "string" }).notNull(),
  jam_mulai: time("jam_mulai").notNull(),
  jam_selesai: time("jam_selesai").notNull(),
  durasi_jam: int("durasi_jam").notNull(),
  total_biaya: decimal("total_biaya", { precision: 10, scale: 0 }).notNull(),
  status: mysqlEnum("status", statusBookingValues)
    .default("menunggu_pembayaran")
    .notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const ulasan = mysqlTable("ulasan", {
  id: int("id").autoincrement().primaryKey(),
  lapangan_id: int("lapangan_id")
    .notNull()
    .references(() => lapangan.id),
  user_id: int("user_id")
    .notNull()
    .references(() => users.id),
  rating: tinyint("rating").notNull(),
  komentar: text("komentar"),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const auditLog = mysqlTable("audit_log", {
  id: int("id").autoincrement().primaryKey(),
  user_id: int("user_id")
    .notNull()
    .references(() => users.id),
  aksi: varchar("aksi", { length: 100 }).notNull(),
  booking_id: int("booking_id").references(() => booking.id),
  waktu: timestamp("waktu").defaultNow().notNull(),
});

export const lapanganRelations = relations(lapangan, ({ one, many }) => ({
  jenis: one(jenisLapangan, {
    fields: [lapangan.jenis_id],
    references: [jenisLapangan.id],
  }),
  gallery: many(lapanganGallery),
  ulasan: many(ulasan),
  tarif: many(tarif),
}));

export const ulasanRelations = relations(ulasan, ({ one }) => ({
  lapangan: one(lapangan, {
    fields: [ulasan.lapangan_id],
    references: [lapangan.id],
  }),
  user: one(users, {
    fields: [ulasan.user_id],
    references: [users.id],
  }),
}));