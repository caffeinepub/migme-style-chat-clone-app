import { useState } from 'react';
import type { Profile } from '../backend';
import { useUpdateBio, useAddPhoto } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { User, Edit2, Upload, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: Profile;
}

// Configurable upload endpoint - can be set via environment variable
const UPLOAD_API_URL = import.meta.env.VITE_UPLOAD_API_URL || 'https://your-vercel-upload-api.vercel.app/api/upload';

export default function ProfileDialog({ open, onOpenChange, profile }: ProfileDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(profile.bio);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const updateBioMutation = useUpdateBio();
  const addPhotoMutation = useAddPhoto();

  const handleSave = async () => {
    if (bio.trim() === profile.bio) {
      setIsEditing(false);
      return;
    }

    try {
      await updateBioMutation.mutateAsync(bio.trim());
      setIsEditing(false);
    } catch (error) {
      setBio(profile.bio);
    }
  };

  const handleCancel = () => {
    setBio(profile.bio);
    setIsEditing(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Hanya file gambar yang diperbolehkan');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 5MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', selectedFile);

      // Upload to external API
      const response = await fetch(UPLOAD_API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload gagal');
      }

      const data = await response.json();
      const photoUrl = data.url || data.fileUrl || data.imageUrl;

      if (!photoUrl) {
        throw new Error('URL foto tidak ditemukan dalam respons');
      }

      // Store the photo URL in backend
      await addPhotoMutation.mutateAsync(photoUrl);
      
      // Reset file selection
      setSelectedFile(null);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`Gagal mengunggah foto: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-purple-600" />
            Profil Saya
          </DialogTitle>
          <DialogDescription>
            Lihat dan edit informasi profil Anda
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Username</Label>
            <div className="px-3 py-2 bg-gray-100 rounded-md text-gray-700 font-medium">
              {profile.username}
            </div>
            <p className="text-xs text-gray-500">Username tidak dapat diubah</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Bio</Label>
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="text-purple-600 hover:text-purple-700"
                >
                  <Edit2 className="h-3 w-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>
            {isEditing ? (
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                disabled={updateBioMutation.isPending}
              />
            ) : (
              <div className="px-3 py-2 bg-gray-50 rounded-md text-gray-700 min-h-[80px]">
                {profile.bio || 'Belum ada bio'}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Galeri Foto</Label>
            
            {/* Display existing photos */}
            {profile.photoGallery && profile.photoGallery.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {profile.photoGallery.map((photoUrl, index) => (
                  <div key={index} className="aspect-square rounded-md overflow-hidden bg-gray-100">
                    <img 
                      src={photoUrl} 
                      alt={`Foto ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Upload new photo */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                  className="flex-1"
                />
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || isUploading}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  {isUploading ? (
                    <>Mengunggah...</>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-1" />
                      Upload
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Pilih gambar (max 5MB) dan klik Upload
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          {isEditing ? (
            <>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={updateBioMutation.isPending}
              >
                Batal
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateBioMutation.isPending}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {updateBioMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </>
          ) : (
            <Button onClick={() => onOpenChange(false)}>
              Tutup
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
