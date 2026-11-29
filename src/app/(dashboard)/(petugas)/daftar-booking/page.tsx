'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useBookings, useUpdateBookingStatus } from '@/hooks/use-booking';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Plus, Search } from 'lucide-react';

export default function DaftarBookingPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('semua');
  const [tanggal, setTanggal] = useState('');
  
  const limit = 10; // Tampilkan 10 data per halaman

  // Memanggil Hook dengan parameter filter (Server-Side)
  const { data, isLoading } = useBookings({ 
    page, 
    limit, 
    search, 
    status: status === 'semua' ? undefined : status,
    tanggal: tanggal || undefined
  });

  const { mutate: updateStatus, isPending } = useUpdateBookingStatus();

  const handleUpdateStatus = (id: number, newStatus: 'dibayar' | 'dibatalkan' | 'selesai') => {
    const actionText = newStatus === 'dibayar' ? 'mengonfirmasi pembayaran' : newStatus === 'dibatalkan' ? 'membatalkan' : 'menyelesaikan';
    if (confirm(`Yakin ingin ${actionText} booking ini?`)) {
      // Hardcode userId: 2 (asumsi id petugas) untuk log, 
      // di aplikasi nyata bisa diambil dari session di backend.
      updateStatus({ id, status: newStatus, userId: 2 }, {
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
        title="Daftar Booking" 
        description="Kelola pembayaran, pembatalan, dan penyelesaian booking."
      >
        <Link href="/buat-booking">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> Buat Booking Baru
          </Button>
        </Link>
      </PageHeader>

      {/* Filter & Search (Server-Side) */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-lg border">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Cari kode booking atau nama penyewa..." 
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
        
        <Input 
          type="date"
          value={tanggal}
          onChange={(e) => { setTanggal(e.target.value); setPage(1); }}
          className="max-w-45"
        />
        
        <Select value={status} onValueChange={(val) => { setStatus(val || 'semua'); setPage(1); }}>
          <SelectTrigger className="w-50">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semua">Semua Status</SelectItem>
            <SelectItem value="menunggu_pembayaran">Menunggu Pembayaran</SelectItem>
            <SelectItem value="dibayar">Dibayar</SelectItem>
            <SelectItem value="selesai">Selesai</SelectItem>
            <SelectItem value="dibatalkan">Dibatalkan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Penyewa</TableHead>
              <TableHead>Lapangan</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-10">Memuat data...</TableCell></TableRow>
            ) : data?.data.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">Tidak ada data booking ditemukan.</TableCell></TableRow>
            ) : (
              data?.data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium whitespace-nowrap">
                    BK-{item.id.toString().padStart(4, '0')}
                  </TableCell>
                  <TableCell>{item.penyewa}</TableCell>
                  <TableCell>{item.lapangan}</TableCell>
                  <TableCell>
                    <div className="text-sm whitespace-nowrap">
                      <p>{format(parseISO(item.tanggal), 'dd MMM yyyy', { locale: localeId })}</p>
                      <p className="text-muted-foreground">{item.jam_mulai.substring(0,5)} - {item.jam_selesai.substring(0,5)}</p>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">Rp {Number(item.total_biaya).toLocaleString('id-ID')}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {item.status === 'menunggu_pembayaran' && (
                        <>
                          <Button size="sm" onClick={() => handleUpdateStatus(item.id, 'dibayar')} disabled={isPending}>Bayar</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(item.id, 'dibatalkan')} disabled={isPending}>Batal</Button>
                        </>
                      )}
                      
                      {item.status === 'dibayar' && (
                        <Button size="sm" variant="outline" className="border-green-500 text-green-600 hover:bg-green-50" onClick={() => handleUpdateStatus(item.id, 'selesai')} disabled={isPending}>
                          Tandai Selesai
                        </Button>
                      )}

                      {item.status === 'selesai' && (
                        <span className="text-sm text-muted-foreground italic">Selesai</span>
                      )}
                      
                      {item.status === 'dibatalkan' && (
                        <span className="text-sm text-red-500 italic">Batal</span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Menampilkan halaman {page} dari {data?.totalPages || 1} (Total: {data?.totalData || 0} data)
        </p>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Sebelumnya
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPage(p => p + 1)}
            disabled={page >= (data?.totalPages || 1)}
          >
            Berikutnya
          </Button>
        </div>
      </div>
    </div>
  );
}