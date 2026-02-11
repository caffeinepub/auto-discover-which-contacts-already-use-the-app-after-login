import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Contact {
    name: string;
    phoneNumber: PhoneNumber;
}
export type StatusId = bigint;
export type GroupId = bigint;
export interface StatusPost {
    id: StatusId;
    content: string;
    expiresAt: bigint;
    userId: UserId;
    timestamp: bigint;
    image?: ExternalBlob;
}
export type UserId = Principal;
export type PhoneNumber = string;
export interface GroupChatView {
    id: GroupId;
    members: Array<UserId>;
    name: string;
    admins: Array<UserId>;
}
export type MessageId = bigint;
export interface Message {
    id: MessageId;
    deleted: boolean;
    content: string;
    sender: Principal;
    timestamp: bigint;
    attachment?: ExternalBlob;
}
export interface UserProfile {
    displayName: string;
    membership: MembershipTier;
    phoneNumber: PhoneNumber;
    avatar?: ExternalBlob;
}
export enum MembershipTier {
    god = "god",
    pro = "pro",
    free = "free"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addContact(name: string, phoneNumber: PhoneNumber): Promise<void>;
    addGroupMember(groupId: GroupId, newMember: UserId): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createGroup(name: string): Promise<bigint>;
    deleteGroupMessage(groupId: GroupId, messageId: MessageId): Promise<void>;
    deleteMessage(user: UserId, messageId: MessageId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContacts(): Promise<Array<Contact>>;
    getGroup(groupId: GroupId): Promise<GroupChatView | null>;
    getGroupMessages(groupId: GroupId): Promise<Array<Message>>;
    getMessagesWithUser(user: UserId): Promise<Array<Message>>;
    getRecentStatuses(): Promise<Array<StatusPost>>;
    getUserProfile(user: UserId): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isGodUser(): Promise<boolean>;
    isProUser(): Promise<boolean>;
    matchAppUserContacts(phoneNumbers: Array<PhoneNumber>): Promise<Array<[UserId, string]>>;
    postStatus(content: string, image: ExternalBlob | null): Promise<bigint>;
    removeGroupMember(groupId: GroupId, member: UserId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendGroupMessage(groupId: GroupId, content: string, attachment: ExternalBlob | null): Promise<void>;
    sendMessage(receiver: UserId, content: string, attachment: ExternalBlob | null): Promise<void>;
}
