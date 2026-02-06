import { useState } from 'react';
import { useCreateRoom } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { RoomType } from '../backend';

interface CreateRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateRoomDialog({ open, onOpenChange }: CreateRoomDialogProps) {
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState<'Public' | 'Private'>('Public');
  const createRoomMutation = useCreateRoom();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!roomName.trim()) return;

    try {
      await createRoomMutation.mutateAsync({
        name: roomName.trim(),
        roomType: roomType === 'Public' ? RoomType.Public : RoomType.Private,
      });
      setRoomName('');
      setRoomType('Public');
      onOpenChange(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buat Ruangan Baru</DialogTitle>
          <DialogDescription>
            Buat ruangan obrolan baru. Anda akan menjadi admin ruangan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="room-name">Nama Ruangan *</Label>
            <Input
              id="room-name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="Masukkan nama ruangan"
              disabled={createRoomMutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label>Tipe Ruangan</Label>
            <RadioGroup
              value={roomType}
              onValueChange={(value) => setRoomType(value as 'Public' | 'Private')}
              disabled={createRoomMutation.isPending}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Public" id="public" />
                <Label htmlFor="public" className="font-normal cursor-pointer">
                  Publik - Semua orang bisa bergabung
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Private" id="private" />
                <Label htmlFor="private" className="font-normal cursor-pointer">
                  Privat - Hanya yang diundang
                </Label>
              </div>
            </RadioGroup>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createRoomMutation.isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={createRoomMutation.isPending || !roomName.trim()}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {createRoomMutation.isPending ? 'Membuat...' : 'Buat Ruangan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
