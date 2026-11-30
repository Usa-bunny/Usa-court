import { db } from '@/db';
import { booking, auditLog, users, lapangan } from '@/db/schema';
import { and, between, eq, desc, sql, inArray } from 'drizzle-orm';

export async function getRekapPendapatan(startDate: string, endDate: string) {
  return await db.select({
    lapangan_id: lapangan.id,
    nama_lapangan: lapangan.nama,
    jumlah_booking: sql<number>`COUNT(${booking.id})`.mapWith(Number),
    total_pendapatan: sql<number>`SUM(${booking.total_biaya})`.mapWith(Number),
  })
  .from(booking)
  .innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
  .where(
    and(
      between(booking.tanggal, startDate, endDate),
      inArray(booking.status, ['dibayar', 'datang', 'selesai'])
    )
  )
  .groupBy(lapangan.id, lapangan.nama);
}

export async function getAuditLogsPaginated(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db.select({
    id: auditLog.id,
    username: users.username,
    role: users.role,
    aksi: auditLog.aksi,
    booking_id: auditLog.booking_id,
    waktu: auditLog.waktu,
  })
  .from(auditLog)
  .innerJoin(users, eq(auditLog.user_id, users.id))
  .orderBy(desc(auditLog.waktu))
  .limit(limit)
  .offset(offset);

  const [count] = await db.select({ count: sql<number>`count(*)`.mapWith(Number) }).from(auditLog);
  
  return { 
    data, 
    totalPages: Math.ceil(count.count / limit),
    totalData: count.count
  };
}