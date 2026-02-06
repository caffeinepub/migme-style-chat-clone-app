import type { RoomView } from '../backend';
import { Button } from '@/components/ui/button';
import { Hash, Lock, UserPlus } from 'lucide-react';
import { useJoinRoom } from '../hooks/useQueries';
import { RoomType } from '../backend';

interface RoomListProps {
  rooms: RoomView[];
  selectedRoomId: bigint | null;
  onSelectRoom: (roomId: bigint) => void;
  showJoinButton: boolean;
  userRoomIds?: bigint[];
}

export default function RoomList({ 
  rooms, 
  selectedRoomId, 
  onSelectRoom, 
  showJoinButton,
  userRoomIds = []
}: RoomListProps) {
  const joinRoomMutation = useJoinRoom();

  const handleJoinRoom = async (roomId: bigint, e: React.MouseEvent) => {
    e.stopPropagation();
    await joinRoomMutation.mutateAsync(roomId);
    onSelectRoom(roomId);
  };

  const isUserInRoom = (roomId: bigint) => {
    return userRoomIds.some(id => id === roomId);
  };

  return (
    <div className="p-2 space-y-1">
      {rooms.map((room) => {
        const isSelected = selectedRoomId === room.id;
        const isPublic = room.roomType === RoomType.Public;
        const isMember = isUserInRoom(room.id);

        return (
          <div
            key={room.id.toString()}
            className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
              isSelected
                ? 'bg-gradient-to-r from-purple-100 to-pink-100 shadow-sm'
                : 'hover:bg-gray-50'
            }`}
            onClick={() => isMember && onSelectRoom(room.id)}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className={`flex-shrink-0 ${isSelected ? 'text-purple-600' : 'text-gray-400'}`}>
                {isPublic ? <Hash className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-medium truncate ${isSelected ? 'text-purple-900' : 'text-gray-900'}`}>
                  {room.name}
                </p>
                <p className="text-xs text-gray-500">
                  {isPublic ? 'Publik' : 'Privat'}
                </p>
              </div>
            </div>

            {showJoinButton && !isMember && (
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => handleJoinRoom(room.id, e)}
                disabled={joinRoomMutation.isPending}
                className="flex-shrink-0 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
              >
                <UserPlus className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
