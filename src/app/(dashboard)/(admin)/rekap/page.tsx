'use client';

import { useState } from 'react';
import { useRekapPendapatan, useLogExport } from '@/hooks/use-admin';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileDown } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

export default function RekapPendapatanPage() {
  const today = new Date().toISOString().split('T')[0];
  const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  
  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(today);
  
  const { data: res, isLoading } = useRekapPendapatan(startDate, endDate);
  const { mutate: logExport, isPending: isExporting } = useLogExport();

  const rekapData = res?.success && res.data ? res.data : [];
  const grandTotal = rekapData.reduce((sum, item) => sum + item.total_pendapatan, 0);
  const totalBooking = rekapData.reduce((sum, item) => sum + item.jumlah_booking, 0);

  const handleExportExcel = () => {
    if (rekapData.length === 0) {
      return toast.info('Tidak ada data untuk diekspor pada rentang tanggal ini.');
    }

    const excelData = rekapData.map((item, index) => ({
      No: index + 1,
      'Nama Lapangan': item.nama_lapangan,
      'Jumlah Booking': item.jumlah_booking,
      'Total Pendapatan (Rp)': item.total_pendapatan,
    }));

    excelData.push({
      No: 0,
      'Nama Lapangan': 'TOTAL',
      'Jumlah Booking': totalBooking,
      'Total Pendapatan (Rp)': grandTotal,
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Pendapatan');
    XLSX.writeFile(wb, `Rekap_Pendapatan_${startDate}_sd_${endDate}.xlsx`);

    logExport(undefined, {
      onSuccess: (res) => {
        if (res.success) toast.success('File Excel berhasil diunduh dan log dicatat.');
        else toast.error(res.error);
      },
      onError: () => toast.error('Gagal mencatat log ekspor.')
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Rekap Pendapatan" 
        description="Lihat dan ekspor total pendapatan per lapangan berdasarkan rentang tanggal."
      >
        <Button onClick={handleExportExcel} disabled={isLoading || rekapData.length === 0 || isExporting}>
          <FileDown className="w-4 h-4 mr-2" /> {isExporting ? 'Mengekspor...' : 'Ekspor Excel'}
        </Button>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-xl border shadow-sm items-end">
        <div className="space-y-2">
          <Label>Dari Tanggal</Label>
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Sampai Tanggal</Label>
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No</TableHead>
              <TableHead>Nama Lapangan</TableHead>
              <TableHead className="text-center">Jumlah Booking</TableHead>
              <TableHead className="text-right">Total Pendapatan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 animate-pulse">Menghitung data...</TableCell></TableRow>
            ) : rekapData.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Tidak ada pendapatan pada rentang tanggal ini.</TableCell></TableRow>
            ) : (
              rekapData.map((item, index) => (
                <TableRow key={item.lapangan_id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium">{item.nama_lapangan}</TableCell>
                  <TableCell className="text-center">{item.jumlah_booking}</TableCell>
                  <TableCell className="text-right font-semibold">
                    Rp {item.total_pendapatan.toLocaleString('id-ID')}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          {rekapData.length > 0 && (
            <tfoot className="bg-muted/50 font-bold border-t-2">
              <TableRow>
                <TableCell colSpan={2} className="text-right">GRAND TOTAL</TableCell>
                <TableCell className="text-center">{totalBooking}</TableCell>
                <TableCell className="text-right text-primary">Rp {grandTotal.toLocaleString('id-ID')}</TableCell>
              </TableRow>
            </tfoot>
          )}
        </Table>
      </div>
    </div>
  );
}