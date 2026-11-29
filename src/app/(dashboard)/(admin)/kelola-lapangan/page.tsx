'use client';

import { useState } from 'react';
import { useLapangan, useJenisLapangan, useCreateLapangan, useDeleteLapangan } from '@/hooks/use-lapangan';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, ImageIcon } from 'lucide-react';

export default function KelolaLapanganPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: lapanganList, isLoading } = useLapangan();
  const { data: jenisList } = useJenisLapangan();
  const { mutate: createLapangan, isPending: isCreating } = useCreateLapangan();
  const { mutate: deleteLapangan, isPending: isDeleting } = useDeleteLapangan();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createLapangan(formData, {
      onSuccess: (res) => {
        if (res.success) {
          setIsDialogOpen(false);
          alert('Lapangan berhasil ditambahkan!');
        } else {
          alert(res.error);
        }
      }
    });
  };

  const handleDelete = (id: number, nama: string) => {
    if (confirm(`Hapus lapangan ${nama}?`)) {
      deleteLapangan(id, {
        onSuccess: (res) => {
          if (res.error) alert(res.error);
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Kelola Lapangan" 
        description="Kelola informasi, gambar, jam operasional, dan status lapangan."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button><Plus className="w-4 h-4 mr-2" /> Tambah Lapangan</Button>} />
          <DialogContent className="sm:max-w-125">
            <DialogHeader>
              <DialogTitle>Tambah Lapangan Baru</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nama Lapangan</Label>
                <Input name="nama" placeholder="Contoh: Futsal B" required />
              </div>
              <div className="space-y-2">
                <Label>Jenis Lapangan</Label>
                <Select name="jenis_id" required>
                  <SelectTrigger><SelectValue placeholder="Pilih jenis" /></SelectTrigger>
                  <SelectContent>
                    {jenisList?.map(j => (
                      <SelectItem key={j.id} value={j.id.toString()}>{j.nama}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Jam Buka</Label>
                  <Input type="time" name="jam_buka" defaultValue="08:00" required />
                </div>
                <div className="space-y-2">
                  <Label>Jam Tutup</Label>
                  <Input type="time" name="jam_tutup" defaultValue="22:00" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Jam Mulai Lampu (Malam)</Label>
                <Input type="time" name="jam_mulai_lampu" defaultValue="17:00" required />
              </div>
              <div className="space-y-2">
                <Label>Gambar Lapangan (Upload)</Label>
                <Input type="file" name="gambar" accept="image/*" required />
              </div>
              <Button type="submit" className="w-full" disabled={isCreating}>
                {isCreating ? 'Menyimpan & Upload...' : 'Simpan Lapangan'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gambar</TableHead>
              <TableHead>Nama / Jenis</TableHead>
              <TableHead>Operasional</TableHead>
              <TableHead>Lampu Mulai</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Memuat data...</TableCell></TableRow>
            ) : lapanganList?.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Belum ada lapangan.</TableCell></TableRow>
            ) : (
              lapanganList?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {item.gambar ? (
                      <img src={item.gambar} alt={item.nama} className="w-16 h-16 object-cover rounded-md border" />
                    ) : (
                      <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center"><ImageIcon className="w-6 h-6 text-muted-foreground" /></div>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold">{item.nama}</p>
                    <p className="text-sm text-muted-foreground">{item.jenis_nama}</p>
                  </TableCell>
                  <TableCell>{item.jam_buka.substring(0,5)} - {item.jam_tutup.substring(0,5)}</TableCell>
                  <TableCell>{item.jam_mulai_lampu.substring(0,5)}</TableCell>
                  <TableCell>
                    <Badge variant={item.status === 'aktif' ? 'default' : 'secondary'} className="capitalize">
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => handleDelete(item.id, item.nama)}
                      disabled={isDeleting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}