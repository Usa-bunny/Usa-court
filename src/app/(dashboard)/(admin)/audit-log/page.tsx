'use client';

import { useState } from 'react';
import { useAuditLogs } from '@/hooks/use-admin';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const limit = 10; // Tampilkan 10 data per halaman

  const { data, isLoading } = useAuditLogs(page, limit);

  const getAksiBadge = (aksi: string) => {
    switch (aksi) {
      case 'login': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Login</Badge>;
      case 'booking': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Booking</Badge>;
      case 'bayar': return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Bayar</Badge>;
      case 'batal': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Batal</Badge>;
      case 'selesai': return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Selesai</Badge>;
      case 'ekspor': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Ekspor</Badge>;
      default: return <Badge>{aksi}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Audit Log" 
        description="Riwayat aktivitas sistem (Login, Booking, Pembayaran, Pembatalan, Ekspor)."
      />

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Waktu</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Aksi</TableHead>
              <TableHead>ID Terkait</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Memuat log...</TableCell></TableRow>
            ) : data?.data.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Belum ada aktivitas tercatat.</TableCell></TableRow>
            ) : (
              data?.data.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(log.waktu), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                  </TableCell>
                  <TableCell className="font-medium">{log.username || 'System'}</TableCell>
                  <TableCell className="capitalize text-muted-foreground">{log.role || '-'}</TableCell>
                  <TableCell>{getAksiBadge(log.aksi)}</TableCell>
                  <TableCell>
                    {log.booking_id ? (
                      <span className="text-sm font-mono bg-muted px-2 py-1 rounded">BK-{log.booking_id.toString().padStart(4, '0')}</span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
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
          Menampilkan halaman {page} dari {data?.totalPages || 1} (Total: {data?.totalData || 0} log)
        </p>
        <div className="flex gap-2">
          <Button 
            variant="outline" size="sm" 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Sebelumnya
          </Button>
          <Button 
            variant="outline" size="sm" 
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