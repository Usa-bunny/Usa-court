'use server';

import { db } from '@/db';
import { lapangan, jenisLapangan } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { uploadImage } from '@/services/cloudinary.service';
import { revalidatePath } from 'next/cache';

export async function getLapanganAction() {
  const data = await db.select({
    id: lapangan.id,
    nama: lapangan.nama,
    jenis_id: lapangan.jenis_id,
    jenis_nama: jenisLapangan.nama,
    gambar: lapangan.gambar,
    jam_buka: lapangan.jam_buka,
    jam_tutup: lapangan.jam_tutup,
    jam_mulai_lampu: lapangan.jam_mulai_lampu,
    status: lapangan.status,
  })
  .from(lapangan)
  .leftJoin(jenisLapangan, eq(lapangan.jenis_id, jenisLapangan.id));
  
  return data;
}

export async function getJenisLapanganAction() {
  return await db.select().from(jenisLapangan);
}

export async function createLapanganAction(formData: FormData) {
  try {
    const nama = formData.get('nama') as string;
    const jenis_id = Number(formData.get('jenis_id'));
    const jam_buka = formData.get('jam_buka') as string;
    const jam_tutup = formData.get('jam_tutup') as string;
    const jam_mulai_lampu = formData.get('jam_mulai_lampu') as string;
    const file = formData.get('gambar') as File;

    if (!file || file.size === 0) return { error: 'Gambar wajib diunggah' };

    const gambarUrl = await uploadImage(file);

    await db.insert(lapangan).values({
      nama, jenis_id, gambar: gambarUrl, jam_buka, jam_tutup, jam_mulai_lampu, status: 'aktif',
    });

    revalidatePath('/lapangan');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Gagal menambah lapangan' };
  }
}

export async function deleteLapanganAction(id: number) {
  try {
    await db.delete(lapangan).where(eq(lapangan.id, id));
    revalidatePath('/lapangan');
    return { success: true };
  } catch (error: any) {
    return { error: 'Gagal menghapus lapangan.' };
  }
}

// ==========================================
// PASTIKAN FUNGSI INI ADA UNTUK HALAMAN PENYEWA
// ==========================================
export async function getAllLapanganAktifAction() {
  const data = await db.select({
    id: lapangan.id,
    nama: lapangan.nama,
    jenis_nama: jenisLapangan.nama,
    gambar: lapangan.gambar,
    jam_buka: lapangan.jam_buka,
    jam_tutup: lapangan.jam_tutup,
  })
  .from(lapangan)
  .innerJoin(jenisLapangan, eq(lapangan.jenis_id, jenisLapangan.id))
  .where(eq(lapangan.status, 'aktif'));
  
  return data;
}