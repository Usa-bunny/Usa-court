import { db } from '@/db';
import { lapangan, jenisLapangan, lapanganGallery } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function getLapangan() {
  const lapanganList = await db.select({
    id: lapangan.id,
    nama: lapangan.nama,
    jenis_id: lapangan.jenis_id,
    jenis_nama: jenisLapangan.nama,
    gambar: lapangan.gambar,
    alamat: lapangan.alamat,
    latitude: lapangan.latitude,
    longitude: lapangan.longitude,
    fasilitas: lapangan.fasilitas,
    jam_buka: lapangan.jam_buka,
    jam_tutup: lapangan.jam_tutup,
    jam_mulai_lampu: lapangan.jam_mulai_lampu,
    status: lapangan.status,
  })
  .from(lapangan)
  .leftJoin(jenisLapangan, eq(lapangan.jenis_id, jenisLapangan.id));

  const galleries = await db.select().from(lapanganGallery);

  return lapanganList.map((lap) => ({
    ...lap,
    gallery: galleries.filter((g) => g.lapangan_id === lap.id),
  }));
}

export async function getAllLapanganAktif() {
  return await db.select({
    id: lapangan.id,
    nama: lapangan.nama,
    jenis_nama: jenisLapangan.nama,
    gambar: lapangan.gambar,
    jam_buka: lapangan.jam_buka,
    jam_tutup: lapangan.jam_tutup,
  })
  .from(lapangan)
  .innerJoin(jenisLapangan, eq(lapangan.jenis_id, jenisLapangan.id))
  .where(eq(lapangan.status, 'aktif'));
}

export async function createLapangan(data: typeof lapangan.$inferInsert) {
  await db.insert(lapangan).values(data);
}

export async function deleteLapangan(id: number) {
  await db.delete(lapangan).where(eq(lapangan.id, id));
}

export async function updateLapangan(id: number, data: Partial<typeof lapangan.$inferInsert>) {
  await db.update(lapangan).set(data).where(eq(lapangan.id, id));
}