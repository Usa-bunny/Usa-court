"use client";

import { useQuery } from "@tanstack/react-query";
import { getBookingByIdAction } from "@/actions/booking.action";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { use } from "react"; // React.use() untuk unwrap params di Next.js 15+
import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";
import QRCode from "react-qr-code";

export default function BuktiBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Unwrap params menggunakan React.use()
  const { id } = use(params);

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBookingByIdAction(Number(id)),
  });

  if (isLoading)
    return <div className="p-8 text-center">Memuat bukti booking...</div>;
  if (!booking)
    return (
      <div className="p-8 text-center text-red-500">
        Booking tidak ditemukan.
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Tombol Navigasi (Sembunyikan saat print) */}
      <div className="flex justify-between print:hidden">
        <Link href="/booking-saya">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
          </Button>
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" /> Cetak Bukti
        </Button>
      </div>

      {/* Area yang akan dicetak */}
      <div className="bg-white p-8 rounded-lg border shadow-sm print:shadow-none print:border-2 print:border-black">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold uppercase tracking-wide">
            Bukti Booking Lapangan
          </h1>
          <p className="text-muted-foreground">Sewa Lapangan USA Court</p>
          <hr className="my-4 border-t-2 border-black" />
        </div>

        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">
              Kode Booking
            </span>
            <span className="col-span-2 font-bold text-lg">
              BK-{booking.id.toString().padStart(4, "0")}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">
              Nama Penyewa
            </span>
            <span className="col-span-2">{booking.penyewa}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">
              Lapangan
            </span>
            <span className="col-span-2">{booking.lapangan}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">Tanggal</span>
            <span className="col-span-2">
              {format(parseISO(booking.tanggal), "EEEE, dd MMMM yyyy", {
                locale: localeId,
              })}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">Waktu</span>
            <span className="col-span-2">
              {booking.jam_mulai.substring(0, 5)} -{" "}
              {booking.jam_selesai.substring(0, 5)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">
              Total Biaya
            </span>
            <span className="col-span-2 font-bold text-lg">
              Rp {Number(booking.total_biaya).toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center mt-8 pt-6 border-t border-dashed border-gray-300">
            <p className="text-xs font-semibold mb-2">
              Tunjukkan QR ini ke Petugas
            </p>
            <QRCode
              value={`USA-COURT-BK-${booking.id}`}
              size={128}
              className="print:block"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <span className="font-semibold text-muted-foreground">Status</span>
            <span className="col-span-2 font-bold uppercase">
              {booking.status.replace("_", " ")}
            </span>
          </div>
        </div>

        <div className="mt-12 text-center text-xs text-muted-foreground print:text-black">
          <p>Terima kasih telah menggunakan layanan kami.</p>
          <p>Harap tunjukkan bukti ini kepada petugas saat tiba di lokasi.</p>
        </div>
      </div>
    </div>
  );
}
