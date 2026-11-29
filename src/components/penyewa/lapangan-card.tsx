import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";

interface LapanganCardProps {
  lapangan: {
    id: number;
    nama: string;
    jenis_nama: string;
    gambar: string | null;
    jam_buka: string;
    jam_tutup: string;
  };
}

export function LapanganCard({ lapangan }: LapanganCardProps) {
  return (
    <Link href={`/lapangan/${lapangan.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer h-full group">
        <div className="relative h-48 w-full bg-muted overflow-hidden">
          {lapangan.gambar ? (
            <img 
              src={lapangan.gambar} 
              alt={lapangan.nama} 
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" 
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">No Image</div>
          )}
        </div>
        <CardContent className="p-5">
          <h3 className="font-bold text-lg text-foreground line-clamp-1">{lapangan.nama}</h3>
          <p className="text-sm text-primary font-semibold mb-3">{lapangan.jenis_nama}</p>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{lapangan.jam_buka.substring(0, 5)} - {lapangan.jam_tutup.substring(0, 5)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}