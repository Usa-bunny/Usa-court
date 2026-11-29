'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDetailLapangan, useJadwalTerisi } from '@/hooks/use-jadwal';
import { useCreateBooking } from '@/hooks/use-booking';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { format, addDays } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function FormBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const lapanganId = Number(id);

  const { data: lapangan, isLoading: loadingLapangan } = useDetailLapangan(lapanganId);
  
  // Default pilih hari ini
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const { data: jadwalTerisi } = useJadwalTerisi(lapanganId, tanggal);
  const { mutate: createBooking, isPending } = useCreateBooking();

  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);

  // Generate 30 hari ke depan
  const next30Days = Array.from({ length: 30 }, (_, i) => addDays(new Date(), i));

  // Helper cek jam terisi
  const isJamTerisi = (jam: number) => {
    return jadwalTerisi?.some((b) => {
      const start = parseInt(b.jam_mulai.split(':')[0]);
      const end = parseInt(b.jam_selesai.split(':')[0]);
      return jam >= start && jam < end;
    });
  };

  // Helper cek jam sudah lewat (jika hari ini)
  const isJamLewat = (jam: number) => {
    const now = new Date();
    const selectedDate = new Date(tanggal);
    // Bandingkan tanggal (abaikan waktu)
    if (selectedDate.setHours(0,0,0,0) === now.setHours(0,0,0,0)) {
      return jam <= now.getHours();
    }
    return false;
  };

  // Helper mendapatkan harga per jam
  const getHargaPerJam = (jam: number) => {
    if (!lapangan) return 0;
    const dateObj = new Date(tanggal);
    const day = dateObj.getDay();
    const isWeekend = day === 0 || day === 6;
    const tipeHari = isWeekend ? 'weekend' : 'weekday';
    
    const lampuHour = parseInt(lapangan.jam_mulai_lampu.split(':')[0]);
    const pakaiLampu = jam >= lampuHour ? 1 : 0;
    
    const tarif = lapangan.tarif.find(t => t.tipe_hari === tipeHari && t.pakai_lampu === pakaiLampu);
    return tarif ? Number(tarif.harga_per_jam) : 0;
  };

  if (loadingLapangan || !lapangan) return <div className="p-10 text-center">Memuat...</div>;

  const jamBuka = parseInt(lapangan.jam_buka.split(':')[0]);
  const jamTutup = parseInt(lapangan.jam_tutup.split(':')[0]);
  const listJam = Array.from({ length: jamTutup - jamBuka }, (_, i) => jamBuka + i);

  const handlePilihJam = (jam: number) => {
    if (isJamTerisi(jam) || isJamLewat(jam)) return;

    if (selectedStart === null || (selectedStart !== null && selectedEnd !== null)) {
      setSelectedStart(jam);
      setSelectedEnd(null);
    } else if (jam > selectedStart) {
      // Cek apakah ada jam terisi di antara start dan end yang dipilih
      let adaYangTerisi = false;
      for(let i = selectedStart; i < jam; i++) {
        if (isJamTerisi(i) || isJamLewat(i)) adaYangTerisi = true;
      }
      
      if (adaYangTerisi) {
        alert('Tidak bisa memilih rentang jam yang melewati jam terisi/lewat.');
        setSelectedStart(jam);
        setSelectedEnd(null);
      } else {
        setSelectedEnd(jam);
      }
    } else {
      setSelectedStart(jam);
      setSelectedEnd(null);
    }
  };

  const hitungTotal = () => {
    if (selectedStart === null || selectedEnd === null) return 0;
    let total = 0;
    for (let i = selectedStart; i < selectedEnd; i++) {
      total += getHargaPerJam(i);
    }
    return total;
  };

  const handleBooking = () => {
    if (selectedStart === null || selectedEnd === null) return;
    
    createBooking({
      lapangan_id: lapanganId,
      tanggal: tanggal,
      jam_mulai: `${selectedStart.toString().padStart(2, '0')}:00:00`,
      jam_selesai: `${selectedEnd.toString().padStart(2, '0')}:00:00`,
    }, {
      onSuccess: (res) => {
        if (res.error) alert(res.error);
        else {
          alert(`Booking Berhasil! Total: Rp ${res.total?.toLocaleString('id-ID')}`);
          router.push('/booking-saya');
        }
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={`/lapangan/${lapanganId}`}>
        <Button variant="ghost" className="mb-2"><ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Detail</Button>
      </Link>

      <PageHeader title={`Booking ${lapangan.nama}`} description="Pilih tanggal dan jam bermain Anda." />

      <div className="space-y-6">
        {/* 1. Horizontal Date Picker */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">1. Pilih Tanggal</h3>
          <ScrollArea className="w-full whitespace-nowrap pb-4">
            <div className="flex w-max space-x-2">
              {next30Days.map((date) => {
                const dateStr = date.toISOString().split('T')[0];
                const isSelected = tanggal === dateStr;
                return (
                  <button
                    key={dateStr}
                    onClick={() => {
                      setTanggal(dateStr);
                      setSelectedStart(null);
                      setSelectedEnd(null);
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border-2 min-w-20 transition-all",
                      isSelected ? "border-primary bg-primary text-primary-foreground shadow-md" : "border-muted hover:border-primary/50 bg-white"
                    )}
                  >
                    <span className="text-xs font-medium uppercase">{format(date, 'EEE', { locale: localeId })}</span>
                    <span className="text-2xl font-bold my-1">{format(date, 'd')}</span>
                    <span className="text-xs uppercase">{format(date, 'MMM', { locale: localeId })}</span>
                  </button>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {/* 2. Slot Jam dengan Harga */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">2. Pilih Jam</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {listJam.map((jam) => {
              const terisi = isJamTerisi(jam);
              const lewat = isJamLewat(jam);
              const isSelected = (selectedStart !== null && jam >= selectedStart && (selectedEnd === null ? jam === selectedStart : jam < selectedEnd));
              const harga = getHargaPerJam(jam);
              const isMalam = jam >= parseInt(lapangan.jam_mulai_lampu.split(':')[0]);

              return (
                <Button
                  key={jam}
                  variant={terisi || lewat ? "secondary" : isSelected ? "default" : "outline"}
                  disabled={terisi || lewat}
                  onClick={() => handlePilihJam(jam)}
                  className={cn(
                    "h-auto py-3 flex flex-col items-center justify-center relative overflow-hidden",
                    (terisi || lewat) && "opacity-50 cursor-not-allowed bg-muted"
                  )}
                >
                  <span className="font-bold text-base">
                    {jam.toString().padStart(2, '0')}:00 - {(jam + 1).toString().padStart(2, '0')}:00
                  </span>
                  
                  {terisi ? (
                    <span className="text-xs font-medium mt-1">Terisi</span>
                  ) : lewat ? (
                    <span className="text-xs font-medium mt-1">Lewat</span>
                  ) : (
                    <span className={cn(
                      "text-xs font-semibold mt-1 flex items-center gap-1",
                      isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}>
                      {isMalam ? <Moon className="w-3 h-3"/> : <Sun className="w-3 h-3"/>}
                      Rp {harga.toLocaleString('id-ID')}
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>

        {/* 3. Ringkasan & Bayar */}
        {selectedStart !== null && selectedEnd !== null && (
          <Card className="border-primary/50 shadow-md bg-primary/5">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Ringkasan Booking</p>
                  <p className="text-lg font-bold">
                    {format(new Date(tanggal), 'EEEE, dd MMMM yyyy', { locale: localeId })}
                  </p>
                  <p className="font-semibold text-primary">
                    Jam {selectedStart.toString().padStart(2, '0')}:00 - {selectedEnd.toString().padStart(2, '0')}:00 
                    <span className="ml-2 font-normal text-muted-foreground">({selectedEnd - selectedStart} Jam)</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground mb-1">Total Biaya</p>
                  <p className="text-3xl font-extrabold text-primary">
                    Rp {hitungTotal().toLocaleString('id-ID')}
                  </p>
                </div>
                <Button size="lg" onClick={handleBooking} disabled={isPending} className="w-full md:w-auto">
                  {isPending ? "Memproses..." : "Konfirmasi & Booking"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}