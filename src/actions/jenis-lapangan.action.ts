'use server';

import { revalidatePath } from 'next/cache';
import { getJenisWithCount, createJenis, updateJenis, deleteJenis } from '@/services/jenis-lapangan.service';
import { ActionResponse } from '@/types/api';

export async function getJenisWithCountAction() {
  try {
    const data = await getJenisWithCount();
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil data jenis lapangan' };
  }
}

export async function createJenisAction(nama: string): Promise<ActionResponse<null>> {
  try {
    await createJenis(nama);
    revalidatePath('/jenis-lapangan');
    return { success: true, data: null };
  } catch {
    return { success: false, error: 'Gagal menambah jenis lapangan.' };
  }
}

export async function updateJenisAction(id: number, nama: string): Promise<ActionResponse<null>> {
  try {
    await updateJenis(id, nama);
    revalidatePath('/jenis-lapangan');
    return { success: true, data: null };
  } catch {
    return { success: false, error: 'Gagal mengubah jenis lapangan.' };
  }
}

export async function deleteJenisAction(id: number): Promise<ActionResponse<null>> {
  try {
    await deleteJenis(id);
    revalidatePath('/jenis-lapangan');
    return { success: true, data: null };
  } catch (error: any) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return { success: false, error: 'Jenis ini sedang digunakan oleh lapangan.' };
    }
    return { success: false, error: 'Gagal menghapus jenis lapangan.' };
  }
}