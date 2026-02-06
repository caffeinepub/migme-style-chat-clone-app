import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { Profile, RoomView, Message, RoomType, Command } from '../backend';
import { toast } from 'sonner';

// User Profile Queries
export function useUserProfile() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Profile | null>({
    queryKey: ['profile', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        const isRegistered = await actor.isRegistered(identity.getPrincipal());
        if (!isRegistered) return null;
        return await actor.getProfile(identity.getPrincipal());
      } catch (error) {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useRegisterUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  return useMutation({
    mutationFn: async ({ username, bio }: { username: string; bio: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return await actor.register(username, bio);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Registrasi berhasil!');
    },
    onError: (error: Error) => {
      toast.error(`Registrasi gagal: ${error.message}`);
    },
  });
}

export function useUpdateBio() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newBio: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return await actor.updateBio(newBio);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Bio berhasil diperbarui!');
    },
    onError: (error: Error) => {
      toast.error(`Gagal memperbarui bio: ${error.message}`);
    },
  });
}

export function useAddPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (photoUrl: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return await actor.addPhoto(photoUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Foto berhasil ditambahkan!');
    },
    onError: (error: Error) => {
      toast.error(`Gagal menambahkan foto: ${error.message}`);
    },
  });
}

// Room Queries
export function useAllRooms() {
  const { actor, isFetching } = useActor();

  return useQuery<RoomView[]>({
    queryKey: ['rooms', 'all'],
    queryFn: async () => {
      if (!actor) return [];
      return await actor.getAllRooms();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Refresh every 5 seconds for "real-time" feel
  });
}

export function useUserRooms() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<RoomView[]>({
    queryKey: ['rooms', 'user', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return await actor.getUserRooms(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
    refetchInterval: 5000,
  });
}

export function useCreateRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, roomType }: { name: string; roomType: RoomType }) => {
      if (!actor) throw new Error('Actor not initialized');
      return await actor.createRoom(name, roomType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Ruangan berhasil dibuat!');
    },
    onError: (error: Error) => {
      toast.error(`Gagal membuat ruangan: ${error.message}`);
    },
  });
}

export function useJoinRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return await actor.joinRoom(roomId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Berhasil bergabung ke ruangan!');
    },
    onError: (error: Error) => {
      toast.error(`Gagal bergabung: ${error.message}`);
    },
  });
}

export function useRoomDetails(roomId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<RoomView | null>({
    queryKey: ['room', roomId?.toString()],
    queryFn: async () => {
      if (!actor || !roomId) return null;
      try {
        return await actor.getRoom(roomId);
      } catch (error) {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!roomId,
  });
}

// Message Queries
export function useMessageHistory(roomId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['messages', roomId?.toString()],
    queryFn: async () => {
      if (!actor || !roomId) return [];
      return await actor.getMessageHistory(roomId);
    },
    enabled: !!actor && !isFetching && !!roomId,
    refetchInterval: 2000, // Refresh every 2 seconds for real-time feel
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, content }: { roomId: bigint; content: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      
      // Check if it's a command
      if (content.startsWith('/')) {
        const command = await actor.parseCommand(content);
        if (command) {
          // Execute the command
          return await actor.executeCommand(command, roomId);
        }
      }
      
      // Regular message
      return await actor.sendMessage(roomId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.roomId.toString()] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal mengirim pesan: ${error.message}`);
    },
  });
}

// Get profile by userId
export function useProfileById(userId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Profile | null>({
    queryKey: ['profile', userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      try {
        const principal = { toText: () => userId } as any;
        return await actor.getProfile(principal);
      } catch (error) {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}
