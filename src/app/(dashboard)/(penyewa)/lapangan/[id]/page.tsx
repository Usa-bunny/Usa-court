"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useDetailLapangan } from "@/hooks/use-jadwal";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Clock, Sun, Moon, CalendarCheck, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { createUlasanAction } from "@/actions/lapangan.action";

export default function DetailLapanganPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: res, isLoading, refetch } = useDetailLapangan(Number(id));

  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const lapangan = res?.success ? res.data : null;

  if (isLoading) return <div className="text-center py-20 animate-pulse">Memuat data...</div>;
  if (!lapangan) return <div className="text-center py-20 text-destructive">Lapangan tidak ditemukan.</div>;

  const weekdaySiang = lapangan.tarif.find((t) => t.tipe_hari === "weekday" && t.pakai_lampu === 0)?.harga_per_jam;
  const weekdayMalam = lapangan.tarif.find((t) => t.tipe_hari === "weekday" && t.pakai_lampu === 1)?.harga_per_jam;
  const weekendSiang = lapangan.tarif.find((t) => t.tipe_hari === "weekend" && t.pakai_lampu === 0)?.harga_per_jam;
  const weekendMalam = lapangan.tarif.find((t) => t.tipe_hari === "weekend" && t.pakai_lampu === 1)?.harga_per_jam;

  const handleSubmitUlasan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await createUlasanAction({ lapangan_id: lapangan.id, rating, komentar });
    setIsSubmitting(false);

    if (result.success) {
      toast.success("Ulasan berhasil dikirim!");
      setKomentar("");
      setRating(5);
      refetch();
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <Link href="/lapangan">
        <Button variant="ghost" className="mb-2 -ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Daftar
        </Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="relative h-64 md:h-80 w-full rounded-2xl overflow-hidden shadow-lg bg-muted">
            {lapangan.gambar ? (
              <img src={lapangan.gambar} alt={lapangan.nama} className="object-cover w-full h-full" />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No Image</div>
            )}
          </div>
          
          {lapangan.latitude && lapangan.longitude && (
            <div className="rounded-2xl overflow-hidden shadow-sm border">
              <iframe
                width="100%"
                height="200"
                frameBorder="0"
                scrolling="no"
                marginHeight={0}
                marginWidth={0}
                src={`https://maps.google.com/maps?q=${lapangan.latitude},${lapangan.longitude}&z=15&output=embed`}
              ></iframe>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{lapangan.nama}</h1>
            <p className="text-primary font-semibold text-lg">{lapangan.jenis}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full">
              <Clock className="w-4 h-4" /> {lapangan.jam_buka.substring(0, 5)} - {lapangan.jam_tutup.substring(0, 5)}
            </div>
            <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full">
              <Sun className="w-4 h-4 text-orange-500" /> Lampu mulai {lapangan.jam_mulai_lampu.substring(0, 5)}
            </div>
          </div>

          {lapangan.alamat && (
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <p>{lapangan.alamat}</p>
            </div>
          )}

          {lapangan.fasilitas && Array.isArray(lapangan.fasilitas) && lapangan.fasilitas.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">Fasilitas:</p>
              <div className="flex flex-wrap gap-2">
                {lapangan.fasilitas.map((f: string, i: number) => (
                  <Badge key={i} variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{f}</Badge>
                ))}
              </div>
            </div>
          )}

          <Card className="rounded-2xl shadow-sm border-muted">
            <CardContent className="p-0">
              <div className="grid grid-cols-2 divide-x">
                <div className="p-5 space-y-4">
                  <p className="font-semibold text-center border-b pb-2">Weekday (Sen-Jum)</p>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1.5"><Sun className="w-4 h-4 text-orange-500" /> Siang</span>
                    <span className="font-bold">Rp {Number(weekdaySiang || 0).toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1.5"><Moon className="w-4 h-4 text-blue-500" /> Malam</span>
                    <span className="font-bold">Rp {Number(weekdayMalam || 0).toLocaleString("id-ID")}</span>
                  </div>
                </div>
                <div className="p-5 space-y-4 bg-muted/10">
                  <p className="font-semibold text-center border-b pb-2">Weekend (Sab-Min)</p>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1.5"><Sun className="w-4 h-4 text-orange-500" /> Siang</span>
                    <span className="font-bold">Rp {Number(weekendSiang || 0).toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1.5"><Moon className="w-4 h-4 text-blue-500" /> Malam</span>
                    <span className="font-bold">Rp {Number(weekendMalam || 0).toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Link href={`/booking/${lapangan.id}`} className="block w-full">
            <Button size="lg" className="w-full text-lg h-14 rounded-xl shadow-md">
              <CalendarCheck className="w-5 h-5 mr-2" /> Pesan Lapangan Ini
            </Button>
          </Link>
        </div>
      </div>

      {lapangan.gallery && lapangan.gallery.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Galeri Foto</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {lapangan.gallery.map((img: any, i: number) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden shadow-sm border">
                <img src={img.url} alt={`Galeri ${i}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6 pt-6 border-t">
        <h2 className="text-2xl font-bold">Ulasan & Rating</h2>
        
        <Card className="bg-muted/30">
          <CardContent className="p-6">
            <form onSubmit={handleSubmitUlasan} className="space-y-4">
              <p className="font-semibold">Beri Ulasan Anda</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button type="button" key={star} onClick={() => setRating(star)}>
                    <Star className={`w-6 h-6 ${rating >= star ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
              <Textarea 
                placeholder="Bagaimana pengalaman bermain Anda di lapangan ini?" 
                value={komentar} 
                onChange={(e) => setKomentar(e.target.value)} 
                required 
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Mengirim..." : "Kirim Ulasan"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {lapangan.reviews && lapangan.reviews.length > 0 ? (
            lapangan.reviews.map((rev: any) => (
              <Card key={rev.id}>
                <CardContent className="p-4 flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0">
                    {rev.nama.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{rev.nama}</p>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-3.5 h-3.5 ${rev.rating >= star ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm mt-1 text-muted-foreground">{rev.komentar}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-muted-foreground text-sm text-center py-4">Belum ada ulasan untuk lapangan ini.</p>
          )}
        </div>
      </div>
    </div>
  );
}