import { useState } from 'react';
import type { Profile } from '../backend';
import { useUserRooms, useAllRooms } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Hash, Lock } from 'lucide-react';
import CreateRoomDialog from './CreateRoomDialog';
import RoomList from './RoomList';

interface SidebarProps {
  isOpen: boolean;
  selectedRoomId: bigint | null;
  onSelectRoom: (roomId: bigint) => void;
  profile: Profile;
}

export default function Sidebar({ isOpen, selectedRoomId, onSelectRoom, profile }: SidebarProps) {
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const { data: userRooms = [], isLoading: userRoomsLoading } = useUserRooms();
  const { data: allRooms = [], isLoading: allRoomsLoading } = useAllRooms();

  if (!isOpen) return null;

  return (
    <>
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-lg">
        <div className="p-4 border-b bg-gradient-to-r from-purple-100 to-pink-100">
          <Button
            onClick={() => setCreateRoomOpen(true)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            <Plus className="mr-2 h-4 w-4" />
            Buat Ruangan Baru
          </Button>
        </div>

        <Tabs defaultValue="my-rooms" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2 mx-4 mt-4">
            <TabsTrigger value="my-rooms">Ruangan Saya</TabsTrigger>
            <TabsTrigger value="all-rooms">Semua Ruangan</TabsTrigger>
          </TabsList>

          <TabsContent value="my-rooms" className="flex-1 mt-0">
            <ScrollArea className="h-full">
              {userRoomsLoading ? (
                <div className="p-4 text-center text-gray-500">Memuat...</div>
              ) : userRooms.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <p className="mb-2">Belum ada ruangan</p>
                  <p className="text-sm">Buat atau bergabung ke ruangan untuk mulai mengobrol</p>
                </div>
              ) : (
                <RoomList
                  rooms={userRooms}
                  selectedRoomId={selectedRoomId}
                  onSelectRoom={onSelectRoom}
                  showJoinButton={false}
                />
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="all-rooms" className="flex-1 mt-0">
            <ScrollArea className="h-full">
              {allRoomsLoading ? (
                <div className="p-4 text-center text-gray-500">Memuat...</div>
              ) : allRooms.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  Belum ada ruangan tersedia
                </div>
              ) : (
                <RoomList
                  rooms={allRooms}
                  selectedRoomId={selectedRoomId}
                  onSelectRoom={onSelectRoom}
                  showJoinButton={true}
                  userRoomIds={userRooms.map(r => r.id)}
                />
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </aside>

      <CreateRoomDialog
        open={createRoomOpen}
        onOpenChange={setCreateRoomOpen}
      />
    </>
  );
}
