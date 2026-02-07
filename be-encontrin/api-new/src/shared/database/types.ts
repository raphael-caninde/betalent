import type { ColumnType } from "kysely";
export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

export const NotificationType = {
    CHAT_MESSAGE: "CHAT_MESSAGE",
    NEW_UPDATES: "NEW_UPDATES"
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];
export const Gender = {
    MALE: "MALE",
    FEMALE: "FEMALE",
    NOT_SPECIFIED: "NOT_SPECIFIED",
    NON_BINARY: "NON_BINARY"
} as const;
export type Gender = (typeof Gender)[keyof typeof Gender];
export type Admin = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    email: string;
    password: string | null;
};
export type BlockedUser = {
    id: Generated<string>;
    blockerId: string;
    blockedId: string;
};
export type Category = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    title: string;
    icon: string;
};
export type Chat = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    name: string | null;
    isGroup: Generated<boolean>;
};
export type ChatMessage = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    deletedAt: Timestamp | null;
    chatId: string;
    senderId: string;
    content: unknown;
};
export type ChatUser = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    chatId: string;
    userId: string;
};
export type CheckInEvent = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    userId: string;
    eventId: string;
};
export type Event = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    categoryId: string;
    title: string;
    description: string;
    startDate: Timestamp;
    endDate: Timestamp;
    link: string | null;
    image: string;
    isActive: Generated<boolean>;
    isFeatured: Generated<boolean>;
    limit: number | null;
    latitude: string;
    longitude: string;
    address: string;
    neighborhood: string;
    city: string;
    country: string;
    state: string;
    postalCode: string;
};
export type ExternalAuth = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    provider: string;
    rawData: unknown;
    email: string;
    userId: string | null;
};
export type InterestEvent = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    userId: string;
    eventId: string;
};
export type Notification = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    userId: string;
    type: NotificationType;
    title: string;
    subtitle: string;
    /**
     * @kyselyType(KyselyTypes.NotificationsExtra)
     */
    extra: KyselyTypes.NotificationsExtra | null;
    read: Generated<boolean>;
};
export type User = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    deletedAt: Timestamp | null;
    email: string;
    firstName: string;
    lastName: string;
    password: string | null;
    gender: Gender;
    profilePicture: string;
    birthDate: Timestamp;
    username: string;
    bio: string | null;
    oneSignalId: string | null;
    latitude: number | null;
    longitude: number | null;
    lastLocationAt: Timestamp | null;
    passwordResetCode: string | null;
    passwordResetCodeExpiresAt: Timestamp | null;
};
export type DB = {
    admins: Admin;
    blockedUsers: BlockedUser;
    categories: Category;
    chatMessages: ChatMessage;
    chatUsers: ChatUser;
    chats: Chat;
    checkInEvents: CheckInEvent;
    events: Event;
    externalAuths: ExternalAuth;
    interestEvents: InterestEvent;
    notifications: Notification;
    users: User;
};
