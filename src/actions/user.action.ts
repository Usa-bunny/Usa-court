'use server';

import { getSessionUser } from '@/lib/session';
import { getUsers, createUser, updateUser, deleteUser } from '@/services/user.service';
import { revalidatePath } from 'next/cache';
import { ActionResponse } from '@/types/api';

export async function getUsersAction() {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };
    const data = await getUsers();
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil data user' };
  }
}

export async function createUserAction(formData: FormData): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };

    await createUser({
      nama: formData.get('nama') as string,
      username: formData.get('username') as string,
      password: formData.get('password') as string,
      role: formData.get('role') as any,
      no_hp: formData.get('no_hp') as string,
    });
    revalidatePath('/user');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== CREATE USER ERROR ===", error);
    return { success: false, error: 'Gagal membuat user. Username mungkin sudah dipakai.' };
  }
}

export async function updateUserAction(id: number, formData: FormData): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };

    await updateUser(id, {
      nama: formData.get('nama') as string,
      username: formData.get('username') as string,
      password: formData.get('password') as string,
      role: formData.get('role') as any,
      no_hp: formData.get('no_hp') as string,
    });
    revalidatePath('/user');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== UPDATE USER ERROR ===", error);
    return { success: false, error: 'Gagal memperbarui user.' };
  }
}

export async function deleteUserAction(id: number): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    if (user.role !== 'admin') return { success: false, error: 'Akses ditolak' };
    
    await deleteUser(id);
    revalidatePath('/user');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== DELETE USER ERROR ===", error);
    
    const isForeignKeyError = 
      error?.cause?.code === 'ER_ROW_IS_REFERENCED_2' || 
      error?.cause?.errno === 1451 ||
      error?.code === 'ER_ROW_IS_REFERENCED_2' ||
      error?.message?.includes('foreign key constraint');

    if (isForeignKeyError) {
      return { success: false, error: 'User tidak dapat dihapus karena sudah memiliki riwayat booking lapangan.' };
    }
    
    return { success: false, error: 'Gagal menghapus user.' };
  }
}