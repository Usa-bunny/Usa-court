"use client";

import { useState } from "react";
import Link from "next/link";
import { useMyBookings, useCancelBooking } from "@/hooks/use-booking";
import { PageHeader } from "@/components/shared/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Printer, XCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function BookingSayaPage() {
  const { data: res, isLoading } = useMyBookings();
  const { mutate: cancelBooking, isPending } = useCancelBooking();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const bookings = res?.success ? res.data : [];

  const handleCancelClick = (id: number) => setSelectedId(id);

  const confirmCancel = () => {
    if (!selectedId) return;

    cancelBooking(selectedId, {
      onSuccess: (result) => {
        if (result.success) {
          toast.success("Booking berhasil dibatalkan");
          setSelectedId(null);
        } else {
          toast.error(result.error);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Saya"
        description="Lihat riwayat, cetak bukti, atau batalkan booking."
      />

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Lapangan</TableHead>
              <TableHead>Tanggal & Jam</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : bookings?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  Belum ada booking.
                </TableCell>
              </TableRow>
            ) : (
              bookings?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    BK-{item.id.toString().padStart(4, "0")}
                  </TableCell>
                  <TableCell>{item.lapangan}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-medium">
                        {format(parseISO(item.tanggal), "dd MMM yyyy", {
                          locale: localeId,
                        })}
                      </p>
                      <p className="text-muted-foreground">
                        {item.jam_mulai.substring(0, 5)} -{" "}
                        {item.jam_selesai.substring(0, 5)}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    Rp {Number(item.total_biaya).toLocaleString("id-ID")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {item.status !== "dibatalkan" && (
                        <Link href={`/booking-saya/${item.id}`}>
                          <Button size="sm" variant="outline" className="h-8">
                            <Printer className="w-4 h-4 mr-1" /> Details
                          </Button>
                        </Link>
                      )}
                      {item.status === "menunggu_pembayaran" && (
                        <Link href={`/pembayaran/${item.id}`}>
                          <Button size="sm" variant="default" className="h-8">
                            <Printer className="w-4 h-4 mr-1" /> Bayar
                          </Button>
                        </Link>
                      )}

                      {item.status === "menunggu_pembayaran" && (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-8"
                          onClick={() => handleCancelClick(item.id)}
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

      <Dialog
        open={!!selectedId}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Batalkan Booking?</DialogTitle>
            <DialogDescription>
              Tindakan ini tidak dapat dikembalikan. Anda yakin ingin
              membatalkan jadwal bermain ini?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedId(null)}>
              Kembali
            </Button>
            <Button
              variant="destructive"
              onClick={confirmCancel}
              disabled={isPending}
            >
              {isPending ? "Memproses..." : "Ya, Batalkan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
