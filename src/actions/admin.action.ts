'use server';

import { db } from '@/db';
import { booking, lapangan, users, auditLog } from '@/db/schema';
import { eq, and, gte, lte, inArray, desc, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { revalidatePath } from 'next/cache';

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET || 'rahasia-super-aman-123');

// Helper untuk Admin
async function getAdminUser() {
  const token = (await cookies()).get('session')?.value;
  if (!token) throw new Error('Tidak ada sesi login');
  const { payload } = await jwtVerify(token, SECRET_KEY);
  return { id: payload.id as number, role: payload.role as string };
}

// ==================== REKAP PENDAPATAN ====================

export async function getRekapPendapatanAction(startDate: string, endDate: string) {
  // Hitung total pendapatan per lapangan pada rentang tanggal tertentu
  // Hanya hitung yang statusnya 'dibayar' atau 'selesai'
  const data = await db.select({
    lapangan_id: lapangan.id,
    nama_lapangan: lapangan.nama,
    total_pendapatan: sql<number>`SUM(${booking.total_biaya})`.mapWith(Number),
    jumlah_booking: sql<number>`COUNT(${booking.id})`.mapWith(Number),
  })
  .from(booking)
  .innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
  .where(
    and(
      inArray(booking.status, ['dibayar', 'selesai']),
      gte(booking.tanggal, startDate),
      lte(booking.tanggal, endDate)
    )
  )
  .groupBy(lapangan.id, lapangan.nama);

  return data;
}

export async function logExportAction() {
  try {
    const admin = await getAdminUser();
    await db.insert(auditLog).values({
      user_id: admin.id,
      aksi: 'ekspor',
    });
    return { success: true };
  } catch (error) {
    return { error: 'Gagal mencatat log ekspor' };
  }
}

// ==================== AUDIT LOG ====================

export async function getAuditLogsPaginatedAction(params: { page: number; limit: number }) {
  const offset = (params.page - 1) * params.limit;

  const data = await db.select({
    id: auditLog.id,
    waktu: auditLog.waktu,
    username: users.username,
    role: users.role,
    aksi: auditLog.aksi,
    booking_id: auditLog.booking_id,
  })
  .from(auditLog)
  .leftJoin(users, eq(auditLog.user_id, users.id))
  .orderBy(desc(auditLog.waktu))
  .limit(params.limit)
  .offset(offset);

  const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(auditLog);

  return {
    data,
    totalPages: Math.ceil(Number(countResult.count) / params.limit),
    totalData: Number(countResult.count),
  };
}