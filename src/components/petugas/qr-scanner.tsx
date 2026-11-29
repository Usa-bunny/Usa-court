'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { Camera, X } from 'lucide-react';

interface QrScannerProps {
  onScanSuccess: (decodedText: string) => void;
  isProcessing?: boolean;
}

export function QrScanner({ onScanSuccess, isProcessing }: QrScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isScanningRef = useRef(false); // Penanda apakah kamera benar-benar aktif
  const isProcessingRef = useRef(false);

  useEffect(() => {
    if (!isScanning) return;

    let isMounted = true;

    const startScanner = async () => {
      try {
        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            if (isProcessingRef.current || !isScanningRef.current) return;
            isProcessingRef.current = true;
            isScanningRef.current = false;

            scanner.stop().then(() => {
              scanner.clear();
              if (isMounted) {
                setIsScanning(false);
                onScanSuccess(decodedText);
              }
              setTimeout(() => {
                isProcessingRef.current = false;
              }, 2000);
            }).catch(console.error);
          },
          () => {}
        );

        if (isMounted) {
          isScanningRef.current = true;
        } else {
          // Jika komponen sudah unmount saat kamera selesai loading, langsung matikan
          scanner.stop().then(() => scanner.clear()).catch(() => {});
        }
      } catch (err) {
        console.error('Gagal membuka kamera:', err);
        if (isMounted) setIsScanning(false);
      }
    };

    const timer = setTimeout(startScanner, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      
      // Hanya panggil stop() jika kamera benar-benar sedang menyala
      if (scannerRef.current && isScanningRef.current) {
        isScanningRef.current = false;
        scannerRef.current.stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => { /* Abaikan error saat unmount */ });
      }
    };
  }, [isScanning, onScanSuccess]);

  const handleStop = () => {
    if (scannerRef.current && isScanningRef.current) {
      isScanningRef.current = false;
      scannerRef.current.stop().then(() => {
        scannerRef.current?.clear();
        setIsScanning(false);
      }).catch(console.error);
    } else {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className={isScanning ? "block" : "hidden"}>
        <div id="qr-reader" className="w-full rounded-xl overflow-hidden border-2 border-primary/50 bg-black" />
      </div>

      {!isScanning ? (
        <Button onClick={() => setIsScanning(true)} className="w-full h-16 text-lg" disabled={isProcessing}>
          <Camera className="w-6 h-6 mr-2" /> Buka Kamera Scanner
        </Button>
      ) : (
        <Button variant="destructive" className="w-full" onClick={handleStop}>
          <X className="w-4 h-4 mr-2" /> Tutup Kamera
        </Button>
      )}
    </div>
  );
}