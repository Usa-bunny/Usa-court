import { db } from '@/db';
import { lapangan, jenisLapangan, booking, tarif, lapanganGallery, ulasan, users } from '@/db/schema';
import { eq, and, inArray, desc } from 'drizzle-orm';

export async function getDetailLapangan(lapangan_id: number) {
  const [data] = await db.select({
    id: lapangan.id,
    nama: lapangan.nama,
    jenis: jenisLapangan.nama,
    gambar: lapangan.gambar,
    alamat: lapangan.alamat,
    latitude: lapangan.latitude,
    longitude: lapangan.longitude,
    fasilitas: lapangan.fasilitas,
    jam_buka: lapangan.jam_buka,
    jam_tutup: lapangan.jam_tutup,
    jam_mulai_lampu: lapangan.jam_mulai_lampu,
  })
  .from(lapangan)
  .innerJoin(jenisLapangan, eq(lapangan.jenis_id, jenisLapangan.id))
  .where(eq(lapangan.id, lapangan_id));

  if (!data) return null;

  const tarifLapangan = await db.select().from(tarif).where(eq(tarif.lapangan_id, lapangan_id));
  
  const gallery = await db.select().from(lapanganGallery).where(eq(lapanganGallery.lapangan_id, lapangan_id));
  
  const reviews = await db.select({
    id: ulasan.id,
    user_id: ulasan.user_id,
    nama: users.nama,
    rating: ulasan.rating,
    komentar: ulasan.komentar,
    created_at: ulasan.created_at,
  })
  .from(ulasan)
  .innerJoin(users, eq(ulasan.user_id, users.id))
  .where(eq(ulasan.lapangan_id, lapangan_id))
  .orderBy(desc(ulasan.created_at));

  return { ...data, tarif: tarifLapangan, gallery, reviews };
}

export async function getJadwalTerisi(lapangan_id: number, tanggal: string) {
  return await db.select({
    jam_mulai: booking.jam_mulai,
    jam_selesai: booking.jam_selesai,
  })
  .from(booking)
  .where(
    and(
      eq(booking.lapangan_id, lapangan_id),
      eq(booking.tanggal, tanggal),
      inArray(booking.status, ['menunggu_pembayaran', 'dibayar'])
    )
  );
}