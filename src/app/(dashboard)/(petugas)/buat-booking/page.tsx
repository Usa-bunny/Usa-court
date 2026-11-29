"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAllLapanganAktif } from "@/hooks/use-lapangan";
import { useDetailLapangan, useJadwalTerisi } from "@/hooks/use-jadwal";
import { usePenyewaList, useCreateBookingByPetugas } from "@/hooks/use-booking";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sun, Moon, CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export default function BuatBookingPetugasPage() {
  const router = useRouter();

  // State Form
  const [penyewaId, setPenyewaId] = useState<string>("");
  const [lapanganId, setLapanganId] = useState<string>("");
  const [tanggal, setTanggal] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);

  // Fetch Data
  const { data: penyewaList } = usePenyewaList();
  const { data: lapanganList } = useAllLapanganAktif();

  // Fetch detail lapangan (hanya jika lapanganId sudah dipilih)
  const { data: lapangan } = useDetailLapangan(Number(lapanganId));
  const { data: jadwalTerisi } = useJadwalTerisi(Number(lapanganId), tanggal);

  const { mutate: createBooking, isPending } = useCreateBookingByPetugas();

  // Logic Cek Jam & Harga (Sama seperti halaman Penyewa)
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
      return jam <= now.getHours();
    }
    return false;
  };

  const getHargaPerJam = (jam: number) => {
    if (!lapangan) return 0;
    const dateObj = new Date(tanggal);
    const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
    const tipeHari = isWeekend ? "weekend" : "weekday";
    const pakaiLampu =
      jam >= parseInt(lapangan.jam_mulai_lampu.split(":")[0]) ? 1 : 0;

    const tarif = lapangan.tarif.find(
      (t) => t.tipe_hari === tipeHari && t.pakai_lampu === pakaiLampu,
    );
    return tarif ? Number(tarif.harga_per_jam) : 0;
  };

  const handlePilihJam = (jam: number) => {
    if (isJamTerisi(jam) || isJamLewat(jam)) return;

    if (
      selectedStart === null ||
      (selectedStart !== null && selectedEnd !== null)
    ) {
      setSelectedStart(jam);
      setSelectedEnd(null);
    } else if (jam > selectedStart) {
      // Cek bentrok di tengah range
      let adaYangTerisi = false;
      for (let i = selectedStart; i < jam; i++) {
        if (isJamTerisi(i) || isJamLewat(i)) adaYangTerisi = true;
      }
      if (adaYangTerisi) {
        alert("Tidak bisa memilih rentang jam yang melewati jam terisi/lewat.");
        setSelectedStart(jam);
        setSelectedEnd(null);
      } else {
        setSelectedEnd(jam);
      }
    } else {
      setSelectedStart(jam);
      setSelectedEnd(null);
    }
  };

  const hitungTotal = () => {
    if (selectedStart === null || selectedEnd === null) return 0;
    let total = 0;
    for (let i = selectedStart; i < selectedEnd; i++) {
      total += getHargaPerJam(i);
    }
    return total;
  };

  const handleSubmit = () => {
    if (
      !penyewaId ||
      !lapanganId ||
      selectedStart === null ||
      selectedEnd === null
    ) {
      return alert("Lengkapi semua data terlebih dahulu.");
    }

    createBooking(
      {
        user_id: Number(penyewaId),
        lapangan_id: Number(lapanganId),
        tanggal: tanggal,
        jam_mulai: `${selectedStart.toString().padStart(2, "0")}:00:00`,
        jam_selesai: `${selectedEnd.toString().padStart(2, "0")}:00:00`,
      },
      {
        onSuccess: (res) => {
          if (res.error) alert(res.error);
          else {
            alert(
              `Booking atas nama penyewa berhasil dibuat! Total: Rp ${res.total?.toLocaleString("id-ID")}`,
            );
            router.push("/daftar-booking"); // Langsung lempar ke tabel agar bisa langsung konfirmasi bayar
          }
        },
      },
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Buat Booking Baru"
        description="Buatkan pesanan untuk penyewa yang datang langsung ke lokasi."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Kolom Kiri: Form Data */}
        <Card className="col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Informasi Pesanan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Pilih Penyewa</Label>
              <Select
                value={penyewaId}
                onValueChange={(val) => setPenyewaId(val || "")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Cari/Pilih Penyewa" />
                </SelectTrigger>
                <SelectContent>
                  {penyewaList?.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nama} ({p.username})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Pilih Lapangan</Label>
              <Select
                value={lapanganId}
                onValueChange={(val) => {
                  setLapanganId(val || "");
                  setSelectedStart(null);
                  setSelectedEnd(null);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Lapangan" />
                </SelectTrigger>
                <SelectContent>
                  {lapanganList?.map((l) => (
                    <SelectItem key={l.id} value={l.id.toString()}>
                      {l.nama} - {l.jenis_nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tanggal Bermain</Label>
              <Input
                type="date"
                value={tanggal}
                min={new Date().toISOString().split("T")[0]} // Tidak bisa pilih masa lalu
                onChange={(e) => {
                  setTanggal(e.target.value);
                  setSelectedStart(null);
                  setSelectedEnd(null);
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Kolom Kanan: Jadwal & Harga */}
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>
              {lapangan
                ? `Jadwal ${lapangan.nama} - ${format(new Date(tanggal), "dd MMM yyyy", { locale: localeId })}`
                : "Pilih Lapangan Terlebih Dahulu"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!lapanganId ? (
              <div className="text-center py-12 text-muted-foreground">
                Silakan pilih lapangan di form sebelah kiri.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {lapangan &&
                    Array.from(
                      {
                        length:
                          parseInt(lapangan.jam_tutup.split(":")[0]) -
                          parseInt(lapangan.jam_buka.split(":")[0]),
                      },
                      (_, i) => parseInt(lapangan.jam_buka.split(":")[0]) + i,
                    ).map((jam) => {
                      const terisi = isJamTerisi(jam);
                      const lewat = isJamLewat(jam);
                      const isSelected =
                        selectedStart !== null &&
                        jam >= selectedStart &&
                        (selectedEnd === null
                          ? jam === selectedStart
                          : jam < selectedEnd);
                      const harga = getHargaPerJam(jam);
                      const isMalam =
                        lapangan &&
                        jam >= parseInt(lapangan.jam_mulai_lampu.split(":")[0]);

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
                            "h-auto py-3 flex flex-col items-center justify-center",
                            (terisi || lewat) &&
                              "opacity-50 cursor-not-allowed bg-muted",
                          )}
                        >
                          <span className="font-bold">
                            {jam.toString().padStart(2, "0")}:00 -{" "}
                            {(jam + 1).toString().padStart(2, "0")}:00
                          </span>
                          {terisi ? (
                            <span className="text-xs font-medium mt-1">
                              Terisi
                            </span>
                          ) : lewat ? (
                            <span className="text-xs font-medium mt-1">
                              Lewat
                            </span>
                          ) : (
                            <span
                              className={cn(
                                "text-xs mt-1 flex items-center gap-1",
                                isSelected
                                  ? "text-primary-foreground/80"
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
                          )}
                        </Button>
                      );
                    })}
                </div>

                {selectedStart !== null && selectedEnd !== null && (
                  <div className="bg-primary/5 p-4 rounded-lg border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-primary">
                        {selectedStart.toString().padStart(2, "0")}:00 -{" "}
                        {selectedEnd.toString().padStart(2, "0")}:00
                        <span className="ml-2 font-normal text-muted-foreground">
                          ({selectedEnd - selectedStart} Jam)
                        </span>
                      </p>
                      <p className="text-xl font-bold mt-1">
                        Total: Rp {hitungTotal().toLocaleString("id-ID")}
                      </p>
                    </div>
                    <Button
                      onClick={handleSubmit}
                      disabled={isPending}
                      className="w-full sm:w-auto h-12 px-8"
                    >
                      <CalendarCheck className="w-4 h-4 mr-2" />
                      {isPending ? "Memproses..." : "Simpan Booking"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
