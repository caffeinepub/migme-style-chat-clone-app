import { useState, useEffect } from 'react';
import type { Message, MessageType } from '../backend';
import { useActor } from '../hooks/useActor';
import { Bell } from 'lucide-react';

interface MessageItemProps {
  message: Message;
  isOwnMessage: boolean;
}

export default function MessageItem({ message, isOwnMessage }: MessageItemProps) {
  const { actor } = useActor();
  const [username, setUsername] = useState<string>('');

  const isSystemMessage = message.messageType === 'SystemMessage';
  const isNotification = isSystemMessage && message.content.startsWith('🔔 Announcement:');

  useEffect(() => {
    const fetchUsername = async () => {
      if (!actor) return;
      
      // For system messages, use "System" as username
      if (isSystemMessage) {
        setUsername('System');
        return;
      }

      try {
        const profile = await actor.getProfile(message.sender);
        setUsername(profile.username);
      } catch (error) {
        setUsername('Unknown');
      }
    };
    fetchUsername();
  }, [actor, message.sender, isSystemMessage]);

  // Notification message styling (from /notif command)
  if (isNotification) {
    return (
      <div className="flex justify-center my-3">
        <div className="max-w-[85%] rounded-lg px-5 py-3 bg-gradient-to-r from-blue-100 to-indigo-100 border-2 border-blue-300 shadow-md">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="h-5 w-5 text-blue-600 animate-pulse" />
            <span className="font-bold text-sm text-blue-900 uppercase tracking-wide">
              Pengumuman
            </span>
          </div>
          <p className="text-gray-900 font-semibold text-base">{message.content}</p>
        </div>
      </div>
    );
  }

  // System message styling (other system messages)
  if (isSystemMessage) {
    return (
      <div className="flex justify-center my-2">
        <div className="max-w-[80%] rounded-lg px-4 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 border border-yellow-300">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm text-orange-800">
              {username || 'System'}
            </span>
          </div>
          <p className="text-gray-800 italic">{message.content}</p>
        </div>
      </div>
    );
  }

  // Regular user message
  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] rounded-lg px-4 py-2 ${
          isOwnMessage
            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
            : 'bg-gray-100 text-gray-900'
        }`}
      >
        <div className="flex items-baseline gap-2">
          <span className={`font-semibold text-sm ${isOwnMessage ? 'text-white' : 'text-purple-600'}`}>
            {username || 'Loading...'}
          </span>
          <span className={`text-xs ${isOwnMessage ? 'text-white/80' : 'text-gray-500'}`}>:</span>
        </div>
        <p className="mt-1 break-words">{message.content}</p>
      </div>
    </div>
  );
}
