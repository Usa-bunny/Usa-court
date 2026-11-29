'use client';

import { useState } from 'react';
import { useRekapPendapatan, useLogExport } from '@/hooks/use-admin';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileDown } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function RekapPendapatanPage() {
  // Default: Awal bulan ini sampai hari ini
  const today = new Date().toISOString().split('T')[0];
  const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  
  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(today);
  
  const { data: rekapData, isLoading } = useRekapPendapatan(startDate, endDate);
  const { mutate: logExport } = useLogExport();

  // Hitung Grand Total
  const grandTotal = rekapData?.reduce((sum, item) => sum + item.total_pendapatan, 0) || 0;

  const handleExportExcel = () => {
    if (!rekapData || rekapData.length === 0) return alert('Tidak ada data untuk diekspor');

    // 1. Format data untuk Excel
    const excelData = rekapData.map((item, index) => ({
      No: index + 1,
      'Nama Lapangan': item.nama_lapangan,
      'Jumlah Booking': item.jumlah_booking,
      'Total Pendapatan (Rp)': item.total_pendapatan,
    }));

    // Tambahkan baris Grand Total
    excelData.push({
      No: 0,
      'Nama Lapangan': 'TOTAL',
      'Jumlah Booking': rekapData.reduce((sum, item) => sum + item.jumlah_booking, 0),
      'Total Pendapatan (Rp)': grandTotal,
    });

    // 2. Buat worksheet dan workbook
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Pendapatan');

    // 3. Download file
    XLSX.writeFile(wb, `Rekap_Pendapatan_${startDate}_sd_${endDate}.xlsx`);

    // 4. Catat ke Audit Log
    logExport();
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Rekap Pendapatan" 
        description="Lihat dan ekspor total pendapatan per lapangan berdasarkan rentang tanggal."
      >
        <Button onClick={handleExportExcel} disabled={isLoading || !rekapData || rekapData.length === 0}>
          <FileDown className="w-4 h-4 mr-2" /> Ekspor Excel
        </Button>
      </PageHeader>

      {/* Filter Tanggal */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg border items-end">
        <div className="space-y-2">
          <Label>Dari Tanggal</Label>
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Sampai Tanggal</Label>
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      {/* Tabel Rekap */}
      <div className="bg-white rounded-lg border overflow-hidden">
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
              <TableRow><TableCell colSpan={4} className="text-center py-8">Menghitung data...</TableCell></TableRow>
            ) : rekapData?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8">Tidak ada pendapatan pada rentang tanggal ini.</TableCell></TableRow>
            ) : (
              rekapData?.map((item, index) => (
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
          {/* Footer Grand Total */}
          {rekapData && rekapData.length > 0 && (
            <tfoot className="bg-muted/50 font-bold border-t-2">
              <TableRow>
                <TableCell colSpan={2} className="text-right">GRAND TOTAL</TableCell>
                <TableCell className="text-center">{rekapData.reduce((sum, item) => sum + item.jumlah_booking, 0)}</TableCell>
                <TableCell className="text-right text-primary">Rp {grandTotal.toLocaleString('id-ID')}</TableCell>
              </TableRow>
            </tfoot>
          )}
        </Table>
      </div>
    </div>
  );
}