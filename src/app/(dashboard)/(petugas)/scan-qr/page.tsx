'use client';

import { useState } from 'react';
import { validateQrAction } from '@/actions/booking.action';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle2, XCircle, Keyboard } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { QrScanner } from '@/components/petugas/qr-scanner';
import { StatusBadge } from '@/components/shared/status-badge';
import { toast } from 'sonner';

export default function ScanQrPage() {
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [manualPayload, setManualPayload] = useState('');

  const handleScanSuccess = async (payload: string) => {
    if (!payload || isLoading) return;
    setIsLoading(true);
    setResult(null);
    const res = await validateQrAction(payload);
    setResult(res);
    setIsLoading(false);
    if (res.success) toast.success('Validasi Berhasil');
    else toast.error(res.error);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScanSuccess(manualPayload);
    setManualPayload('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader 
        title="Scan QR Booking" 
        description="Pindai QR Code pada bukti booking penyewa untuk validasi masuk lapangan."
      />

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Scan via Kamera</CardTitle>
            <CardDescription>Pastikan browser memiliki izin akses kamera.</CardDescription>
          </CardHeader>
          <CardContent>
            <QrScanner onScanSuccess={handleScanSuccess} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Input Manual (Fallback)</CardTitle>
            <CardDescription>Gunakan ini jika kamera tidak berfungsi atau untuk testing.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Keyboard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Tempel (paste) kode QR di sini..." 
                  value={manualPayload}
                  onChange={(e) => setManualPayload(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button type="submit" disabled={isLoading || !manualPayload}>
                {isLoading ? 'Memvalidasi...' : 'Validasi'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {result && (
        <div className="mt-6">
          {!result.success ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700">
              <XCircle className="w-6 h-6 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-lg">Validasi Gagal</h4>
                <p className="text-sm mt-1">{result.error}</p>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3 text-green-700">
              <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
              <div className="w-full">
                <h4 className="font-bold text-lg">Booking Valid! Silakan Masuk.</h4>
                {result.data.info && <p className="text-sm text-yellow-600 mb-2">{result.data.info}</p>}
                <div className="mt-3 space-y-1 text-sm text-green-800">
                  <p><strong>Kode:</strong> BK-{result.data.id.toString().padStart(4, '0')}</p>
                  <p><strong>Penyewa:</strong> {result.data.penyewa}</p>
                  <p><strong>Lapangan:</strong> {result.data.lapangan}</p>
                  <p><strong>Jadwal:</strong> {format(parseISO(result.data.tanggal), 'dd MMM yyyy', { locale: localeId })} ({result.data.jam_mulai.substring(0,5)} - {result.data.jam_selesai.substring(0,5)})</p>
                  <div className="flex items-center gap-2 mt-2">
                    <strong>Status:</strong> <StatusBadge status={result.data.status} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}