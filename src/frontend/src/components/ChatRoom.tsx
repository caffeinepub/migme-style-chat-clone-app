import { useEffect, useRef, useState } from 'react';
import type { Profile } from '../backend';
import { useMessageHistory, useSendMessage, useRoomDetails } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Hash, Lock, Crown } from 'lucide-react';
import MessageItem from './MessageItem';

interface ChatRoomProps {
  roomId: bigint | null;
  profile: Profile;
}

export default function ChatRoom({ roomId, profile }: ChatRoomProps) {
  const [messageInput, setMessageInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { identity } = useInternetIdentity();
  
  const { data: room } = useRoomDetails(roomId);
  const { data: messages = [], isLoading } = useMessageHistory(roomId);
  const sendMessageMutation = useSendMessage();

  const isAdmin = room && identity && room.creator.toText() === identity.getPrincipal().toText();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messageInput.trim() || !roomId) return;

    const content = messageInput.trim();
    setMessageInput('');

    try {
      await sendMessageMutation.mutateAsync({
        roomId,
        content,
      });
    } catch (error) {
      setMessageInput(content);
    }
  };

  if (!roomId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">💬</div>
          <h2 className="text-2xl font-bold text-gray-700">Selamat Datang di MigMe Chat!</h2>
          <p className="text-gray-500">Pilih atau buat ruangan untuk mulai mengobrol</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Room Header */}
      {room && (
        <div className="px-6 py-4 border-b bg-gradient-to-r from-purple-50 to-pink-50">
          <div className="flex items-center gap-3">
            <div className="text-purple-600">
              {room.roomType === 'Public' ? <Hash className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">{room.name}</h2>
              <p className="text-sm text-gray-500">
                {room.roomType === 'Public' ? 'Ruangan Publik' : 'Ruangan Privat'}
              </p>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                <Crown className="h-4 w-4" />
                Admin
              </div>
            )}
          </div>
        </div>
      )}

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Memuat pesan...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <p className="text-gray-500">Belum ada pesan</p>
              <p className="text-sm text-gray-400">Jadilah yang pertama mengirim pesan!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <MessageItem
                key={message.id.toString()}
                message={message}
                isOwnMessage={identity?.getPrincipal().toText() === message.sender.toText()}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Message Input */}
      <div className="p-4 border-t bg-gray-50">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder={isAdmin ? "Ketik pesan... (coba /notif untuk pengumuman)" : "Ketik pesan..."}
            disabled={sendMessageMutation.isPending}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={sendMessageMutation.isPending || !messageInput.trim()}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        {isAdmin && (
          <p className="text-xs text-gray-500 mt-2">
            Perintah: /notif [pesan] (untuk mengirim pengumuman sebagai admin)
          </p>
        )}
      </div>
    </div>
  );
}
