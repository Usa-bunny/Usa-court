"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAllLapanganAktif } from "@/hooks/use-lapangan";
import { useDetailLapangan, useJadwalTerisi } from "@/hooks/use-jadwal";
import { usePenyewaList, useCreateBookingByPetugas } from "@/hooks/use-booking";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sun,
  Moon,
  CalendarCheck,
  CreditCard,
  UserPlus,
  User as UserIcon,
  Search,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { toast } from "sonner";
import { DatePickerHorizontal } from "@/components/penyewa/date-picker-horizontal";
import { getHargaPerJam, hitungTotalBiayaClient } from "@/lib/pricing";

export default function BuatBookingPetugasPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [userType, setUserType] = useState<"terdaftar" | "walkin">("terdaftar");
  const [penyewaId, setPenyewaId] = useState<string>("");
  const [walkinNama, setWalkinNama] = useState("");
  const [walkinHp, setWalkinHp] = useState("");
  const [searchUser, setSearchUser] = useState("");

  const [lapanganId, setLapanganId] = useState<string>("");
  const [searchLapangan, setSearchLapangan] = useState("");

  const [tanggal, setTanggal] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);

  const [showConfirm, setShowConfirm] = useState(false);

  const { data: resPenyewa } = usePenyewaList();
  const penyewaList = resPenyewa?.success ? resPenyewa.data : [];
  const filteredPenyewa = penyewaList?.filter(
    (p) =>
      p.nama.toLowerCase().includes(searchUser.toLowerCase()) ||
      p.username.toLowerCase().includes(searchUser.toLowerCase()),
  );

  const { data: resLapangan } = useAllLapanganAktif();
  const lapanganList = resLapangan?.success ? resLapangan.data : [];
  const filteredLapangan = lapanganList?.filter((l) =>
    l.nama.toLowerCase().includes(searchLapangan.toLowerCase()),
  );

  const { data: resDetail } = useDetailLapangan(Number(lapanganId));
  const lapangan = resDetail?.success ? resDetail.data : null;

  const { data: resJadwal } = useJadwalTerisi(Number(lapanganId), tanggal);
  const jadwalTerisi = resJadwal?.success ? resJadwal.data : [];

  const { mutate: createBooking, isPending } = useCreateBookingByPetugas();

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
      if (isJamTerisi(i) || isJamLewat(i)) adaYangTerisi = true;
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

  const hitungTotal = () => {
    if (!lapangan || selectedStart === null || selectedEnd === null) return 0;
    return hitungTotalBiayaClient(
      lapangan.tarif,
      tanggal,
      selectedStart,
      selectedEnd,
      lapangan.jam_mulai_lampu,
    );
  };

  const handleNext = () => {
    if (step === 1) {
      if (userType === "terdaftar" && !penyewaId)
        return toast.error("Pilih penyewa terlebih dahulu.");
      if (userType === "walkin" && !walkinNama)
        return toast.error("Masukkan nama penyewa walk-in.");
    }
    if (step === 2 && !lapanganId) {
      return toast.error("Pilih lapangan terlebih dahulu.");
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handlePreSubmit = () => {
    if (selectedStart === null || selectedEnd === null)
      return toast.error("Pilih jam bermain.");
    setShowConfirm(true);
  };

  const executeSubmit = (
    statusPembayaran: "dibayar" | "menunggu_pembayaran",
  ) => {
    createBooking(
      {
        user_id: userType === "terdaftar" ? Number(penyewaId) : undefined,
        nama_walkin: userType === "walkin" ? walkinNama : undefined,
        no_hp_walkin: userType === "walkin" ? walkinHp : undefined,
        lapangan_id: Number(lapanganId),
        tanggal,
        jam_mulai: `${selectedStart?.toString().padStart(2, "0")}:00:00`,
        jam_selesai: `${selectedEnd?.toString().padStart(2, "0")}:00:00`,
        status_pembayaran: statusPembayaran,
      },
      {
        onSuccess: (res) => {
          if (res.success) {
            toast.success(
              `Booking berhasil! Total: Rp ${res.data.total.toLocaleString("id-ID")}`,
            );
            setShowConfirm(false);
            router.push("/daftar-booking");
          } else {
            toast.error(res.error);
          }
        },
      },
    );
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {[1, 2, 3].map((num) => (
        <div key={num} className="flex items-center">
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors",
              step === num
                ? "border-primary bg-primary text-primary-foreground"
                : step > num
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-muted text-muted-foreground",
            )}
          >
            {step > num ? <Check className="w-4 h-4" /> : num}
          </div>
          <span
            className={cn(
              "ml-2 text-sm font-medium hidden sm:block",
              step >= num ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {num === 1 ? "Penyewa" : num === 2 ? "Lapangan" : "Jadwal"}
          </span>
          {num < 3 && (
            <div
              className={cn(
                "w-8 sm:w-16 h-0.5 mx-2 sm:mx-4",
                step > num ? "bg-primary" : "bg-muted",
              )}
            />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <PageHeader
        title="Buat Booking Baru"
        description="Ikuti 3 langkah mudah untuk membuat pesanan penyewa."
      />

      <StepIndicator />

      <Card className="min-h-112.5">
        <CardContent className="p-6">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="text-center space-y-2 mb-6">
                <h2 className="text-2xl font-bold">Siapa yang akan bermain?</h2>
                <p className="text-muted-foreground">
                  Pilih penyewa terdaftar atau daftarkan tamu walk-in.
                </p>
              </div>

              <Tabs
                value={userType}
                onValueChange={(v) => setUserType(v as any)}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
                  <TabsTrigger value="terdaftar">
                    <UserIcon className="w-4 h-4 mr-2" />
                    Penyewa Terdaftar
                  </TabsTrigger>
                  <TabsTrigger value="walkin">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Walk-in (Tamu)
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="terdaftar" className="space-y-4">
                  <div className="relative max-w-md mx-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama atau username..."
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                      className="pl-9 h-12"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-75 overflow-y-auto p-2">
                    {filteredPenyewa?.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setPenyewaId(p.id.toString())}
                        className={cn(
                          "p-4 rounded-xl border-2 cursor-pointer transition-all hover:border-primary/50",
                          penyewaId === p.id.toString()
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-muted",
                        )}
                      >
                        <p className="font-bold text-lg">{p.nama}</p>
                        <p className="text-sm text-muted-foreground">
                          @{p.username}
                        </p>
                      </div>
                    ))}
                    {filteredPenyewa?.length === 0 && (
                      <div className="col-span-full text-center py-8 text-muted-foreground">
                        Penyewa tidak ditemukan.
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent
                  value="walkin"
                  className="max-w-md mx-auto py-6 space-y-6"
                >
                  <div className="space-y-3">
                    <Label className="text-base">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="Masukkan nama tamu..."
                      value={walkinNama}
                      onChange={(e) => setWalkinNama(e.target.value)}
                      className="h-14 text-lg px-4"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-base">No. HP (Opsional)</Label>
                    <Input
                      placeholder="08xxxxxxxxxx"
                      value={walkinHp}
                      onChange={(e) => setWalkinHp(e.target.value)}
                      className="h-14 text-lg px-4"
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="text-center space-y-2 mb-6">
                <h2 className="text-2xl font-bold">Pilih Lapangan</h2>
                <p className="text-muted-foreground">
                  Lapangan mana yang akan digunakan?
                </p>
              </div>

              <div className="relative max-w-md mx-auto mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari lapangan..."
                  value={searchLapangan}
                  onChange={(e) => setSearchLapangan(e.target.value)}
                  className="pl-9 h-12"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-h-87.5 overflow-y-auto p-2">
                {filteredLapangan?.map((l) => (
                  <div
                    key={l.id}
                    onClick={() => {
                      setLapanganId(l.id.toString());
                      setSelectedStart(null);
                      setSelectedEnd(null);
                    }}
                    className={cn(
                      "rounded-xl border-2 overflow-hidden cursor-pointer transition-all hover:border-primary/50 group",
                      lapanganId === l.id.toString()
                        ? "border-primary shadow-md"
                        : "border-muted",
                    )}
                  >
                    <div className="h-32 w-full bg-muted relative overflow-hidden">
                      {l.gambar ? (
                        <img
                          src={l.gambar}
                          alt={l.nama}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          No Image
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-card">
                      <p className="font-bold text-lg">{l.nama}</p>
                      <p className="text-sm text-primary font-medium">
                        {l.jenis_nama}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && lapangan && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Pilih Jadwal</h2>
                  <p className="text-muted-foreground">
                    {lapangan.nama} -{" "}
                    {format(new Date(tanggal), "EEEE, dd MMMM yyyy", {
                      locale: localeId,
                    })}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <DatePickerHorizontal
                  selectedDate={tanggal}
                  onSelectDate={(val) => {
                    setTanggal(val);
                    setSelectedStart(null);
                    setSelectedEnd(null);
                  }}
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {Array.from(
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
                    const harga = getHargaPerJam(
                      lapangan.tarif,
                      tanggal,
                      jam,
                      lapangan.jam_mulai_lampu,
                    );
                    const isMalam =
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
                          "h-auto py-3 flex flex-col items-center justify-center rounded-xl border-2",
                          (terisi || lewat) &&
                            "opacity-60 bg-muted border-transparent",
                        )}
                      >
                        <span className="font-bold">
                          {jam.toString().padStart(2, "0")}:00 -{" "}
                          {(jam + 1).toString().padStart(2, "0")}:00
                        </span>
                        <span
                          className={cn(
                            "text-xs mt-1 flex items-center gap-1",
                            isSelected
                              ? "text-primary-foreground/90"
                              : "text-muted-foreground",
                          )}
                        >
                          {terisi ? (
                            "Terisi"
                          ) : lewat ? (
                            "Lewat"
                          ) : (
                            <>
                              {isMalam ? (
                                <Moon className="w-3 h-3" />
                              ) : (
                                <Sun className="w-3 h-3" />
                              )}{" "}
                              Rp {harga.toLocaleString("id-ID")}
                            </>
                          )}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="p-4 flex items-center justify-between shadow-sm bg-muted/30">
        <Button
          variant="outline"
          size="lg"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1 || isPending}
        >
          <ChevronLeft className="w-4 h-4 mr-2" /> Sebelumnya
        </Button>

        {step < 3 ? (
          <Button size="lg" onClick={handleNext}>
            Selanjutnya <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-muted-foreground">Total Biaya</p>
              <p className="font-bold text-primary text-xl">
                Rp {hitungTotal().toLocaleString("id-ID")}
              </p>
            </div>
            <Button
              onClick={handlePreSubmit}
              disabled={isPending || selectedStart === null}
              size="lg"
              className="rounded-xl"
            >
              <CalendarCheck className="w-5 h-5 mr-2" /> Proses Booking
            </Button>
          </div>
        )}
      </Card>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Konfirmasi Pembayaran</DialogTitle>
            <DialogDescription>
              Apakah Anda sudah menerima uang pembayaran dari penyewa?
            </DialogDescription>
          </DialogHeader>
          <div className="bg-muted p-4 rounded-lg space-y-3 my-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Penyewa</span>
              <span className="font-bold">
                {userType === "terdaftar"
                  ? penyewaList?.find((p) => p.id.toString() === penyewaId)
                      ?.nama
                  : walkinNama}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Lapangan</span>
              <span>{lapangan?.nama}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Jadwal</span>
              <span>
                {selectedStart?.toString().padStart(2, "0")}:00 -{" "}
                {selectedEnd?.toString().padStart(2, "0")}:00
              </span>
            </div>
            <div className="border-t pt-3 flex justify-between items-center">
              <span className="font-semibold">Total Tagihan</span>
              <span className="font-bold text-primary text-2xl">
                Rp {hitungTotal().toLocaleString("id-ID")}
              </span>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-2">
            <Button
              variant="outline"
              className="flex-1 h-12"
              onClick={() => executeSubmit("menunggu_pembayaran")}
              disabled={isPending}
            >
              Bayar Nanti
            </Button>
            <Button
              className="flex-1 h-12 bg-green-600 hover:bg-green-700"
              onClick={() => executeSubmit("dibayar")}
              disabled={isPending}
            >
              <CreditCard className="w-4 h-4 mr-2" /> Terima Uang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
