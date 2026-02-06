import { useEffect, useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useUserProfile, useUserRooms } from './hooks/useQueries';
import RegistrationPage from './pages/RegistrationPage';
import ChatPage from './pages/ChatPage';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

export default function App() {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useUserProfile();
  const [showRegistration, setShowRegistration] = useState(false);

  useEffect(() => {
    if (identity && !profileLoading && !profile) {
      setShowRegistration(true);
    } else if (profile) {
      setShowRegistration(false);
    }
  }, [identity, profile, profileLoading]);

  if (loginStatus === 'initializing') {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <div className="flex h-screen items-center justify-center bg-gradient-to-br from-purple-400 via-pink-400 to-orange-300">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent mx-auto"></div>
            <p className="text-white font-semibold">Memuat...</p>
          </div>
        </div>
        <Toaster />
      </ThemeProvider>
    );
  }

  if (!identity) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <div className="flex h-screen items-center justify-center bg-gradient-to-br from-purple-400 via-pink-400 to-orange-300">
          <div className="text-center space-y-6 p-8 bg-white/90 backdrop-blur rounded-2xl shadow-2xl max-w-md">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                MigMe Chat
              </h1>
              <p className="text-gray-600">Ruang obrolan multi-room untuk semua</p>
            </div>
            <button
              onClick={login}
              disabled={loginStatus === 'logging-in'}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg disabled:opacity-50"
            >
              {loginStatus === 'logging-in' ? 'Masuk...' : 'Masuk dengan Internet Identity'}
            </button>
          </div>
        </div>
        <Toaster />
      </ThemeProvider>
    );
  }

  if (showRegistration || (!profileLoading && !profile)) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <RegistrationPage onComplete={() => setShowRegistration(false)} onLogout={clear} />
        <Toaster />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <ChatPage profile={profile!} onLogout={clear} />
      <Toaster />
    </ThemeProvider>
  );
}
