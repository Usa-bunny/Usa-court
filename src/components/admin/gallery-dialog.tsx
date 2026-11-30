'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { updateLapanganGalleryAction } from '@/actions/lapangan.action';
import { useQueryClient } from '@tanstack/react-query';

interface GalleryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  lapangan: any;
}

export function GalleryDialog({ isOpen, onOpenChange, lapangan }: GalleryDialogProps) {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);
  const [newGalleryPreviews, setNewGalleryPreviews] = useState<string[]>([]);
  
  const [existingGallery, setExistingGallery] = useState<{ id: number, url: string }[]>([]);
  const [deletedUrls, setDeletedUrls] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen && lapangan) {
      setMainImageFile(null);
      setMainImagePreview(lapangan.gambar || null);
      setNewGalleryFiles([]);
      setNewGalleryPreviews([]);
      setExistingGallery(lapangan.gallery || []);
      setDeletedUrls([]);
    }
  }, [isOpen, lapangan]);

  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMainImageFile(file);
      setMainImagePreview(URL.createObjectURL(file));
    }
  };

  const handleNewGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const currentValidCount = existingGallery.length - deletedUrls.length + newGalleryFiles.length;
    
    if (currentValidCount + files.length > 10) {
      toast.error('Maksimal total 10 foto galeri per lapangan.');
      return;
    }

    setNewGalleryFiles((prev) => [...prev, ...files]);
    setNewGalleryPreviews((prev) => [...prev, ...files.map(f => URL.createObjectURL(f))]);
  };

  const handleRemoveExisting = (url: string) => {
    setExistingGallery((prev) => prev.filter(g => g.url !== url));
    setDeletedUrls((prev) => [...prev, url]);
  };

  const handleRemoveNew = (index: number) => {
    setNewGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setNewGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const formData = new FormData();
    
    if (mainImageFile) formData.append('gambar_utama', mainImageFile);
    newGalleryFiles.forEach(file => formData.append('gallery_baru', file));
    deletedUrls.forEach(url => formData.append('gallery_dihapus', url));

    const res = await updateLapanganGalleryAction(lapangan.id, formData);
    setIsSaving(false);

    if (res.success) {
      toast.success('Galeri dan gambar utama berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['lapangan'] });
      onOpenChange(false);
    } else {
      toast.error(res.error);
    }
  };

  if (!lapangan) return null;

  const totalGalleryCount = existingGallery.length + newGalleryFiles.length;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Kelola Galeri: {lapangan.nama}</DialogTitle>
        </DialogHeader>

        <div className="space-y-8 py-4">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">1. Gambar Utama (Cover)</h3>
              <p className="text-sm text-muted-foreground mb-2">Gambar ini akan muncul di halaman daftar lapangan.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-40 h-40 bg-muted rounded-xl overflow-hidden border shrink-0 flex items-center justify-center">
                {mainImagePreview ? (
                  <img src={mainImagePreview} className="w-full h-full object-cover" alt="Main" />
                ) : (
                  <ImageIcon className="w-10 h-10 text-muted-foreground/50" />
                )}
              </div>
              <div className="space-y-2">
                <Label>Upload Gambar Utama Baru</Label>
                <Input type="file" accept="image/*" onChange={handleMainImageChange} />
                <p className="text-xs text-muted-foreground">Biarkan kosong jika tidak ingin mengubah gambar utama.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t">
            <div className="flex justify-between items-end">
              <div>
                <h3 className="text-lg font-semibold">2. Galeri Foto</h3>
                <p className="text-sm text-muted-foreground">Maksimal 10 foto per lapangan.</p>
              </div>
              <div className="text-sm font-medium bg-muted px-3 py-1 rounded-full">
                {totalGalleryCount} / 10 Foto
              </div>
            </div>

            {existingGallery.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 text-muted-foreground">Foto Tersimpan</h4>
                <div className="grid grid-cols-4 gap-3">
                  {existingGallery.map((img) => (
                    <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border group">
                      <img src={img.url} className="w-full h-full object-cover" alt="Gallery" />
                      <button 
                        type="button" 
                        onClick={() => handleRemoveExisting(img.url)}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-6 h-6 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {newGalleryPreviews.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 text-primary">Foto Baru (Belum Disimpan)</h4>
                <div className="grid grid-cols-4 gap-3">
                  {newGalleryPreviews.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-primary/50 group">
                      <img src={url} className="w-full h-full object-cover" alt="New Gallery" />
                      <button 
                        type="button" 
                        onClick={() => handleRemoveNew(i)}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-6 h-6 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {totalGalleryCount < 10 && (
              <div className="border-2 border-dashed rounded-xl p-6 text-center hover:bg-muted/50 transition-colors">
                <Input 
                  type="file" 
                  accept="image/*" 
                  multiple 
                  onChange={handleNewGalleryChange} 
                  className="cursor-pointer max-w-sm mx-auto"
                />
                <p className="text-xs text-muted-foreground mt-2">Pilih satu atau beberapa foto sekaligus.</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Batal</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Menyimpan...</> : 'Simpan Perubahan'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}