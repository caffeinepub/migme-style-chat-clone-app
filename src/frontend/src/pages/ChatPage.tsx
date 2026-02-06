import { useState } from 'react';
import type { Profile } from '../backend';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ChatRoom from '../components/ChatRoom';
import Footer from '../components/Footer';

interface ChatPageProps {
  profile: Profile;
  onLogout: () => void;
}

export default function ChatPage({ profile, onLogout }: ChatPageProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<bigint | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <Header 
        profile={profile} 
        onLogout={onLogout}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          selectedRoomId={selectedRoomId}
          onSelectRoom={setSelectedRoomId}
          profile={profile}
        />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <ChatRoom
            roomId={selectedRoomId}
            profile={profile}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}
