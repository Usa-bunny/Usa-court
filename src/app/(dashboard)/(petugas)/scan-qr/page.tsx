'use client';

import { useState } from 'react';
import { validateQrAction } from '@/actions/booking.action';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScanLine, CheckCircle2, XCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export default function ScanQrPage() {
  const [payload, setPayload] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payload) return;
    
    setIsLoading(true);
    setResult(null);
    
    // Simulasi scan
    const res = await validateQrAction(payload);
    setResult(res);
    setIsLoading(false);
    setPayload('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader 
        title="Scan QR Booking" 
        description="Pindai QR Code pada bukti booking penyewa untuk validasi masuk lapangan."
      />

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleScan} className="flex gap-2">
            <Input 
              placeholder="Arahkan scanner... atau ketik USA-COURT-BK-XXXX" 
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              autoFocus
            />
            <Button type="submit" disabled={isLoading}>
              <ScanLine className="w-4 h-4 mr-2" />
              {isLoading ? 'Memvalidasi...' : 'Validasi'}
            </Button>
          </form>

          {/* Hasil Scan */}
          {result && (
            <div className="mt-6">
              {result.error ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700">
                  <XCircle className="w-6 h-6 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold">Validasi Gagal</h4>
                    <p className="text-sm mt-1">{result.error}</p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3 text-green-700">
                  <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
                  <div className="w-full">
                    <h4 className="font-bold text-lg">Booking Valid! Silakan Masuk.</h4>
                    <div className="mt-3 space-y-1 text-sm text-green-800">
                      <p><strong>Kode:</strong> BK-{result.booking.id.toString().padStart(4, '0')}</p>
                      <p><strong>Penyewa:</strong> {result.booking.penyewa}</p>
                      <p><strong>Lapangan:</strong> {result.booking.lapangan}</p>
                      <p><strong>Jadwal:</strong> {format(parseISO(result.booking.tanggal), 'dd MMM yyyy', { locale: localeId })} ({result.booking.jam_mulai.substring(0,5)} - {result.booking.jam_selesai.substring(0,5)})</p>
                      <p><strong>Status:</strong> {result.booking.status.replace('_', ' ')}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>*Catatan untuk penguji: Fitur ini mensimulasikan hasil scan kamera. Anda dapat mengetik `USA-COURT-BK-2` (sesuai ID booking di database) lalu klik Validasi.</p>
      </div>
    </div>
  );
}