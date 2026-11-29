'use server';

import { db } from '@/db';
import { auditLog, booking, users } from '@/db/schema';
import { and, between, eq, desc, sql } from 'drizzle-orm';
import { getSessionUser } from '@/lib/session';
import { ActionResponse } from '@/types/api';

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

export async function getRekapPendapatanAction(startDate: string, endDate: string) {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };
    
    const data = await getRekapPendapatan(startDate, endDate);
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil rekap' };
  }
}

export async function getAuditLogsPaginatedAction(params: { page: number; limit: number }) {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };

    const data = await getAuditLogsPaginated(params.page, params.limit);
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil audit log' };
  }
}

export async function logExportAction(): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    await db.insert(auditLog).values({ user_id: user.id, aksi: 'ekspor' });
    return { success: true, data: null };
  } catch {
    return { success: false, error: 'Gagal mencatat log ekspor' };
  }
}