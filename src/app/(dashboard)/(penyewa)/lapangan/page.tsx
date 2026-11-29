"use client";

import { useState } from "react";
import { useAllLapanganAktif } from "@/hooks/use-lapangan";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { LapanganCard } from "@/components/penyewa/lapangan-card";

export default function DaftarLapanganPage() {
  const [search, setSearch] = useState("");
  const { data: res, isLoading } = useAllLapanganAktif();

  const lapanganList = res?.success ? res.data : [];

  const filteredData = lapanganList?.filter(
    (lap) =>
      lap.nama.toLowerCase().includes(search.toLowerCase()) ||
      lap.jenis_nama.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Daftar Lapangan"
        description="Pilih lapangan favoritmu dan mulai bermain."
      />

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama atau jenis lapangan..."
          className="pl-10 rounded-xl bg-card"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : filteredData?.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground bg-card rounded-xl border border-dashed">
          Lapangan tidak ditemukan.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredData?.map((lap) => (
            <LapanganCard key={lap.id} lapangan={lap} />
          ))}
        </div>
      )}
    </div>
  );
}
