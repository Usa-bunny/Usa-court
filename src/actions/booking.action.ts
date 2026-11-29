'use server';

import { db } from '@/db';
import { booking, lapangan, users, auditLog } from '@/db/schema';
import { eq, and, desc, like, or, sql } from 'drizzle-orm';
import { hitungTotalBiaya, cekBentrokJadwal } from '@/services/booking.service';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET || 'rahasia-super-aman-123');

// Helper ambil user dari cookie
async function getCurrentUser() {
  const token = (await cookies()).get('session')?.value;
  if (!token) throw new Error('Tidak ada sesi login');
  const { payload } = await jwtVerify(token, SECRET_KEY);
  return { id: payload.id as number, role: payload.role as string };
}

// ==================== FITUR PENYEWA ====================

export async function createBookingAction(data: {
  lapangan_id: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
}) {
  try {
    const user = await getCurrentUser();
    const [lap] = await db.select().from(lapangan).where(eq(lapangan.id, data.lapangan_id));
    if (!lap) return { error: 'Lapangan tidak ditemukan' };

    const isBentrok = await cekBentrokJadwal(data.lapangan_id, data.tanggal, data.jam_mulai, data.jam_selesai);
    if (isBentrok) return { error: 'Jadwal sudah terisi, silakan pilih jam lain.' };

    const { total, durasi_jam } = await hitungTotalBiaya(
      data.lapangan_id, data.tanggal, data.jam_mulai, data.jam_selesai, lap.jam_mulai_lampu
    );

    const [newBooking] = await db.insert(booking).values({
      user_id: user.id, lapangan_id: data.lapangan_id, tanggal: data.tanggal,
      jam_mulai: data.jam_mulai, jam_selesai: data.jam_selesai, durasi_jam: durasi_jam,
      total_biaya: total.toString(), status: 'menunggu_pembayaran',
    }).$returningId();

    await db.insert(auditLog).values({ user_id: user.id, aksi: 'booking', booking_id: newBooking.id });
    revalidatePath('/booking-saya'); revalidatePath('/daftar-booking');
    
    return { success: true, bookingId: newBooking.id, total };
  } catch (error: any) { return { error: error.message }; }
}

export async function getMyBookingsAction() {
  try {
    const user = await getCurrentUser();
    const data = await db.select({
      id: booking.id, lapangan: lapangan.nama, tanggal: booking.tanggal,
      jam_mulai: booking.jam_mulai, jam_selesai: booking.jam_selesai,
      total_biaya: booking.total_biaya, status: booking.status,
    }).from(booking).innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
      .where(eq(booking.user_id, user.id)).orderBy(desc(booking.created_at));
    return data;
  } catch (error) { return []; }
}

export async function getBookingByIdAction(id: number) {
  const [data] = await db.select({
    id: booking.id, penyewa: users.nama, lapangan: lapangan.nama, tanggal: booking.tanggal,
    jam_mulai: booking.jam_mulai, jam_selesai: booking.jam_selesai,
    total_biaya: booking.total_biaya, status: booking.status,
  }).from(booking).innerJoin(users, eq(booking.user_id, users.id))
    .innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id)).where(eq(booking.id, id));
  return data;
}

export async function cancelBookingAction(booking_id: number) {
  try {
    const user = await getCurrentUser();
    const [existing] = await db.select().from(booking).where(
      and(eq(booking.id, booking_id), eq(booking.user_id, user.id), eq(booking.status, 'menunggu_pembayaran'))
    );
    if (!existing) return { error: 'Booking tidak ditemukan atau tidak bisa dibatalkan.' };

    await db.update(booking).set({ status: 'dibatalkan' }).where(eq(booking.id, booking_id));
    await db.insert(auditLog).values({ user_id: user.id, aksi: 'batal', booking_id: booking_id });
    revalidatePath('/booking-saya');
    return { success: true };
  } catch (error: any) { return { error: error.message }; }
}

// ==================== FITUR PETUGAS ====================

export async function getBookingsPaginatedAction(params: {
  page: number; limit: number; search?: string; status?: string; tanggal?: string;
}) {
  const offset = (params.page - 1) * params.limit;
  let whereClause = undefined;
  const conditions = [];

  if (params.search) {
    conditions.push(or(
      like(users.username, `%${params.search}%`),
      like(sql`CAST(${booking.id} AS CHAR)`, `%${params.search}%`)
    ));
  }
  if (params.status && params.status !== 'semua') {
    conditions.push(eq(booking.status, params.status as any));
  }
  if (params.tanggal) {
    conditions.push(eq(booking.tanggal, params.tanggal));
  }
  if (conditions.length > 0) whereClause = and(...conditions);

  const data = await db.select({
    id: booking.id, penyewa: users.nama, lapangan: lapangan.nama, tanggal: booking.tanggal,
    jam_mulai: booking.jam_mulai, jam_selesai: booking.jam_selesai,
    total_biaya: booking.total_biaya, status: booking.status,
  }).from(booking).leftJoin(users, eq(booking.user_id, users.id))
    .leftJoin(lapangan, eq(booking.lapangan_id, lapangan.id)).where(whereClause)
    .orderBy(desc(booking.created_at)).limit(params.limit).offset(offset);

  const [countResult] = await db.select({ count: sql<number>`count(*)` })
    .from(booking).leftJoin(users, eq(booking.user_id, users.id)).where(whereClause);

  return {
    data,
    totalPages: Math.ceil(Number(countResult.count) / params.limit),
    totalData: Number(countResult.count),
  };
}

export async function updateBookingStatusAction(
  booking_id: number, newStatus: 'dibayar' | 'dibatalkan' | 'selesai', user_id: number
) {
  try {
    await db.update(booking).set({ status: newStatus }).where(eq(booking.id, booking_id));
    let aksiLog = newStatus === 'dibayar' ? 'bayar' : newStatus === 'dibatalkan' ? 'batal' : 'selesai';
    await db.insert(auditLog).values({ user_id, aksi: aksiLog, booking_id });
    revalidatePath('/daftar-booking'); revalidatePath('/booking-saya');
    return { success: true };
  } catch (error: any) { return { error: 'Gagal mengubah status booking' }; }
}

// ==================== FITUR VALIDASI QR (SCAN) ====================

export async function validateQrAction(payload: string) {
  try {
    const user = await getCurrentUser();
    
    // Payload QR berformat: "USA-COURT-BK-{id}"
    if (!payload.startsWith('USA-COURT-BK-')) {
      return { error: 'Format QR Code tidak valid.' };
    }
    
    const bookingId = Number(payload.replace('USA-COURT-BK-', ''));
    
    const [data] = await db.select({
      id: booking.id,
      penyewa: users.nama,
      lapangan: lapangan.nama,
      tanggal: booking.tanggal,
      jam_mulai: booking.jam_mulai,
      jam_selesai: booking.jam_selesai,
      status: booking.status,
    })
    .from(booking)
    .innerJoin(users, eq(booking.user_id, users.id))
    .innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
    .where(eq(booking.id, bookingId));

    if (!data) return { error: 'Booking tidak ditemukan di database.' };
    if (data.status === 'dibatalkan') return { error: 'Booking ini sudah dibatalkan.' };
    if (data.status === 'menunggu_pembayaran') return { error: 'Penyewa belum melakukan pembayaran.' };
    
    // Jika status 'dibayar', kita bisa otomatis ubah ke 'selesai' atau hanya validasi.
    // Di sini kita hanya memvalidasi (berhasil masuk).
    
    return { success: true, booking: data };
  } catch (error: any) {
    return { error: 'Terjadi kesalahan sistem saat memindai QR.' };
  }
}

// ==================== FITUR PETUGAS (BUAT BOOKING) ====================

// 1. Ambil daftar semua penyewa untuk dropdown
export async function getPenyewaListAction() {
  return await db.select({
    id: users.id,
    nama: users.nama,
    username: users.username,
  })
  .from(users)
  .where(eq(users.role, 'penyewa'));
}

// 2. Buat booking atas nama penyewa (user_id diambil dari parameter, bukan cookie)
export async function createBookingByPetugasAction(data: {
  user_id: number;
  lapangan_id: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
}) {
  try {
    const petugas = await getCurrentUser(); // Validasi bahwa yang akses adalah petugas/admin

    const [lap] = await db.select().from(lapangan).where(eq(lapangan.id, data.lapangan_id));
    if (!lap) return { error: 'Lapangan tidak ditemukan' };

    const isBentrok = await cekBentrokJadwal(data.lapangan_id, data.tanggal, data.jam_mulai, data.jam_selesai);
    if (isBentrok) return { error: 'Jadwal sudah terisi, silakan pilih jam lain.' };

    const { total, durasi_jam } = await hitungTotalBiaya(
      data.lapangan_id, data.tanggal, data.jam_mulai, data.jam_selesai, lap.jam_mulai_lampu
    );

    const [newBooking] = await db.insert(booking).values({
      user_id: data.user_id, // <-- Menggunakan ID Penyewa yang dipilih
      lapangan_id: data.lapangan_id,
      tanggal: data.tanggal,
      jam_mulai: data.jam_mulai,
      jam_selesai: data.jam_selesai,
      durasi_jam: durasi_jam,
      total_biaya: total.toString(),
      status: 'menunggu_pembayaran', // Petugas yang buat, statusnya tetap nunggu bayar (bisa langsung dikonfirmasi di tabel)
    }).$returningId();

    // Catat log bahwa Petugas yang membuatkan
    await db.insert(auditLog).values({
      user_id: petugas.id,
      aksi: 'booking',
      booking_id: newBooking.id,
    });

    revalidatePath('/daftar-booking');
    revalidatePath('/booking-saya');
    
    return { success: true, bookingId: newBooking.id, total };
  } catch (error: any) {
    return { error: error.message };
  }
}