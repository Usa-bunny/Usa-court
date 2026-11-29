"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDetailLapangan, useJadwalTerisi } from "@/hooks/use-jadwal";
import { useCreateBooking } from "@/hooks/use-booking";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ArrowLeft, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DatePickerHorizontal } from "@/components/penyewa/date-picker-horizontal";
import { getHargaPerJam, hitungTotalBiayaClient } from "@/lib/pricing";
import { toast } from "sonner";

export default function FormBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const lapanganId = Number(id);

  const { data: resLapangan, isLoading: loadingLapangan } =
    useDetailLapangan(lapanganId);
  const lapangan = resLapangan?.success ? resLapangan.data : null;

  const [tanggal, setTanggal] = useState(
    new Date().toISOString().split("T")[0],
  );
  const { data: resJadwal } = useJadwalTerisi(lapanganId, tanggal);
  const jadwalTerisi = resJadwal?.success ? resJadwal.data : [];

  const { mutate: createBooking, isPending } = useCreateBooking();
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);

  const isJamTerisi = (jam: number) => {
    return jadwalTerisi?.some((b) => {
      const start = parseInt(b.jam_mulai.split(":")[0]);
      const end = parseInt(b.jam_selesai.split(":")[0]);
      return jam >= start && jam < end;
    });
  };

  const isJamLewat = (jam: number) => {
    const now = new Date();
    const selectedDate = new Date(tanggal);

    if (selectedDate.setHours(0, 0, 0, 0) === now.setHours(0, 0, 0, 0)) {
      const slotTime = new Date(tanggal);
      slotTime.setHours(jam, 0, 0, 0);
      const minTime = new Date(now.getTime() + 60 * 60 * 1000);
      return slotTime < minTime;
    }
    return false;
  };

  if (loadingLapangan)
    return (
      <div className="p-10 text-center animate-pulse">
        Memuat detail lapangan...
      </div>
    );
  if (!lapangan)
    return (
      <div className="p-10 text-center text-destructive">
        Lapangan tidak ditemukan.
      </div>
    );

  const jamBuka = parseInt(lapangan.jam_buka.split(":")[0]);
  const jamTutup = parseInt(lapangan.jam_tutup.split(":")[0]);
  const listJam = Array.from(
    { length: jamTutup - jamBuka },
    (_, i) => jamBuka + i,
  );

  const handlePilihJam = (jam: number) => {
    if (isJamTerisi(jam) || isJamLewat(jam)) return;

    if (selectedStart === null) {
      setSelectedStart(jam);
      setSelectedEnd(jam + 1);
      return;
    }

    if (jam === selectedStart) {
      setSelectedStart(null);
      setSelectedEnd(null);
      return;
    }

    if (jam < selectedStart) {
      setSelectedStart(jam);
      setSelectedEnd(jam + 1);
      return;
    }

    let adaYangTerisi = false;
    for (let i = selectedStart; i < jam; i++) {
      if (isJamTerisi(i) || isJamLewat(i)) {
        adaYangTerisi = true;
        break;
      }
    }

    if (adaYangTerisi) {
      toast.error(
        "Tidak bisa memilih rentang jam yang melewati jam terisi atau lewat.",
      );
      setSelectedStart(jam);
      setSelectedEnd(jam + 1);
    } else {
      setSelectedEnd(jam + 1);
    }
  };

  const totalBiaya =
    selectedStart !== null && selectedEnd !== null
      ? hitungTotalBiayaClient(
          lapangan.tarif,
          tanggal,
          selectedStart,
          selectedEnd,
          lapangan.jam_mulai_lampu,
        )
      : 0;

  const handleBooking = () => {
    if (selectedStart === null || selectedEnd === null) return;

    createBooking(
      {
        lapangan_id: lapanganId,
        tanggal: tanggal,
        jam_mulai: `${selectedStart.toString().padStart(2, "0")}:00:00`,
        jam_selesai: `${selectedEnd.toString().padStart(2, "0")}:00:00`,
      },
      {
        onSuccess: (res) => {
          if (res.success) {
            toast.success(
              `Booking Berhasil! Total: Rp ${res.data.total.toLocaleString("id-ID")}`,
            );
            router.push(`/pembayaran/${res.data.bookingId}`);
          } else {
            toast.error(res.error);
          }
        },
      },
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={`/lapangan`}>
        <Button variant="ghost" className="mb-2 -ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
        </Button>
      </Link>

      <PageHeader
        title={`Booking ${lapangan.nama}`}
        description="Pilih tanggal dan jam bermain Anda."
      />

      <div className="space-y-8">
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">1. Pilih Tanggal</h3>
          <DatePickerHorizontal
            selectedDate={tanggal}
            onSelectDate={(val) => {
              setTanggal(val);
              setSelectedStart(null);
              setSelectedEnd(null);
            }}
          />
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg">2. Pilih Jam</h3>
          <p className="text-sm text-muted-foreground">
            Klik pada jam untuk memilih (otomatis 1 jam). Klik jam lain yang
            berurutan untuk menambah durasi.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {listJam.map((jam) => {
              const terisi = isJamTerisi(jam);
              const lewat = isJamLewat(jam);
              const isSelected =
                selectedStart !== null &&
                jam >= selectedStart &&
                (selectedEnd === null
                  ? jam === selectedStart
                  : jam < selectedEnd);
              const harga = getHargaPerJam(
                lapangan.tarif,
                tanggal,
                jam,
                lapangan.jam_mulai_lampu,
              );
              const isMalam =
                jam >= parseInt(lapangan.jam_mulai_lampu.split(":")[0]);

              let statusLabel = "Tersedia";
              if (terisi) statusLabel = "Sudah Dipesan";
              else if (lewat) statusLabel = "Lewat";
              else if (isSelected) statusLabel = "Dipilih";

              return (
                <Button
                  key={jam}
                  variant={
                    terisi || lewat
                      ? "secondary"
                      : isSelected
                        ? "default"
                        : "outline"
                  }
                  disabled={terisi || lewat}
                  onClick={() => handlePilihJam(jam)}
                  className={cn(
                    "h-auto py-3 flex flex-col items-center justify-center relative rounded-xl border-2 transition-all",
                    (terisi || lewat) &&
                      "opacity-60 cursor-not-allowed bg-muted border-transparent",
                    isSelected &&
                      "border-primary ring-2 ring-primary/20 scale-[1.02]",
                    !terisi &&
                      !lewat &&
                      !isSelected &&
                      "hover:border-primary/50",
                  )}
                >
                  <span className="font-bold text-sm sm:text-base">
                    {jam.toString().padStart(2, "0")}:00 -{" "}
                    {(jam + 1).toString().padStart(2, "0")}:00
                  </span>

                  <div className="flex flex-col items-center mt-1">
                    <span
                      className={cn(
                        "text-xs font-semibold flex items-center gap-1",
                        isSelected
                          ? "text-primary-foreground/90"
                          : "text-muted-foreground",
                      )}
                    >
                      {isMalam ? (
                        <Moon className="w-3 h-3" />
                      ) : (
                        <Sun className="w-3 h-3" />
                      )}
                      Rp {harga.toLocaleString("id-ID")}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] mt-1 px-2 py-0.5 rounded-full font-medium",
                        isSelected
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : terisi
                            ? "bg-red-100 text-red-700"
                            : lewat
                              ? "bg-gray-200 text-gray-600"
                              : "bg-green-100 text-green-700",
                      )}
                    >
                      {statusLabel}
                    </span>
                  </div>
                </Button>
              );
            })}
          </div>
        </div>

        {selectedStart !== null && selectedEnd !== null && (
          <Card className="border-primary/50 shadow-lg bg-primary/5 rounded-2xl sticky bottom-6 z-10">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="space-y-1 text-center md:text-left">
                  <p className="text-sm font-medium text-muted-foreground">
                    Ringkasan Booking
                  </p>
                  <p className="text-lg font-bold">
                    {format(new Date(tanggal), "EEEE, dd MMMM yyyy", {
                      locale: localeId,
                    })}
                  </p>
                  <p className="font-semibold text-primary">
                    Jam {selectedStart.toString().padStart(2, "0")}:00 -{" "}
                    {selectedEnd.toString().padStart(2, "0")}:00
                    <span className="ml-2 font-normal text-muted-foreground">
                      ({selectedEnd - selectedStart} Jam)
                    </span>
                  </p>
                </div>
                <div className="text-center md:text-right">
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Biaya
                  </p>
                  <p className="text-3xl font-extrabold text-primary">
                    Rp {totalBiaya.toLocaleString("id-ID")}
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={handleBooking}
                  disabled={isPending}
                  className="w-full md:w-auto rounded-xl h-12 px-8"
                >
                  {isPending ? "Memproses..." : "Konfirmasi & Booking"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
