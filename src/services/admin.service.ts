import { db } from '@/db';
import { booking, auditLog, users } from '@/db/schema';
import { and, between, eq, desc, sql } from 'drizzle-orm';

export async function getRekapPendapatan(startDate: string, endDate: string) {
  return await db.select({
    lapangan_id: booking.lapangan_id,
    total_pendapatan: sql<number>`SUM(${booking.total_biaya})`.mapWith(Number),
  })
  .from(booking)
  .where(
    and(
      between(booking.tanggal, startDate, endDate),
      eq(booking.status, 'selesai')
    )
  )
  .groupBy(booking.lapangan_id);
}

export async function getAuditLogsPaginated(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db.select({
    id: auditLog.id,
    user: users.username,
    aksi: auditLog.aksi,
    waktu: auditLog.waktu,
  })
  .from(auditLog)
  .innerJoin(users, eq(auditLog.user_id, users.id))
  .orderBy(desc(auditLog.waktu))
  .limit(limit)
  .offset(offset);

  const [count] = await db.select({ count: sql<number>`count(*)` }).from(auditLog);
  
  return { data, totalPages: Math.ceil(Number(count.count) / limit) };
}