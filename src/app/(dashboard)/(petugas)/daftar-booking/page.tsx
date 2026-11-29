'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useBookings, useUpdateBookingStatus } from '@/hooks/use-booking';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, parseISO, isPast } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Plus, Search, CheckCircle, AlertTriangle } from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function DaftarBookingPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('semua');
  const [tanggal, setTanggal] = useState('');
  
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    id: number | null;
    newStatus: 'dibayar' | 'datang' | 'tidak_datang' | 'selesai' | 'dibatalkan' | null;
    actionText: string;
  }>({ isOpen: false, id: null, newStatus: null, actionText: '' });

  const limit = 10;

  const { data: res, isLoading } = useBookings({ 
    page, limit, search, 
    status: status === 'semua' ? undefined : status,
    tanggal: tanggal || undefined
  });

  const data = res?.success ? res.data : { data: [], totalPages: 1, totalData: 0 };
  const { mutate: updateStatus, isPending } = useUpdateBookingStatus();

  const requestStatusUpdate = (id: number, newStatus: 'dibayar' | 'datang' | 'tidak_datang' | 'selesai' | 'dibatalkan') => {
    const actionTextMap: Record<string, string> = {
      dibayar: 'mengonfirmasi pembayaran',
      datang: 'menandai kehadiran',
      tidak_datang: 'menandai tidak datang',
      selesai: 'menyelesaikan sesi',
      dibatalkan: 'membatalkan'
    };
    
    setConfirmState({
      isOpen: true,
      id,
      newStatus,
      actionText: actionTextMap[newStatus] || 'mengubah status'
    });
  };

  const executeStatusUpdate = () => {
    if (!confirmState.id || !confirmState.newStatus) return;
    
    updateStatus({ id: confirmState.id, status: confirmState.newStatus }, {
      onSuccess: (r) => {
        if (r.success) {
          toast.success('Status booking berhasil diperbarui');
          setConfirmState({ isOpen: false, id: null, newStatus: null, actionText: '' });
        } else {
          toast.error(r.error);
        }
      }
    });
  };

  const isWaktuSelesai = (tgl: string, jamSelesai: string) => {
    const endDateTime = new Date(`${tgl}T${jamSelesai}`);
    return isPast(endDateTime);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Daftar Booking" description="Kelola pembayaran, kehadiran, dan penyelesaian.">
        <Link href="/buat-booking"><Button><Plus className="w-4 h-4 mr-2" /> Buat Booking</Button></Link>
      </PageHeader>

      <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-xl border shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari kode atau nama..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" />
        </div>
        <Input type="date" value={tanggal} onChange={(e) => { setTanggal(e.target.value); setPage(1); }} className="max-w-45" />
        <Select value={status} onValueChange={(v) => { setStatus(v || 'semua'); setPage(1); }}>
          <SelectTrigger className="w-45"><SelectValue placeholder="Semua Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="semua">Semua Status</SelectItem>
            <SelectItem value="menunggu_pembayaran">Menunggu Pembayaran</SelectItem>
            <SelectItem value="dibayar">Dibayar</SelectItem>
            <SelectItem value="datang">Hadir (Datang)</SelectItem>
            <SelectItem value="tidak_datang">Tidak Datang</SelectItem>
            <SelectItem value="selesai">Selesai</SelectItem>
            <SelectItem value="dibatalkan">Dibatalkan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Penyewa</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-10 animate-pulse">Memuat data...</TableCell></TableRow>
            ) : !data?.data || data.data.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Tidak ada data.</TableCell></TableRow>
            ) : (
              data.data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium whitespace-nowrap">BK-{item.id.toString().padStart(4, '0')}</TableCell>
                  <TableCell>{item.penyewa}</TableCell>
                  <TableCell>
                    <div className="text-sm whitespace-nowrap">
                      <p className="font-medium">{format(parseISO(item.tanggal), 'dd MMM yyyy', { locale: localeId })}</p>
                      <p className="text-muted-foreground">{item.jam_mulai.substring(0,5)} - {item.jam_selesai.substring(0,5)}</p>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">Rp {Number(item.total_biaya).toLocaleString('id-ID')}</TableCell>
                  <TableCell><StatusBadge status={item.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {item.status === 'menunggu_pembayaran' && (
                        <>
                          <Button size="sm" onClick={() => requestStatusUpdate(item.id, 'dibayar')} disabled={isPending}>Terima Uang</Button>
                          <Button size="sm" variant="destructive" onClick={() => requestStatusUpdate(item.id, 'dibatalkan')} disabled={isPending}>Batal</Button>
                        </>
                      )}
                      
                      {item.status === 'dibayar' && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => requestStatusUpdate(item.id, 'datang')} disabled={isPending}>Hadir</Button>
                          <Button size="sm" variant="outline" className="text-red-600 border-red-200" onClick={() => requestStatusUpdate(item.id, 'tidak_datang')} disabled={isPending}>Tidak Hadir</Button>
                        </>
                      )}

                      {item.status === 'datang' && (
                        <Button size="sm" variant="default" className="bg-green-600 hover:bg-green-700" onClick={() => requestStatusUpdate(item.id, 'selesai')} disabled={isPending || !isWaktuSelesai(item.tanggal, item.jam_selesai)}>
                          <CheckCircle className="w-4 h-4 mr-1"/> Selesai
                        </Button>
                      )}
                      
                      {['selesai', 'dibatalkan', 'tidak_datang'].includes(item.status) && (
                        <span className="text-sm text-muted-foreground italic px-2">Selesai</span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Halaman {page} dari {data?.totalPages || 1} (Total: {data?.totalData || 0} data)</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Sebelumnya</Button>
          <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= (data?.totalPages || 1)}>Berikutnya</Button>
        </div>
      </div>

      <Dialog open={confirmState.isOpen} onOpenChange={(open) => !open && setConfirmState({ ...confirmState, isOpen: false })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              Konfirmasi Perubahan
            </DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin <strong>{confirmState.actionText}</strong> booking ini? Tindakan ini akan mengubah status secara langsung.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={() => setConfirmState({ ...confirmState, isOpen: false })}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button 
              className="flex-1" 
              onClick={executeStatusUpdate} 
              disabled={isPending}
            >
              {isPending ? 'Memproses...' : 'Ya, Lanjutkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}