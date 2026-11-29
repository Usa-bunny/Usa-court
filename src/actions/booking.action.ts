"use server";

import { db } from "@/db";
import { booking, lapangan, auditLog, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  hitungTotalBiaya,
  cekBentrokJadwal,
  getBookingList,
  getMyBookings,
  cancelBooking,
  getPenyewaList,
} from "@/services/booking.service";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { ActionResponse } from "@/types/api";

export async function createBookingAction(data: {
  lapangan_id: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
}): Promise<ActionResponse<{ bookingId: number; total: number }>> {
  try {
    const user = await getSessionUser();
    const [lap] = await db
      .select()
      .from(lapangan)
      .where(eq(lapangan.id, data.lapangan_id));
    if (!lap) return { success: false, error: "Lapangan tidak ditemukan" };

    const isBentrok = await cekBentrokJadwal(
      data.lapangan_id,
      data.tanggal,
      data.jam_mulai,
      data.jam_selesai,
    );
    if (isBentrok)
      return {
        success: false,
        error: "Jadwal sudah terisi, silakan pilih jam lain.",
      };

    const { total, durasi_jam } = await hitungTotalBiaya(
      data.lapangan_id,
      data.tanggal,
      data.jam_mulai,
      data.jam_selesai,
      lap.jam_mulai_lampu,
    );

    const [newBooking] = await db
      .insert(booking)
      .values({
        user_id: user.id,
        lapangan_id: data.lapangan_id,
        tanggal: data.tanggal,
        jam_mulai: data.jam_mulai,
        jam_selesai: data.jam_selesai,
        durasi_jam: durasi_jam,
        total_biaya: total.toString(),
        status: "menunggu_pembayaran",
      })
      .$returningId();

    await db
      .insert(auditLog)
      .values({ user_id: user.id, aksi: "booking", booking_id: newBooking.id });
    revalidatePath("/booking-saya");
    revalidatePath("/daftar-booking");

    return { success: true, data: { bookingId: newBooking.id, total } };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal membuat booking" };
  }
}

export async function getMyBookingsAction() {
  try {
    const user = await getSessionUser();
    const data = await getMyBookings(user.id);
    return { success: true, data };
  } catch {
    return { success: false, error: "Gagal mengambil data booking" };
  }
}

export async function cancelBookingAction(
  booking_id: number,
): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    await cancelBooking(user.id, booking_id);
    await db
      .insert(auditLog)
      .values({ user_id: user.id, aksi: "batal", booking_id });
    revalidatePath("/booking-saya");
    return { success: true, data: null };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal membatalkan booking",
    };
  }
}

export async function getBookingsPaginatedAction(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  tanggal?: string;
}) {
  try {
    const result = await getBookingList(params);
    return { success: true, data: result };
  } catch {
    return { success: false, error: "Gagal mengambil data booking" };
  }
}

export async function updateBookingStatusAction(
  booking_id: number,
  newStatus: "dibayar" | "dibatalkan" | "selesai",
): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    await db
      .update(booking)
      .set({ status: newStatus })
      .where(eq(booking.id, booking_id));

    const aksiLog =
      newStatus === "dibayar"
        ? "bayar"
        : newStatus === "dibatalkan"
          ? "batal"
          : "selesai";
    await db
      .insert(auditLog)
      .values({ user_id: user.id, aksi: aksiLog, booking_id });

    revalidatePath("/daftar-booking");
    revalidatePath("/booking-saya");
    return { success: true, data: null };
  } catch {
    return { success: false, error: "Gagal mengubah status booking" };
  }
}

export async function getPenyewaListAction() {
  try {
    const data = await getPenyewaList();
    return { success: true, data };
  } catch {
    return { success: false, error: "Gagal mengambil data penyewa" };
  }
}

export async function createBookingByPetugasAction(data: {
  user_id: number;
  lapangan_id: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
}): Promise<ActionResponse<{ bookingId: number; total: number }>> {
  try {
    const petugas = await getSessionUser();
    const [lap] = await db
      .select()
      .from(lapangan)
      .where(eq(lapangan.id, data.lapangan_id));
    if (!lap) return { success: false, error: "Lapangan tidak ditemukan" };

    const isBentrok = await cekBentrokJadwal(
      data.lapangan_id,
      data.tanggal,
      data.jam_mulai,
      data.jam_selesai,
    );
    if (isBentrok)
      return {
        success: false,
        error: "Jadwal sudah terisi, silakan pilih jam lain.",
      };

    const { total, durasi_jam } = await hitungTotalBiaya(
      data.lapangan_id,
      data.tanggal,
      data.jam_mulai,
      data.jam_selesai,
      lap.jam_mulai_lampu,
    );

    const [newBooking] = await db
      .insert(booking)
      .values({
        user_id: data.user_id,
        lapangan_id: data.lapangan_id,
        tanggal: data.tanggal,
        jam_mulai: data.jam_mulai,
        jam_selesai: data.jam_selesai,
        durasi_jam: durasi_jam,
        total_biaya: total.toString(),
        status: "menunggu_pembayaran",
      })
      .$returningId();

    await db.insert(auditLog).values({
      user_id: petugas.id,
      aksi: "booking",
      booking_id: newBooking.id,
    });

    revalidatePath("/daftar-booking");
    revalidatePath("/booking-saya");

    return { success: true, data: { bookingId: newBooking.id, total } };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal membuat booking" };
  }
}

export async function getBookingByIdAction(
  id: number,
): Promise<ActionResponse<any>> {
  try {
    const [data] = await db
      .select({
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
      .innerJoin(users, eq(booking.user_id, users.id))
      .innerJoin(lapangan, eq(booking.lapangan_id, lapangan.id))
      .where(eq(booking.id, id));

    if (!data) return { success: false, error: "Booking tidak ditemukan" };
    return { success: true, data };
  } catch {
    return { success: false, error: "Gagal mengambil detail booking" };
  }
}
