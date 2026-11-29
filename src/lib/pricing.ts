import { tarif } from '@/db/schema';

export function getHargaPerJam(
  tarifList: (typeof tarif.$inferSelect)[],
  tanggal: string,
  jam: number,
  jamMulaiLampu: string
): number {
  if (!tarifList || tarifList.length === 0) return 0;
  
  const dateObj = new Date(tanggal);
  const day = dateObj.getDay();
  const isWeekend = day === 0 || day === 6;
  const tipeHari = isWeekend ? 'weekend' : 'weekday';
  
  const lampuHour = parseInt(jamMulaiLampu.split(':')[0]);
  const pakaiLampu = jam >= lampuHour ? 1 : 0;
  
  const tarifSesuai = tarifList.find(
    (t) => t.tipe_hari === tipeHari && t.pakai_lampu === pakaiLampu
  );
  
  return tarifSesuai ? Number(tarifSesuai.harga_per_jam) : 0;
}

export function hitungTotalBiayaClient(
  tarifList: (typeof tarif.$inferSelect)[],
  tanggal: string,
  start: number,
  end: number,
  jamMulaiLampu: string
): number {
  let total = 0;
  for (let i = start; i < end; i++) {
    total += getHargaPerJam(tarifList, tanggal, i, jamMulaiLampu);
  }
  return total;
}