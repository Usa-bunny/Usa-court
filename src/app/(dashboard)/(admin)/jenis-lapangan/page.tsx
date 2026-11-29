'use client';

import { useState } from 'react';
import { useJenisWithCount, useCreateJenis, useUpdateJenis, useDeleteJenis } from '@/hooks/use-jenis-lapangan';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function JenisLapanganPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [nama, setNama] = useState('');

  const { data: res, isLoading } = useJenisWithCount();
  const jenisList = res?.success ? res.data : [];

  const { mutate: createJenis, isPending: isCreating } = useCreateJenis();
  const { mutate: updateJenis, isPending: isUpdating } = useUpdateJenis();
  const { mutate: deleteJenis, isPending: isDeleting } = useDeleteJenis();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      updateJenis({ id: editId, nama }, {
        onSuccess: (res) => {
          if (res.success) {
            setIsFormOpen(false);
            toast.success('Jenis lapangan berhasil diubah');
          } else toast.error(res.error);
        }
      });
    } else {
      createJenis(nama, {
        onSuccess: (res) => {
          if (res.success) {
            setIsFormOpen(false);
            toast.success('Jenis lapangan berhasil ditambahkan');
          } else toast.error(res.error);
        }
      });
    }
  };

  const openEdit = (id: number, namaLama: string) => {
    setEditId(id);
    setNama(namaLama);
    setIsFormOpen(true);
  };

  const openCreate = () => {
    setEditId(null);
    setNama('');
    setIsFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteJenis(deleteId, {
      onSuccess: (res) => {
        if (res.success) {
          setIsDeleteOpen(false);
          toast.success('Jenis lapangan berhasil dihapus');
        } else toast.error(res.error);
      }
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Kelola Jenis Lapangan" description="Kelola kategori olahraga yang tersedia.">
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" /> Tambah Jenis</Button>
      </PageHeader>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Jenis' : 'Tambah Jenis Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nama Jenis Lapangan</Label>
              <Input value={nama} onChange={(e) => setNama(e.target.value)} required placeholder="Contoh: Futsal" />
            </div>
            <Button type="submit" className="w-full" disabled={isCreating || isUpdating}>
              {isCreating || isUpdating ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Hapus Jenis Lapangan?"
        description="Tindakan ini tidak dapat dibatalkan. Pastikan tidak ada lapangan yang menggunakan jenis ini."
        onConfirm={handleDelete}
        isPending={isDeleting}
      />

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nama Jenis</TableHead>
              <TableHead>Jumlah Lapangan</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 animate-pulse">Memuat data...</TableCell></TableRow>
            ) : jenisList?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Belum ada data.</TableCell></TableRow>
            ) : (
              jenisList?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>J{item.id.toString().padStart(2, '0')}</TableCell>
                  <TableCell className="font-medium">{item.nama}</TableCell>
                  <TableCell>{item.jumlah_lapangan}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(item.id, item.nama)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => { setDeleteId(item.id); setIsDeleteOpen(true); }}>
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