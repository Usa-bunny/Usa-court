'use client';

import { useState } from 'react';
import { useJenisWithCount, useCreateJenis, useUpdateJenis, useDeleteJenis } from '@/hooks/use-jenis-lapangan';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function JenisLapanganPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [nama, setNama] = useState('');

  const { data: jenisList, isLoading } = useJenisWithCount();
  const { mutate: createJenis, isPending: isCreating } = useCreateJenis();
  const { mutate: updateJenis, isPending: isUpdating } = useUpdateJenis();
  const { mutate: deleteJenis, isPending: isDeleting } = useDeleteJenis();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      updateJenis({ id: editId, nama }, {
        onSuccess: (res) => {
          if (res.success) { setIsOpen(false); alert('Berhasil diubah'); }
          else alert(res.error);
        }
      });
    } else {
      createJenis(nama, {
        onSuccess: (res) => {
          if (res.success) { setIsOpen(false); alert('Berhasil ditambah'); }
          else alert(res.error);
        }
      });
    }
  };

  const openEdit = (id: number, namaLama: string) => {
    setEditId(id);
    setNama(namaLama);
    setIsOpen(true);
  };

  const openCreate = () => {
    setEditId(null);
    setNama('');
    setIsOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Kelola Jenis Lapangan" description="Kelola kategori olahraga yang tersedia.">
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" /> Tambah Jenis</Button>
      </PageHeader>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Jenis' : 'Tambah Jenis Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nama Jenis Lapangan</Label>
              <Input value={nama} onChange={(e) => setNama(e.target.value)} required placeholder="Contoh: Futsal" />
            </div>
            <Button type="submit" className="w-full" disabled={isCreating || isUpdating}>Simpan</Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="bg-white rounded-lg border overflow-hidden">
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
              <TableRow><TableCell colSpan={4} className="text-center py-8">Memuat...</TableCell></TableRow>
            ) : jenisList?.map((item) => (
              <TableRow key={item.id}>
                <TableCell>J{item.id.toString().padStart(2, '0')}</TableCell>
                <TableCell className="font-medium">{item.nama}</TableCell>
                <TableCell>{item.jumlah_lapangan}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(item.id, item.nama)}><Edit className="w-4 h-4" /></Button>
                  <Button size="sm" variant="destructive" onClick={() => {
                    if (confirm('Hapus jenis ini?')) deleteJenis(item.id, {
                      onSuccess: (res) => { if (res.error) alert(res.error); }
                    });
                  }} disabled={isDeleting}><Trash2 className="w-4 h-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}