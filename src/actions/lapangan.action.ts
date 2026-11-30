'use server';

import { revalidatePath } from 'next/cache';
import { uploadImage, deleteImage } from '@/services/cloudinary.service';
import { getLapangan, getAllLapanganAktif, createLapangan, deleteLapangan, updateLapangan } from '@/services/lapangan.service';
import { ActionResponse } from '@/types/api';
import { db } from '@/db';
import { lapangan } from '@/db/schema';
import { eq } from 'drizzle-orm';

function formatTime(timeStr: string) {
  if (!timeStr) return '00:00:00';
  return timeStr.length === 5 ? `${timeStr}:00` : timeStr;
}

export async function createLapanganAction(formData: FormData): Promise<ActionResponse<null>> {
  try {
    const nama = formData.get('nama') as string;
    const jenis_id = Number(formData.get('jenis_id'));
    const jam_buka = formatTime(formData.get('jam_buka') as string);
    const jam_tutup = formatTime(formData.get('jam_tutup') as string);
    const jam_mulai_lampu = formatTime(formData.get('jam_mulai_lampu') as string);
    const file = formData.get('gambar') as File;

    if (!file || file.size === 0) {
      return { success: false, error: 'Gambar wajib diunggah.' };
    }

    const gambarUrl = await uploadImage(file);

    await createLapangan({
      nama, jenis_id, gambar: gambarUrl, jam_buka, jam_tutup, jam_mulai_lampu, status: 'aktif',
    });

    revalidatePath('/kelola-lapangan');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== CREATE LAPANGAN FATAL ERROR ===", error);
    return { success: false, error: error.message || 'Gagal menambah lapangan.' };
  }
}

export async function updateLapanganAction(id: number, formData: FormData): Promise<ActionResponse<null>> {
  try {
    const nama = formData.get('nama') as string;
    const jenis_id = Number(formData.get('jenis_id'));
    const jam_buka = formatTime(formData.get('jam_buka') as string);
    const jam_tutup = formatTime(formData.get('jam_tutup') as string);
    const jam_mulai_lampu = formatTime(formData.get('jam_mulai_lampu') as string);
    const file = formData.get('gambar') as File;
    const gambar_lama = formData.get('gambar_lama') as string;

    let gambarUrl = gambar_lama;

    if (file && file.size > 0) {
      gambarUrl = await uploadImage(file);
      if (gambar_lama) {
        await deleteImage(gambar_lama);
      }
    }

    await updateLapangan(id, {
      nama, jenis_id, gambar: gambarUrl, jam_buka, jam_tutup, jam_mulai_lampu
    });

    revalidatePath('/kelola-lapangan');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== UPDATE LAPANGAN FATAL ERROR ===", error);
    return { success: false, error: error.message || 'Gagal mengubah lapangan.' };
  }
}

export async function getLapanganAction() {
  try {
    const data = await getLapangan();
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil data lapangan' };
  }
}

export async function getAllLapanganAktifAction() {
  try {
    const data = await getAllLapanganAktif();
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil data lapangan aktif' };
  }
}

export async function deleteLapanganAction(id: number): Promise<ActionResponse<null>> {
  try {
    const [lap] = await db.select().from(lapangan).where(eq(lapangan.id, id));
    
    if (lap && lap.gambar) {
      await deleteImage(lap.gambar);
    }

    await deleteLapangan(id);
    revalidatePath('/kelola-lapangan');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== DELETE LAPANGAN ERROR ===", error);
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.cause?.code === 'ER_ROW_IS_REFERENCED_2') {
      return { success: false, error: 'Lapangan tidak bisa dihapus karena sudah memiliki riwayat booking.' };
    }
    return { success: false, error: 'Gagal menghapus lapangan.' };
  }
}