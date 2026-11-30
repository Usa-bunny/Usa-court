'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useLapangan, useCreateLapangan, useUpdateLapangan, useDeleteLapangan } from '@/hooks/use-lapangan';
import { useJenisWithCount } from '@/hooks/use-jenis-lapangan';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Plus, Trash2, ImageIcon, Edit, Images } from 'lucide-react';
import { toast } from 'sonner';
import { addGalleryAction } from '@/actions/lapangan.action';

const LocationPicker = dynamic(() => import('@/components/shared/location-picker'), { 
  ssr: false,
  loading: () => <div className="h-62.5 w-full bg-muted animate-pulse rounded-lg border" />
});

export default function KelolaLapanganPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [galleryLapanganId, setGalleryLapanganId] = useState<number | null>(null);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [jenisId, setJenisId] = useState<string>('');

  const { data: resLapangan, isLoading } = useLapangan();
  const lapanganList = resLapangan?.success ? resLapangan.data : [];

  const { data: resJenis } = useJenisWithCount();
  const jenisList = resJenis?.success ? resJenis.data : [];

  const { mutate: createLapangan, isPending: isCreating } = useCreateLapangan();
  const { mutate: updateLapangan, isPending: isUpdating } = useUpdateLapangan();
  const { mutate: deleteLapangan, isPending: isDeleting } = useDeleteLapangan();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!jenisId) return toast.error('Pilih jenis lapangan terlebih dahulu');
    
    const formData = new FormData(e.currentTarget);
    formData.append('jenis_id', jenisId);
    
    if (editId) {
      if (editData?.gambar) {
        formData.append('gambar_lama', editData.gambar);
      }
      updateLapangan({ id: editId, formData }, {
        onSuccess: (res) => {
          if (res.success) {
            setIsFormOpen(false);
            setJenisId('');
            setEditId(null);
            setEditData(null);
            toast.success('Lapangan berhasil diubah!');
          } else toast.error(res.error);
        }
      });
    } else {
      createLapangan(formData, {
        onSuccess: (res) => {
          if (res.success) {
            setIsFormOpen(false);
            setJenisId('');
            toast.success('Lapangan berhasil ditambahkan!');
          } else toast.error(res.error);
        }
      });
    }
  };

  const handleGalleryUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!galleryLapanganId) return;
    setIsUploadingGallery(true);
    const formData = new FormData(e.currentTarget);
    const res = await addGalleryAction(galleryLapanganId, formData);
    setIsUploadingGallery(false);
    if (res.success) {
      toast.success('Galeri berhasil diunggah');
      setIsGalleryOpen(false);
    } else {
      toast.error(res.error);
    }
  };

  const openEdit = (item: any) => {
    setEditId(item.id);
    setEditData(item);
    setJenisId(item.jenis_id.toString());
    setIsFormOpen(true);
  };

  const openCreate = () => {
    setEditId(null);
    setEditData(null);
    setJenisId('');
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteLapangan(deleteId, {
      onSuccess: (res) => {
        if (res.success) {
          setIsDeleteOpen(false);
          toast.success('Lapangan berhasil dihapus');
        } else toast.error(res.error);
      }
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Kelola Lapangan" 
        description="Kelola informasi, gambar, jam operasional, dan status lapangan."
      >
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" /> Tambah Lapangan</Button>
      </PageHeader>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-150 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Lapangan' : 'Tambah Lapangan Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nama Lapangan</Label>
              <Input name="nama" defaultValue={editData?.nama} placeholder="Contoh: Futsal B" required />
            </div>
            
            <div className="space-y-2">
              <Label>Jenis Lapangan</Label>
              <Select value={jenisId} onValueChange={(val) => setJenisId(val || '')} required>
                <SelectTrigger><SelectValue placeholder="Pilih jenis" /></SelectTrigger>
                <SelectContent>
                  {jenisList?.map((j) => (
                    <SelectItem key={j.id} value={j.id.toString()}>{j.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Jam Buka</Label>
                <Input type="time" name="jam_buka" defaultValue={editData?.jam_buka?.substring(0,5) || "08:00"} required />
              </div>
              <div className="space-y-2">
                <Label>Jam Tutup</Label>
                <Input type="time" name="jam_tutup" defaultValue={editData?.jam_tutup?.substring(0,5) || "22:00"} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Jam Mulai Lampu (Malam)</Label>
              <Input type="time" name="jam_mulai_lampu" defaultValue={editData?.jam_mulai_lampu?.substring(0,5) || "17:00"} required />
            </div>

            <div className="space-y-2">
              <Label>Alamat Lengkap (Opsional)</Label>
              <Input name="alamat" defaultValue={editData?.alamat} placeholder="Jl. Raya Malang No. 1" />
            </div>

            <div className="space-y-2">
              <Label>Fasilitas (Opsional)</Label>
              <Input name="fasilitas" defaultValue={editData?.fasilitas?.join(', ')} placeholder="Pisahkan dengan koma. Contoh: Parkir, Toilet, Kantin" />
            </div>

            <div className="space-y-2">
              <Label>Lokasi di Peta</Label>
              <LocationPicker initialLat={editData?.latitude} initialLng={editData?.longitude} />
            </div>

            <div className="space-y-2">
              <Label>Gambar Utama {editId && <span className="text-muted-foreground text-xs">(Biarkan kosong jika tidak diubah)</span>}</Label>
              <Input type="file" name="gambar" accept="image/*" required={!editId} />
              {editData?.gambar && <p className="text-xs text-muted-foreground mt-1">Gambar saat ini tersimpan.</p>}
            </div>
            
            <Button type="submit" className="w-full" disabled={isCreating || isUpdating}>
              {isCreating || isUpdating ? 'Menyimpan...' : 'Simpan Lapangan'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isGalleryOpen} onOpenChange={setIsGalleryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Galeri Foto</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleGalleryUpload} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Pilih Beberapa Foto (Bisa lebih dari 1)</Label>
              <Input type="file" name="gallery" accept="image/*" multiple required />
            </div>
            <Button type="submit" className="w-full" disabled={isUploadingGallery}>
              {isUploadingGallery ? 'Mengunggah...' : 'Unggah Galeri'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Hapus Lapangan?"
        description="Tindakan ini tidak dapat dibatalkan. Data jadwal dan ulasan terkait mungkin akan terdampak."
        onConfirm={handleDelete}
        isPending={isDeleting}
      />

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gambar</TableHead>
              <TableHead>Nama / Jenis</TableHead>
              <TableHead>Operasional</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 animate-pulse">Memuat data...</TableCell></TableRow>
            ) : lapanganList?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Belum ada lapangan.</TableCell></TableRow>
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
                  <TableCell>
                    <Badge variant={item.status === 'aktif' ? 'default' : 'secondary'} className="capitalize">
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button size="sm" variant="outline" onClick={() => { setGalleryLapanganId(item.id); setIsGalleryOpen(true); }}>
                      <Images className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => openEdit(item)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => { setDeleteId(item.id); setIsDeleteOpen(true); }}>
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