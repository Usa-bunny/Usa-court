'use client';

import { useMyBookings, useCancelBooking } from '@/hooks/use-booking';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { Printer, XCircle } from 'lucide-react';

export default function BookingSayaPage() {
  const { data: bookings, isLoading } = useMyBookings();
  const { mutate: cancelBooking, isPending } = useCancelBooking();

  const handleCancel = (id: number) => {
    if (confirm('Apakah Anda yakin ingin membatalkan booking ini?')) {
      cancelBooking(id, {
        onSuccess: (res) => {
          if (res.error) alert(res.error);
        }
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'menunggu_pembayaran': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Menunggu Bayar</Badge>;
      case 'dibayar': return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">Dibayar</Badge>;
      case 'selesai': return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Selesai</Badge>;
      case 'dibatalkan': return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">Dibatalkan</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Booking Saya" 
        description="Lihat riwayat, cetak bukti, atau batalkan booking yang belum dibayar."
      />

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Lapangan</TableHead>
              <TableHead>Tanggal & Jam</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Memuat data...</TableCell></TableRow>
            ) : bookings?.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Belum ada booking.</TableCell></TableRow>
            ) : (
              bookings?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">BK-{item.id.toString().padStart(4, '0')}</TableCell>
                  <TableCell>{item.lapangan}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{format(parseISO(item.tanggal), 'dd MMM yyyy', { locale: localeId })}</p>
                      <p className="text-muted-foreground">{item.jam_mulai.substring(0,5)} - {item.jam_selesai.substring(0,5)}</p>
                    </div>
                  </TableCell>
                  <TableCell>Rp {Number(item.total_biaya).toLocaleString('id-ID')}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Link href={`/booking-saya/${item.id}`}>
                        <Button size="sm" variant="outline">
                          <Printer className="w-4 h-4 mr-1" /> Bukti
                        </Button>
                      </Link>
                      
                      {item.status === 'menunggu_pembayaran' && (
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          onClick={() => handleCancel(item.id)}
                          disabled={isPending}
                        >
                          <XCircle className="w-4 h-4 mr-1" /> Batalkan
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}