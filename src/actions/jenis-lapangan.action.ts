'use server';

import { db } from '@/db';
import { jenisLapangan, lapangan } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getJenisWithCountAction() {
  const data = await db.select({
    id: jenisLapangan.id,
    nama: jenisLapangan.nama,
    jumlah_lapangan: sql<number>`COUNT(${lapangan.id})`.mapWith(Number),
  })
  .from(jenisLapangan)
  .leftJoin(lapangan, eq(jenisLapangan.id, lapangan.jenis_id))
  .groupBy(jenisLapangan.id, jenisLapangan.nama);
  
  return data;
}

export async function createJenisAction(nama: string) {
  try {
    await db.insert(jenisLapangan).values({ nama });
    revalidatePath('/jenis-lapangan');
    return { success: true };
  } catch (error) {
    return { error: 'Gagal menambah jenis lapangan.' };
  }
}

export async function updateJenisAction(id: number, nama: string) {
  try {
    await db.update(jenisLapangan).set({ nama }).where(eq(jenisLapangan.id, id));
    revalidatePath('/jenis-lapangan');
    return { success: true };
  } catch (error) {
    return { error: 'Gagal mengubah jenis lapangan.' };
  }
}

export async function deleteJenisAction(id: number) {
  try {
    await db.delete(jenisLapangan).where(eq(jenisLapangan.id, id));
    revalidatePath('/jenis-lapangan');
    return { success: true };
  } catch (error: any) {
    // Error code 1451 adalah MySQL Foreign Key Constraint
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return { error: 'Jenis ini sedang digunakan oleh lapangan. Hapus/ubah lapangan terkait terlebih dahulu.' };
    }
    return { error: 'Gagal menghapus jenis lapangan.' };
  }
}