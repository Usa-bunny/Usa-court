'use client';

import { useState, useRef } from 'react';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/hooks/use-user';
import { PageHeader } from '@/components/shared/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function KelolaUserPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>(null);
  
  const formRef = useRef<HTMLFormElement>(null);

  const { data: userList, isLoading } = useUsers();
  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (editId) {
      updateUser({ id: editId, formData }, {
        onSuccess: (res) => {
          if (res.success) { setIsOpen(false); alert('User diubah'); }
          else alert(res.error);
        }
      });
    } else {
      createUser(formData, {
        onSuccess: (res) => {
          if (res.success) { setIsOpen(false); alert('User ditambah'); }
          else alert(res.error);
        }
      });
    }
  };

  const openEdit = (user: any) => {
    setEditId(user.id);
    setEditData(user);
    setIsOpen(true);
  };

  const openCreate = () => {
    setEditId(null);
    setEditData(null);
    setIsOpen(true);
  };

  const getRoleBadge = (role: string) => {
    if (role === 'admin') return <Badge className="bg-purple-600">Admin</Badge>;
    if (role === 'petugas') return <Badge className="bg-blue-600">Petugas</Badge>;
    return <Badge variant="secondary">Penyewa</Badge>;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Kelola User" description="Kelola akses akun Admin, Petugas, dan Penyewa.">
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" /> Tambah User</Button>
      </PageHeader>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit User' : 'Tambah User Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nama Lengkap</Label>
              <Input name="nama" defaultValue={editData?.nama} required />
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input name="username" defaultValue={editData?.username} required />
            </div>
            <div className="space-y-2">
              <Label>Password {editId && <span className="text-muted-foreground text-xs">(Biarkan kosong jika tidak diubah)</span>}</Label>
              <Input name="password" type="password" required={!editId} />
            </div>
            <div className="space-y-2">
              <Label>No HP</Label>
              <Input name="no_hp" defaultValue={editData?.no_hp} required />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              {/* Menggunakan defaultValue untuk Select bawaan form HTML tidak bekerja, jadi kita pakai hidden input + state atau trik render */}
              <Select name="role" defaultValue={editData?.role || 'penyewa'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="petugas">Petugas</SelectItem>
                  <SelectItem value="penyewa">Penyewa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={isCreating || isUpdating}>Simpan User</Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama / Username</TableHead>
              <TableHead>No HP</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8">Memuat...</TableCell></TableRow>
            ) : userList?.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <p className="font-medium">{item.nama}</p>
                  <p className="text-xs text-muted-foreground">@{item.username}</p>
                </TableCell>
                <TableCell>{item.no_hp}</TableCell>
                <TableCell>{getRoleBadge(item.role)}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(item)}><Edit className="w-4 h-4" /></Button>
                  <Button size="sm" variant="destructive" onClick={() => {
                    if (confirm('Hapus user ini?')) deleteUser(item.id, {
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