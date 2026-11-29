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
import { hashPassword } from "@/services/auth.service";
import { decryptQrPayload, encryptQrPayload } from "@/lib/qr-crypto";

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
  newStatus: "dibayar" | "datang" | "tidak_datang" | "selesai" | "dibatalkan",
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
          : newStatus;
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
  user_id?: number;
  nama_walkin?: string;
  no_hp_walkin?: string;
  lapangan_id: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  status_pembayaran: "dibayar" | "menunggu_pembayaran";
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
    if (isBentrok) return { success: false, error: "Jadwal sudah terisi." };

    const { total, durasi_jam } = await hitungTotalBiaya(
      data.lapangan_id,
      data.tanggal,
      data.jam_mulai,
      data.jam_selesai,
      lap.jam_mulai_lampu,
    );

    let finalUserId = data.user_id;

    if (!finalUserId && data.nama_walkin) {
      const randomUsername = `walkin_${Date.now()}`;
      const dummyPassword = await hashPassword(randomUsername);
      const [newUser] = await db
        .insert(users)
        .values({
          nama: data.nama_walkin,
          username: randomUsername,
          password: dummyPassword,
          role: "penyewa",
          no_hp: data.no_hp_walkin || "-",
        })
        .$returningId();
      finalUserId = newUser.id;
    }

    if (!finalUserId)
      return { success: false, error: "Data penyewa tidak valid." };

    const [newBooking] = await db
      .insert(booking)
      .values({
        user_id: finalUserId,
        lapangan_id: data.lapangan_id,
        tanggal: data.tanggal,
        jam_mulai: data.jam_mulai,
        jam_selesai: data.jam_selesai,
        durasi_jam: durasi_jam,
        total_biaya: total.toString(),
        status: data.status_pembayaran,
      })
      .$returningId();

    await db.insert(auditLog).values({
      user_id: petugas.id,
      aksi: data.status_pembayaran === "dibayar" ? "bayar" : "booking",
      booking_id: newBooking.id,
    });

    revalidatePath("/daftar-booking");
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

    const qrToken = await encryptQrPayload(data.id, data.tanggal);

    return { success: true, data: { ...data, qrToken } };
  } catch {
    return { success: false, error: "Gagal mengambil detail booking" };
  }
}

export async function createWalkInUserAction(
  nama: string,
  no_hp: string,
): Promise<ActionResponse<{ id: number }>> {
  try {
    const petugas = await getSessionUser();
    if (petugas.role !== "petugas" && petugas.role !== "admin") {
      return { success: false, error: "Akses ditolak" };
    }

    const randomUsername = `walkin_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const dummyPassword = await hashPassword(randomUsername);

    const [newUser] = await db
      .insert(users)
      .values({
        nama,
        username: randomUsername,
        password: dummyPassword,
        role: "penyewa",
        no_hp,
      })
      .$returningId();

    return { success: true, data: { id: newUser.id } };
  } catch {
    return { success: false, error: "Gagal membuat akun walk-in" };
  }
}

export async function validateQrAction(
  payload: string,
): Promise<ActionResponse<any>> {
  try {
    const petugas = await getSessionUser();
    if (petugas.role !== "petugas" && petugas.role !== "admin") {
      return { success: false, error: "Akses ditolak" };
    }

    let bookingId: number | null = null;

    if (payload.startsWith("USA-COURT-BK-")) {
      bookingId = Number(payload.replace("USA-COURT-BK-", ""));
    } else {
      try {
        const decoded = await decryptQrPayload(payload);
        bookingId = decoded.bookingId;
      } catch (err) {
        return {
          success: false,
          error: "QR Code tidak valid atau sudah kedaluwarsa.",
        };
      }
    }

    if (!bookingId)
      return { success: false, error: "Format QR Code tidak dikenali." };

    const [data] = await db
      .select({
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

    if (!data)
      return { success: false, error: "Booking tidak ditemukan di database." };
    if (data.status === "dibatalkan" || data.status === "tidak_datang") {
      return {
        success: false,
        error: `Booking ini berstatus ${data.status.replace("_", " ")}.`,
      };
    }
    if (data.status === "menunggu_pembayaran") {
      return { success: false, error: "Penyewa belum melakukan pembayaran." };
    }

    if (data.status === "dibayar") {
      await db
        .update(booking)
        .set({ status: "datang" })
        .where(eq(booking.id, data.id));
      await db
        .insert(auditLog)
        .values({ user_id: petugas.id, aksi: "datang", booking_id: data.id });
      revalidatePath("/daftar-booking");
      return {
        success: true,
        data: {
          ...data,
          status: "datang",
          info: "Kehadiran berhasil dicatat.",
        },
      };
    }

    if (data.status === "datang") {
      return {
        success: true,
        data: {
          ...data,
          status: "datang",
          info: "Penyewa ini sudah discan sebelumnya.",
        },
      };
    }

    return { success: true, data };
  } catch (error: any) {
    return {
      success: false,
      error: "Terjadi kesalahan sistem saat memvalidasi QR.",
    };
  }
}
