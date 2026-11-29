'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getBookingByIdAction, updateBookingStatusAction } from '@/actions/booking.action';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { CreditCard, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function PembayaranPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [isPaying, setIsPaying] = useState(false);

  const { data: res, isLoading, refetch } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBookingByIdAction(Number(id)),
  });

  const booking = res?.success ? res.data : null;

  const handleBayar = async () => {
    setIsPaying(true);
    const result = await updateBookingStatusAction(Number(id), 'dibayar');
    setIsPaying(false);

    if (result.success) {
      toast.success('Pembayaran Berhasil!');
      router.push('/booking-saya');
      router.refresh();
    } else {
      toast.error(result.error);
    }
  };

  if (isLoading) return <div className="p-10 text-center animate-pulse">Memuat detail pembayaran...</div>;
  if (!booking) return <div className="p-10 text-center text-destructive">Booking tidak ditemukan.</div>;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <PageHeader title="Penyelesaian Pembayaran" description="Selesaikan pembayaran Anda untuk mengunci jadwal." />
      
      <Card className="border-primary/20 shadow-lg">
        <CardContent className="p-6 space-y-6">
          <div className="text-center pb-4 border-b">
            <p className="text-sm text-muted-foreground mb-1">Total Tagihan</p>
            <p className="text-4xl font-extrabold text-primary">Rp {Number(booking.total_biaya).toLocaleString('id-ID')}</p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Kode Booking</span><span className="font-bold">BK-{booking.id.toString().padStart(4, '0')}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Lapangan</span><span>{booking.lapangan}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tanggal</span><span>{format(parseISO(booking.tanggal), 'dd MMMM yyyy', { locale: localeId })}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Jam</span><span>{booking.jam_mulai.substring(0,5)} - {booking.jam_selesai.substring(0,5)}</span></div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
            <p className="text-xs text-blue-700">Ini adalah mode Sandbox. Dengan menekan tombol bayar, status booking akan otomatis berubah menjadi Dibayar tanpa memotong saldo Anda.</p>
          </div>

          <Button onClick={handleBayar} disabled={isPaying} className="w-full h-14 text-lg rounded-xl">
            <CreditCard className="w-5 h-5 mr-2" /> {isPaying ? "Memproses..." : "Bayar Sekarang (Sandbox)"}
          </Button>
          
          <div className="text-center">
            <Link href="/booking-saya" className="text-sm text-muted-foreground hover:underline">Bayar Nanti</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}