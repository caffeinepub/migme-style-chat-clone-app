import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export interface Message {
    id: bigint;
    content: string;
    sender: UserId;
    messageType: MessageType;
    roomId: bigint;
}
export interface RoomView {
    id: bigint;
    creator: UserId;
    name: string;
    roomType: RoomType;
}
export interface Profile {
    bio: string;
    username: string;
    photoGallery: Array<string>;
}
export interface UserProfile {
    bio: string;
    username: string;
    photoGallery: Array<string>;
}
export type Command = {
    __kind__: "Me";
    Me: string;
} | {
    __kind__: "Kick";
    Kick: UserId;
} | {
    __kind__: "Notif";
    Notif: string;
} | {
    __kind__: "KataKataRandom";
    KataKataRandom: null;
};
export enum MessageType {
    UserMessage = "UserMessage",
    Action = "Action",
    SystemMessage = "SystemMessage"
}
export enum RoomType {
    Private = "Private",
    Public = "Public"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPhoto(photoUrl: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createRoom(name: string, roomType: RoomType): Promise<RoomView>;
    executeCommand(command: Command, roomId: bigint): Promise<Message>;
    getAllProfiles(): Promise<Array<Profile>>;
    getAllQuotes(): Promise<Array<string>>;
    getAllRooms(): Promise<Array<RoomView>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMessageHistory(roomId: bigint): Promise<Array<Message>>;
    getProfile(userId: UserId): Promise<Profile>;
    getQuote(quoteId: bigint): Promise<string>;
    getQuotesForRange(rangeFrom: bigint, rangeTo: bigint): Promise<Array<string>>;
    getRoom(roomId: bigint): Promise<RoomView>;
    getRoomsByType(roomType: RoomType): Promise<Array<RoomView>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserRooms(userId: UserId): Promise<Array<RoomView>>;
    isCallerAdmin(): Promise<boolean>;
    isRegistered(userId: UserId): Promise<boolean>;
    joinRoom(roomId: bigint): Promise<void>;
    parseCommand(commandStr: string): Promise<Command | null>;
    register(username: string, bio: string): Promise<Profile>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(roomId: bigint, content: string): Promise<Message>;
    sendRandomQuote(roomId: bigint): Promise<Message>;
    sendSystemMessage(roomId: bigint, content: string, messageType: MessageType): Promise<Message>;
    updateBio(newBio: string): Promise<void>;
}
