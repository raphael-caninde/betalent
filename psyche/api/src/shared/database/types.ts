import type { ColumnType } from "kysely";
export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

export const MessagesRole = {
    system: "system",
    user: "user",
    assistant: "assistant"
} as const;
export type MessagesRole = (typeof MessagesRole)[keyof typeof MessagesRole];
export const PermissionsAction = {
    create: "create",
    read: "read",
    update: "update",
    delete: "delete"
} as const;
export type PermissionsAction = (typeof PermissionsAction)[keyof typeof PermissionsAction];
export const PermissionsSubject = {
    permission: "permission",
    organization: "organization",
    user: "user",
    enterprise: "enterprise"
} as const;
export type PermissionsSubject = (typeof PermissionsSubject)[keyof typeof PermissionsSubject];
export type Agents = {
    id: Generated<string>;
    name: string;
    agentLettaId: string;
    description: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    organizationsId: string | null;
};
export type Chats = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    userId: string;
    organizationId: string | null;
    name: string;
    subtitle: string;
};
export type Configs = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    aiName: string;
    userId: string;
};
export type Coordinates = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    x: number;
    y: number;
    polygonId: string;
};
export type Crops = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    key: string;
};
export type DataSources = {
    id: Generated<string>;
    name: string;
    description: string;
    lettaDataSourceId: string;
    visibility: string;
    organizationId: string | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
};
export type DataSourcesPermission = {
    id: Generated<string>;
    userId: string;
    dataSourcesId: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
};
export type Farms = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    organizationId: string;
    name: string;
    phone: string | null;
    zipCode: string;
    address: string;
    neighborhood: string;
    number: string | null;
    complement: string | null;
    city: string;
    uf: string;
};
export type FeatureFlags = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    key: string;
    name: string;
    /**
     * @kyselyType(KyselyTypes.FeatureFlagsConfig)
     */
    config: KyselyTypes.FeatureFlagsConfig;
};
export type FieldPlots = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    cropId: string;
    name: string;
    variety: string;
    notes: string | null;
    polygonId: string;
};
export type Groups = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
};
export type Loaders = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    loaderId: string;
    type: string;
    chunksProcessed: number;
    metadata: string;
};
export type MemoryBlocks = {
    id: Generated<string>;
    label: string;
    description: string;
    lettaMemoryBlockId: string;
    agentId: string | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
};
export type Messages = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    messageLettaId: string | null;
    chatId: string;
    userId: string;
    role: MessagesRole;
    content: string;
    message: string | null;
    order: Generated<number>;
    sources: unknown | null;
    promptTokens: number | null;
    completionTokens: number | null;
    totalTokens: number | null;
};
export type OrganizationPlans = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    organizationId: string;
    planId: string;
};
export type Organizations = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
};
export type OrganizationUserGroups = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    organizationUserId: string;
    groupId: string;
};
export type OrganizationUserPermissions = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    organizationUserId: string;
    permissionId: string;
};
export type OrganizationUsers = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    organizationId: string;
    userId: string;
};
export type PermissionGroups = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    permissionId: string;
    groupId: string;
};
export type Permissions = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    action: PermissionsAction;
    subject: PermissionsSubject;
    /**
     * @kyselyType(KyselyTypes.PermissionsConditions)
     */
    conditions: KyselyTypes.PermissionsConditions | null;
    inverted: Generated<boolean>;
};
export type PlanLimits = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    planId: string;
    key: string;
    name: string;
    limit: number;
};
export type Plans = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
};
export type Polygons = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
};
export type SeasonFieldPlot = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    seasonId: string;
    fieldPlotId: string;
};
export type Seasons = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    endAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
    farmId: string;
};
export type Users = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    origin: string | null;
    lastLoginAt: Timestamp | null;
    phone: string | null;
    termsOfServiceAcceptedAt: Timestamp | null;
    privacyPolicyAcceptedAt: Timestamp | null;
    marketingEmailsAcceptedAt: Timestamp | null;
};
export type DB = {
    "ai.agents": Agents;
    "ai.chats": Chats;
    "ai.configs": Configs;
    "ai.dataSources": DataSources;
    "ai.dataSourcesPermission": DataSourcesPermission;
    "ai.loaders": Loaders;
    "ai.memoryBlocks": MemoryBlocks;
    "ai.messages": Messages;
    "farm.coordinates": Coordinates;
    "farm.crops": Crops;
    "farm.farms": Farms;
    "farm.fieldPlots": FieldPlots;
    "farm.polygons": Polygons;
    "farm.seasonFieldPlots": SeasonFieldPlot;
    "farm.seasons": Seasons;
    "identity.featureFlags": FeatureFlags;
    "identity.groups": Groups;
    "identity.organizationPlans": OrganizationPlans;
    "identity.organizationUserGroups": OrganizationUserGroups;
    "identity.organizationUserPermissions": OrganizationUserPermissions;
    "identity.organizationUsers": OrganizationUsers;
    "identity.organizations": Organizations;
    "identity.permissionGroups": PermissionGroups;
    "identity.permissions": Permissions;
    "identity.planLimits": PlanLimits;
    "identity.plans": Plans;
    "identity.users": Users;
};
