import { db } from '@/db';
import { tarif, booking, users, lapangan } from '@/db/schema';
import { eq, and, ne, lt, gt, inArray, desc, like, or, sql } from 'drizzle-orm';

export async function hitungTotalBiaya(
  lapangan_id: number,
  tanggal: string,
  jam_mulai: string,
  jam_selesai: string,
  jam_mulai_lampu: string
) {
  const tarifLapangan = await db.select().from(tarif).where(eq(tarif.lapangan_id, lapangan_id));
  if (tarifLapangan.length === 0) throw new Error('Tarif lapangan belum disetting');

  const dateObj = new Date(tanggal);
  const dayOfWeek = dateObj.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const tipeHari = isWeekend ? 'weekend' : 'weekday';

  const startHour = parseInt(jam_mulai.split(':')[0]);
  const endHour = parseInt(jam_selesai.split(':')[0]);
  const lampuHour = parseInt(jam_mulai_lampu.split(':')[0]);

  let total = 0;

  for (let i = startHour; i < endHour; i++) {
    const isMalam = i >= lampuHour;
    const pakaiLampu = isMalam ? 1 : 0;
    const tarifSesuai = tarifLapangan.find(
      (t) => t.tipe_hari === tipeHari && t.pakai_lampu === pakaiLampu
    );
    if (tarifSesuai) total += Number(tarifSesuai.harga_per_jam);
  }

  return { total, durasi_jam: endHour - startHour, tipe_hari: tipeHari };
}

export async function cekBentrokJadwal(
  lapangan_id: number,
  tanggal: string,
  jam_mulai: string,
  jam_selesai: string,
  excludeBookingId?: number
) {
  const kondisi = and(
    eq(booking.lapangan_id, lapangan_id),
    eq(booking.tanggal, tanggal),
    inArray(booking.status, ['menunggu_pembayaran', 'dibayar']),
    lt(booking.jam_mulai, jam_selesai),
    gt(booking.jam_selesai, jam_mulai)
  );

  const finalKondisi = excludeBookingId ? and(kondisi, ne(booking.id, excludeBookingId)) : kondisi;
  const bentrok = await db.select().from(booking).where(finalKondisi);
  return bentrok.length > 0;
}

export async function getMyBookings(userId: number) {
  return await db.select({
    id: booking.id, 
    lapangan: lapangan.nama, 
    tanggal: booking.tanggal,
    jam_mulai: booking.jam_mulai, 
    jam_selesai: booking.jam_selesai,
    total_biaya: booking.total_biaya, 
    status: booking.status,
  })
  .from(booking)
  .innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
  .where(eq(booking.user_id, userId))
  .orderBy(desc(booking.created_at));
}

export async function cancelBooking(userId: number, bookingId: number) {
  const [existing] = await db.select().from(booking).where(
    and(
      eq(booking.id, bookingId), 
      eq(booking.user_id, userId), 
      eq(booking.status, 'menunggu_pembayaran')
    )
  );
  
  if (!existing) throw new Error('Booking tidak ditemukan atau tidak bisa dibatalkan.');
  
  await db.update(booking).set({ status: 'dibatalkan' }).where(eq(booking.id, bookingId));
  return existing;
}

export async function getPenyewaList() {
  return await db.select({
    id: users.id,
    nama: users.nama,
    username: users.username,
  })
  .from(users)
  .where(eq(users.role, 'penyewa'));
}

export async function getBookingList(params: {
  page: number; limit: number; search?: string; status?: string; tanggal?: string;
}) {
  const offset = (params.page - 1) * params.limit;
  const conditions = [];

  if (params.search) {
    conditions.push(or(
      like(sql`CAST(${booking.id} AS CHAR)`, `%${params.search}%`),
      like(sql`CAST(${users.nama} AS CHAR)`, `%${params.search}%`)
    ));
  }
  if (params.status && params.status !== 'semua') {
    conditions.push(eq(booking.status, params.status as any));
  }
  if (params.tanggal) {
    conditions.push(eq(booking.tanggal, params.tanggal));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const data = await db.select({
    id: booking.id, 
    penyewa: users.nama, 
    lapangan: lapangan.nama, 
    tanggal: booking.tanggal,
    jam_mulai: booking.jam_mulai, 
    jam_selesai: booking.jam_selesai,
    total_biaya: booking.total_biaya, 
    status: booking.status,
  })
  .from(booking)
  .leftJoin(users, eq(booking.user_id, users.id))
  .leftJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
  .where(whereClause)
  .orderBy(desc(booking.created_at))
  .limit(params.limit)
  .offset(offset);

  const [countResult] = await db.select({ count: sql<number>`count(*)` })
    .from(booking)
    .leftJoin(users, eq(booking.user_id, users.id))
    .where(whereClause);

  return {
    data,
    totalPages: Math.ceil(Number(countResult.count) / params.limit),
    totalData: Number(countResult.count),
  };
}