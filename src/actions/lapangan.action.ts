'use server';

import { revalidatePath } from 'next/cache';
import { uploadImage } from '@/services/cloudinary.service';
import { getLapangan, getAllLapanganAktif, createLapangan, deleteLapangan } from '@/services/lapangan.service';
import { ActionResponse } from '@/types/api';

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

export async function createLapanganAction(formData: FormData): Promise<ActionResponse<null>> {
  try {
    const nama = formData.get('nama') as string;
    const jenis_id = Number(formData.get('jenis_id'));
    const jam_buka = formData.get('jam_buka') as string;
    const jam_tutup = formData.get('jam_tutup') as string;
    const jam_mulai_lampu = formData.get('jam_mulai_lampu') as string;
    const file = formData.get('gambar') as File;

    if (!file || file.size === 0) return { success: false, error: 'Gambar wajib diunggah' };

    const gambarUrl = await uploadImage(file);

    await createLapangan({
      nama, jenis_id, gambar: gambarUrl, jam_buka, jam_tutup, jam_mulai_lampu, status: 'aktif',
    });

    revalidatePath('/kelola-lapangan');
    return { success: true, data: null };
  } catch (error: any) {
    return { success: false, error: error.message || 'Gagal menambah lapangan' };
  }
}

export async function deleteLapanganAction(id: number): Promise<ActionResponse<null>> {
  try {
    await deleteLapangan(id);
    revalidatePath('/kelola-lapangan');
    return { success: true, data: null };
  } catch {
    return { success: false, error: 'Gagal menghapus lapangan.' };
  }
}