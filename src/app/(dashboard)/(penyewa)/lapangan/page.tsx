'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAllLapanganAktif } from '@/hooks/use-lapangan';
import { PageHeader } from '@/components/shared/page-header';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Search, MapPin, Clock } from 'lucide-react';

export default function DaftarLapanganPage() {
  const [search, setSearch] = useState('');
  const { data: lapanganList, isLoading } = useAllLapanganAktif();

  const filteredData = lapanganList?.filter((lap) => 
    lap.nama.toLowerCase().includes(search.toLowerCase()) ||
    lap.jenis_nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Daftar Lapangan" 
        description="Pilih lapangan favoritmu dan mulai bermain."
      />

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Cari nama atau jenis lapangan..." 
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12">Memuat lapangan...</div>
      ) : filteredData?.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">Lapangan tidak ditemukan.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredData?.map((lap) => (
            <Link key={lap.id} href={`/lapangan/${lap.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                <div className="relative h-48 w-full bg-muted">
                  <img src={lap.gambar || ''} alt={lap.nama} className="object-cover w-full h-full" />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-bold text-lg">{lap.nama}</h3>
                  <p className="text-sm text-primary font-medium mb-3">{lap.jenis_nama}</p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{lap.jam_buka.substring(0,5)} - {lap.jam_tutup.substring(0,5)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}