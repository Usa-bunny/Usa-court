'use server';

import { revalidatePath } from 'next/cache';
import { uploadImage, deleteImage } from '@/services/cloudinary.service';
import { getLapangan, getAllLapanganAktif, createLapangan, deleteLapangan, updateLapangan } from '@/services/lapangan.service';
import { ActionResponse } from '@/types/api';
import { db } from '@/db';
import { lapangan, lapanganGallery, ulasan } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { getSessionUser } from '@/lib/session';

function formatTime(timeStr: string) {
  if (!timeStr) return '00:00:00';
  return timeStr.length === 5 ? `${timeStr}:00` : timeStr;
}

function parseFacilities(fasilitasStr: string) {
  if (!fasilitasStr) return null;
  const arr = fasilitasStr.split(',').map(f => f.trim()).filter(Boolean);
  return arr.length > 0 ? arr : null;
}

export async function createUlasanAction(data: { lapangan_id: number, rating: number, komentar: string }): Promise<ActionResponse<null>> {
  try {
    const user = await getSessionUser();
    
    const [existing] = await db.select().from(ulasan).where(
      and(eq(ulasan.lapangan_id, data.lapangan_id), eq(ulasan.user_id, user.id))
    );
    
    if (existing) {
      return { success: false, error: 'Anda sudah memberikan ulasan untuk lapangan ini.' };
    }
    
    await db.insert(ulasan).values({
      lapangan_id: data.lapangan_id,
      user_id: user.id,
      rating: data.rating,
      komentar: data.komentar,
    });
    
    revalidatePath(`/lapangan/${data.lapangan_id}`);
    return { success: true, data: null };
  } catch (error) {
    console.error("=== CREATE ULASAN ERROR ===", error);
    return { success: false, error: 'Gagal mengirim ulasan.' };
  }
}

export async function updateLapanganGalleryAction(lapanganId: number, formData: FormData): Promise<ActionResponse<null>> {
  try {
    const mainImage = formData.get('gambar_utama') as File;
    const newGalleryFiles = formData.getAll('gallery_baru') as File[];
    const deletedUrlsRaw = formData.getAll('gallery_dihapus') as string[];
    
    const [lap] = await db.select().from(lapangan).where(eq(lapangan.id, lapanganId));
    if (!lap) return { success: false, error: 'Lapangan tidak ditemukan' };

    if (mainImage && mainImage.size > 0) {
      const newMainUrl = await uploadImage(mainImage);
      if (lap.gambar) await deleteImage(lap.gambar);
      await db.update(lapangan).set({ gambar: newMainUrl }).where(eq(lapangan.id, lapanganId));
    }

    const validNewFiles = newGalleryFiles.filter(f => f.size > 0);
    
    const existingGallery = await db.select().from(lapanganGallery).where(eq(lapanganGallery.lapangan_id, lapanganId));
    const currentTotal = existingGallery.length - deletedUrlsRaw.length;
    
    if (currentTotal + validNewFiles.length > 10) {
      return { success: false, error: 'Maksimal 10 foto galeri per lapangan.' };
    }

    if (deletedUrlsRaw.length > 0) {
      const toDelete = existingGallery.filter(g => deletedUrlsRaw.includes(g.url));
      
      for (const item of toDelete) {
        await deleteImage(item.url);
        await db.delete(lapanganGallery).where(eq(lapanganGallery.id, item.id));
      }
    }

    for (const file of validNewFiles) {
      const url = await uploadImage(file);
      await db.insert(lapanganGallery).values({ lapangan_id: lapanganId, url });
    }

    revalidatePath('/kelola-lapangan');
    revalidatePath(`/lapangan/${lapanganId}`);
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== UPDATE GALLERY ERROR ===", error);
    return { success: false, error: error.message || 'Gagal memperbarui galeri.' };
  }
}

export async function createLapanganAction(formData: FormData): Promise<ActionResponse<null>> {
  try {
    const nama = formData.get('nama') as string;
    const jenis_id = Number(formData.get('jenis_id'));
    const jam_buka = formatTime(formData.get('jam_buka') as string);
    const jam_tutup = formatTime(formData.get('jam_tutup') as string);
    const jam_mulai_lampu = formatTime(formData.get('jam_mulai_lampu') as string);
    const alamat = (formData.get('alamat') as string) || null;
    const latitude = (formData.get('latitude') as string) || null;
    const longitude = (formData.get('longitude') as string) || null;
    const fasilitas = parseFacilities(formData.get('fasilitas') as string);

    await createLapangan({
      nama, jenis_id, gambar: null, jam_buka, jam_tutup, jam_mulai_lampu, status: 'aktif', alamat, latitude, longitude, fasilitas,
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
    const alamat = (formData.get('alamat') as string) || null;
    const latitude = (formData.get('latitude') as string) || null;
    const longitude = (formData.get('longitude') as string) || null;
    const fasilitas = parseFacilities(formData.get('fasilitas') as string);

    await updateLapangan(id, {
      nama, jenis_id, jam_buka, jam_tutup, jam_mulai_lampu, alamat, latitude, longitude, fasilitas,
    });

    revalidatePath('/kelola-lapangan');
    return { success: true, data: null };
  } catch (error: any) {
    console.error("=== UPDATE LAPANGAN FATAL ERROR ===", error);
    return { success: false, error: error.message || 'Gagal mengubah lapangan.' };
  }
}

export async function deleteLapanganAction(id: number): Promise<ActionResponse<null>> {
  try {
    const [lap] = await db.select().from(lapangan).where(eq(lapangan.id, id));
    if (lap && lap.gambar) await deleteImage(lap.gambar);

    const gallery = await db.select().from(lapanganGallery).where(eq(lapanganGallery.lapangan_id, id));
    for (const img of gallery) {
      await deleteImage(img.url);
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