import { db } from '@/db';
import { jenisLapangan, lapangan } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function getJenisWithCount() {
  return await db.select({
    id: jenisLapangan.id,
    nama: jenisLapangan.nama,
    jumlah_lapangan: sql<number>`COUNT(${lapangan.id})`.mapWith(Number),
  })
  .from(jenisLapangan)
  .leftJoin(lapangan, eq(jenisLapangan.id, lapangan.jenis_id))
  .groupBy(jenisLapangan.id, jenisLapangan.nama);
}

export async function createJenis(nama: string) {
  await db.insert(jenisLapangan).values({ nama });
}

export async function updateJenis(id: number, nama: string) {
  await db.update(jenisLapangan).set({ nama }).where(eq(jenisLapangan.id, id));
}

export async function deleteJenis(id: number) {
  await db.delete(jenisLapangan).where(eq(jenisLapangan.id, id));
}