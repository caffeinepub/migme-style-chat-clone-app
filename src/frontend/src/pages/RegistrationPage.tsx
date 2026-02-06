import { useState } from 'react';
import { useRegisterUser } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LogOut } from 'lucide-react';

interface RegistrationPageProps {
  onComplete: () => void;
  onLogout: () => void;
}

export default function RegistrationPage({ onComplete, onLogout }: RegistrationPageProps) {
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [usernameError, setUsernameError] = useState('');

  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim()) {
      setUsernameError('Username tidak boleh kosong');
      return;
    }

    if (username.length < 3) {
      setUsernameError('Username minimal 3 karakter');
      return;
    }

    setUsernameError('');

    try {
      await registerMutation.mutateAsync({
        username: username.trim(),
        bio: bio.trim() || 'Halo, saya pengguna baru!',
      });
      onComplete();
    } catch (error: any) {
      // Check if it's a username already exists error
      if (error.message && error.message.includes('Username already exists')) {
        setUsernameError('Username sudah digunakan, pilih yang lain');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-orange-300 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Selamat Datang!
            </h1>
            <p className="text-gray-600">Buat profil Anda untuk mulai mengobrol</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setUsernameError('');
                }}
                placeholder="Pilih username unik"
                className={usernameError ? 'border-red-500' : ''}
                disabled={registerMutation.isPending}
              />
              {usernameError && (
                <p className="text-sm text-red-500">{usernameError}</p>
              )}
              <p className="text-xs text-gray-500">Username tidak dapat diubah setelah registrasi</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ceritakan tentang diri Anda..."
                rows={4}
                disabled={registerMutation.isPending}
              />
              <p className="text-xs text-gray-500">Bio dapat diubah kapan saja</p>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              disabled={registerMutation.isPending || !username.trim()}
            >
              {registerMutation.isPending ? 'Mendaftar...' : 'Daftar'}
            </Button>
          </form>

          <div className="pt-4 border-t">
            <Button
              variant="ghost"
              onClick={onLogout}
              className="w-full text-gray-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Keluar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
