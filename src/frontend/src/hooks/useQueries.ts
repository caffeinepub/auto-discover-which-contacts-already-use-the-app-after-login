import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Message, StatusPost, Contact, GroupChatView, UserId } from '../backend';
import { Principal } from '@dfinity/principal';
import { ExternalBlob } from '../backend';

// Contacts
export function useGetContacts() {
  const { actor, isFetching } = useActor();

  return useQuery<Contact[]>({
    queryKey: ['contacts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContacts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddContact() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, phoneNumber }: { name: string; phoneNumber: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addContact(name, phoneNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contactMatches'] });
    },
  });
}

// Contact Discovery
export function useMatchAppUserContacts() {
  const { actor, isFetching } = useActor();
  const { data: contacts = [] } = useGetContacts();

  return useQuery<Map<string, { userId: string; displayName: string }>>({
    queryKey: ['contactMatches'],
    queryFn: async () => {
      if (!actor) return new Map();
      
      const phoneNumbers = contacts.map(c => c.phoneNumber);
      if (phoneNumbers.length === 0) return new Map();

      try {
        const matches = await actor.matchAppUserContacts(phoneNumbers);
        const matchMap = new Map<string, { userId: string; displayName: string }>();
        
        matches.forEach(([userId, displayName]) => {
          // Find the phone number that matched this user
          const matchingContact = contacts.find(c => {
            // We need to find which phone number matched
            // The backend returns userId and displayName, we map back to phone
            return true; // We'll store by userId for now
          });
          
          matchMap.set(userId.toString(), { userId: userId.toString(), displayName });
        });
        
        return matchMap;
      } catch (error: any) {
        if (error?.message?.includes('Unauthorized')) {
          throw new Error('You must be logged in to discover contacts');
        }
        throw error;
      }
    },
    enabled: !!actor && !isFetching && contacts.length > 0,
  });
}

// 1:1 Messages
export function useGetMessagesWithUser(userId: string | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['messages', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      const principal = Principal.fromText(userId);
      return actor.getMessagesWithUser(principal);
    },
    enabled: !!actor && !isFetching && !!userId,
    refetchInterval: 3000, // Poll every 3 seconds
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      receiver,
      content,
      attachment,
    }: {
      receiver: string;
      content: string;
      attachment?: ExternalBlob;
    }) => {
      if (!actor) throw new Error('Actor not available');
      const principal = Principal.fromText(receiver);
      return actor.sendMessage(principal, content, attachment || null);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.receiver] });
    },
  });
}

export function useDeleteMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, messageId }: { userId: string; messageId: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      const principal = Principal.fromText(userId);
      return actor.deleteMessage(principal, messageId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.userId] });
    },
  });
}

// Groups
export function useCreateGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createGroup(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}

export function useGetGroup(groupId: bigint | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<GroupChatView | null>({
    queryKey: ['group', groupId?.toString()],
    queryFn: async () => {
      if (!actor || !groupId) return null;
      return actor.getGroup(groupId);
    },
    enabled: !!actor && !isFetching && groupId !== undefined,
  });
}

export function useGetGroupMessages(groupId: bigint | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['groupMessages', groupId?.toString()],
    queryFn: async () => {
      if (!actor || !groupId) return [];
      return actor.getGroupMessages(groupId);
    },
    enabled: !!actor && !isFetching && groupId !== undefined,
    refetchInterval: 3000, // Poll every 3 seconds
  });
}

export function useSendGroupMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      groupId,
      content,
      attachment,
    }: {
      groupId: bigint;
      content: string;
      attachment?: ExternalBlob;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.sendGroupMessage(groupId, content, attachment || null);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages', variables.groupId.toString()] });
    },
  });
}

export function useDeleteGroupMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, messageId }: { groupId: bigint; messageId: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteGroupMessage(groupId, messageId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages', variables.groupId.toString()] });
    },
  });
}

export function useAddGroupMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, memberId }: { groupId: bigint; memberId: string }) => {
      if (!actor) throw new Error('Actor not available');
      const principal = Principal.fromText(memberId);
      return actor.addGroupMember(groupId, principal);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['group', variables.groupId.toString()] });
    },
  });
}

export function useRemoveGroupMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, memberId }: { groupId: bigint; memberId: string }) => {
      if (!actor) throw new Error('Actor not available');
      const principal = Principal.fromText(memberId);
      return actor.removeGroupMember(groupId, principal);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['group', variables.groupId.toString()] });
    },
  });
}

// Status
export function useGetRecentStatuses() {
  const { actor, isFetching } = useActor();

  return useQuery<StatusPost[]>({
    queryKey: ['statuses'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentStatuses();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000, // Poll every 30 seconds
  });
}

export function usePostStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ content, image }: { content: string; image?: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.postStatus(content, image || null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statuses'] });
    },
  });
}
