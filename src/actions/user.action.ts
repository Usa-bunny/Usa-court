'use server';

import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function getUsersAction() {
  return await db.select({
    id: users.id,
    nama: users.nama,
    username: users.username,
    role: users.role,
    no_hp: users.no_hp,
  }).from(users);
}

export async function createUserAction(formData: FormData) {
  try {
    const nama = formData.get('nama') as string;
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as 'admin' | 'petugas' | 'penyewa';
    const no_hp = formData.get('no_hp') as string;

    const hashed = await bcrypt.hash(password, 10);
    await db.insert(users).values({ nama, username, password: hashed, role, no_hp });
    
    revalidatePath('/user');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') return { error: 'Username sudah digunakan.' };
    return { error: 'Gagal menambah user.' };
  }
}

export async function updateUserAction(id: number, formData: FormData) {
  try {
    const nama = formData.get('nama') as string;
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as 'admin' | 'petugas' | 'penyewa';
    const no_hp = formData.get('no_hp') as string;

    const updateData: any = { nama, username, role, no_hp };
    
    // Hanya update password jika diisi
    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await db.update(users).set(updateData).where(eq(users.id, id));
    revalidatePath('/user');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') return { error: 'Username sudah digunakan.' };
    return { error: 'Gagal mengubah user.' };
  }
}

export async function deleteUserAction(id: number) {
  try {
    await db.delete(users).where(eq(users.id, id));
    revalidatePath('/user');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return { error: 'User memiliki riwayat booking/audit log. Tidak dapat dihapus.' };
    }
    return { error: 'Gagal menghapus user.' };
  }
}