export interface IOrgUserGroup {
  id: string;
  name: string;
}

export interface IOrgUser {
  orgUserId: string;
  name: string;
  email: string;
  group: IOrgUserGroup;
}

export interface IPagination {
  total: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

export interface IOrgUserResponse {
  data: IOrgUser[];
  pagination: IPagination;
}
