import type { ColumnType } from "kysely";
export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

export const ServiceOrderStepStatus = {
    PENDING: "PENDING",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    REVISION: "REVISION"
} as const;
export type ServiceOrderStepStatus = (typeof ServiceOrderStepStatus)[keyof typeof ServiceOrderStepStatus];
export const WorkspaceMemberRole = {
    OWNER: "OWNER",
    ADMIN: "ADMIN",
    MEMBER: "MEMBER"
} as const;
export type WorkspaceMemberRole = (typeof WorkspaceMemberRole)[keyof typeof WorkspaceMemberRole];
export type AccountTable = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    userId: string;
    accountId: string;
    providerId: string;
    idToken: string | null;
    password: string | null;
    scope: string | null;
    accessToken: string | null;
    refreshToken: string | null;
    accessTokenExpiresAt: Timestamp | null;
    refreshTokenExpiresAt: Timestamp | null;
};
export type ActivityTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
    expireTime: number;
};
export type AreaEquipmentTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    areaId: string;
    equipmentId: string;
};
export type AreaTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    workspaceId: string;
    name: string;
    latitude: Generated<string>;
    longitude: Generated<string>;
};
export type CompanyTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
    cnpj: string | null;
    phone: string | null;
    email: string | null;
    description: string | null;
    workspaceId: string | null;
};
export type ConfinedSpaceTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    workspaceId: string | null;
    name: string | null;
    tag: string | null;
};
export type DocumentTypeTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
    description: string | null;
};
export type EmployeeDocumentTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    employeeId: string;
    documentTypeId: string;
    documentExpirationDate: Timestamp | null;
    url: string;
};
export type EmployeeTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    companyId: string | null;
    workspaceId: string | null;
    name: string;
    email: string;
    registration: string;
    jobTitle: string;
};
export type EquipmentTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    workspaceId: string;
    name: string;
    code: string | null;
};
export type QuestionTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    servicesType: string;
    sectionType: string;
    question: string;
    hasManualEntry: Generated<boolean | null>;
    actionHandler: string | null;
    order: Generated<number>;
};
export type RoleTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    name: string;
    description: string | null;
};
export type ServiceOrderAttachmentTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    serviceOrderId: string;
    url: string;
    type: string;
    section: string;
    expirationDate: Timestamp | null;
};
export type ServiceOrderCompanyTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    companyId: string;
};
export type ServiceOrderConfinedSpaceTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    serviceOrderId: string;
    safetyObserverId: string | null;
    entrySupervisorId: string | null;
    confinedSpaceId: string | null;
    lastContainedProduct: string | null;
};
export type ServiceOrderEquipmentTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    equipmentId: string;
};
export type ServiceOrderLogTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    changedByUserId: string;
    action: string;
    previousValue: unknown | null;
    newValue: unknown | null;
    notes: string | null;
};
export type ServiceOrderObservationTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    createdBy: string;
    serviceOrderStepId: string;
    description: string;
    observationType: Generated<string>;
};
export type ServiceOrderQuestionAnswerTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    questionId: string;
    serviceOrderId: string;
    answerBy: string | null;
    signatureId: string | null;
    metadata: unknown | null;
    answer: string | null;
    subSection: Generated<number>;
};
export type ServiceOrderRevalidateTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    employeeId: string;
    signatureUrl: string | null;
    revalidateAt: Timestamp;
    type: Generated<string>;
    cycleIndex: Generated<number>;
    pairCompletedAt: Timestamp | null;
};
export type ServiceOrderSignatureTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    employeeId: string | null;
    type: string;
    section: string;
    url: string;
};
export type ServiceOrderStepRejectionHistory = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderStepId: string;
    rejectedBy: string;
    reason: string;
};
export type ServiceOrderStepTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    stepId: string;
    approvedBy: string | null;
    status: Generated<ServiceOrderStepStatus>;
    sequence: number;
    isCurrent: Generated<boolean>;
};
export type ServiceOrderTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    createdBy: string;
    primaryRequesterId: string;
    secondaryRequesterId: string;
    areaId: string;
    workspaceId: string;
    code: string | null;
    description: string | null;
    serviceType: string;
    activityClassification: Generated<string>;
    risksInvolved: string[];
    status: Generated<string>;
    criticalLevel: Generated<string>;
    expectedStartDate: Timestamp | null;
    expectedEndDate: Timestamp | null;
    completionDate: Timestamp | null;
    numberOfPeople: Generated<number>;
    workShift: string | null;
    latitude: string;
    longitude: string;
    colors: unknown;
    number: number | null;
    revalidateUntilWeekday: string | null;
};
export type ServiceOrderTeamTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    serviceOrderId: string;
    employeeId: string;
    type: Generated<string>;
};
export type SessionTable = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    userId: string;
    expiresAt: Timestamp;
    token: string;
    ipAddress: string | null;
    userAgent: string | null;
};
export type StepTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
    order: number;
    description: string | null;
    dueDay: string | null;
};
export type UserTable = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    employeeId: string | null;
    roleId: string | null;
    name: string;
    email: string;
    emailVerified: Generated<boolean>;
    image: string | null;
};
export type VerificationTable = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    identifier: string;
    value: string;
    expiresAt: Timestamp;
};
export type WorkspaceMemberTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    userId: string;
    workspaceId: string;
    role: Generated<WorkspaceMemberRole>;
};
export type WorkspaceTable = {
    id: Generated<string>;
    createdAt: Generated<Timestamp>;
    updatedAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
    name: string;
    slug: string;
};
export type DB = {
    accounts: AccountTable;
    activities: ActivityTable;
    areaEquipments: AreaEquipmentTable;
    areas: AreaTable;
    companies: CompanyTable;
    confinedSpaces: ConfinedSpaceTable;
    documentTypes: DocumentTypeTable;
    employeeDocuments: EmployeeDocumentTable;
    employees: EmployeeTable;
    equipments: EquipmentTable;
    questions: QuestionTable;
    roles: RoleTable;
    serviceOrderAttachments: ServiceOrderAttachmentTable;
    serviceOrderCompanies: ServiceOrderCompanyTable;
    serviceOrderConfinedSpaces: ServiceOrderConfinedSpaceTable;
    serviceOrderEquipments: ServiceOrderEquipmentTable;
    serviceOrderLogs: ServiceOrderLogTable;
    serviceOrderObservations: ServiceOrderObservationTable;
    serviceOrderQuestionAnswers: ServiceOrderQuestionAnswerTable;
    serviceOrderRevalidates: ServiceOrderRevalidateTable;
    serviceOrderSignatures: ServiceOrderSignatureTable;
    serviceOrderStepRejectionHistories: ServiceOrderStepRejectionHistory;
    serviceOrderSteps: ServiceOrderStepTable;
    serviceOrderTeams: ServiceOrderTeamTable;
    serviceOrders: ServiceOrderTable;
    sessions: SessionTable;
    steps: StepTable;
    users: UserTable;
    verifications: VerificationTable;
    workspaceMembers: WorkspaceMemberTable;
    workspaces: WorkspaceTable;
};
