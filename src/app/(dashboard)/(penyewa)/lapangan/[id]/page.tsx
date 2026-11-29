'use client';

import { use } from 'react';
import Link from 'next/link';
import { useDetailLapangan } from '@/hooks/use-jadwal';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Clock, Sun, Moon, CalendarCheck } from 'lucide-react';

export default function DetailLapanganPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: lapangan, isLoading } = useDetailLapangan(Number(id));

  if (isLoading) return <div className="text-center py-20">Memuat data...</div>;
  if (!lapangan) return <div className="text-center py-20">Lapangan tidak ditemukan.</div>;

  // Pisahkan tarif untuk memudahkan tampilan
  const weekdaySiang = lapangan.tarif.find(t => t.tipe_hari === 'weekday' && t.pakai_lampu === 0)?.harga_per_jam;
  const weekdayMalam = lapangan.tarif.find(t => t.tipe_hari === 'weekday' && t.pakai_lampu === 1)?.harga_per_jam;
  const weekendSiang = lapangan.tarif.find(t => t.tipe_hari === 'weekend' && t.pakai_lampu === 0)?.harga_per_jam;
  const weekendMalam = lapangan.tarif.find(t => t.tipe_hari === 'weekend' && t.pakai_lampu === 1)?.harga_per_jam;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/lapangan">
        <Button variant="ghost" className="mb-2"><ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Daftar</Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Kiri: Gambar */}
        <div className="space-y-4">
          <div className="relative h-64 md:h-96 w-full rounded-xl overflow-hidden shadow-md">
            <img src={lapangan.gambar || ''} alt={lapangan.nama} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* Kanan: Info & Tarif */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{lapangan.nama}</h1>
            <p className="text-primary font-semibold text-lg">{lapangan.jenis}</p>
          </div>

          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {lapangan.jam_buka.substring(0,5)} - {lapangan.jam_tutup.substring(0,5)}</div>
            <div className="flex items-center gap-2"><Sun className="w-4 h-4" /> Lampu mulai {lapangan.jam_mulai_lampu.substring(0,5)}</div>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 divide-x">
                <div className="p-4 space-y-3">
                  <p className="font-semibold text-center border-b pb-2">Weekday (Sen-Jum)</p>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1"><Sun className="w-3 h-3 text-orange-500"/> Siang</span>
                    <span className="font-bold">Rp {Number(weekdaySiang).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1"><Moon className="w-3 h-3 text-blue-500"/> Malam</span>
                    <span className="font-bold">Rp {Number(weekdayMalam).toLocaleString()}</span>
                  </div>
                </div>
                <div className="p-4 space-y-3 bg-muted/20">
                  <p className="font-semibold text-center border-b pb-2">Weekend (Sab-Min)</p>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1"><Sun className="w-3 h-3 text-orange-500"/> Siang</span>
                    <span className="font-bold">Rp {Number(weekendSiang).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1"><Moon className="w-3 h-3 text-blue-500"/> Malam</span>
                    <span className="font-bold">Rp {Number(weekendMalam).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Link href={`/booking/${lapangan.id}`} className="block w-full">
            <Button size="lg" className="w-full text-lg h-14">
              <CalendarCheck className="w-5 h-5 mr-2" /> Pesan Lapangan Ini
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}