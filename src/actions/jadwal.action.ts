'use server';

import { getDetailLapangan, getJadwalTerisi } from '@/services/jadwal.service';

export async function getDetailLapanganAction(lapangan_id: number) {
  try {
    const data = await getDetailLapangan(lapangan_id);
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil detail lapangan' };
  }
}

export async function getJadwalTerisiAction(lapangan_id: number, tanggal: string) {
  try {
    const data = await getJadwalTerisi(lapangan_id, tanggal);
    return { success: true, data };
  } catch {
    return { success: false, error: 'Gagal mengambil jadwal' };
  }
}