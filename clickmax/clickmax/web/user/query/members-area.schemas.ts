
export type UpdateLogoMembersAreaImageBody = {
  size?: string;
  title?: string;
  type?: string;
};

export enum ThemeMembersArea {
  light = "ligth",
  dark = "dark"
}

export type InitialCreateMembersAreaBody = {
  name: string;
}

export type CreateMembersAreaBody = {
  name: string;
  theme: ThemeMembersArea,
  domain: string,
  url: string,
  logoUrl: string,
  products: string[] 
}

export type CreateMembersAreaResponse = {
  id?: string;
  name: string;
  theme: ThemeMembersArea;
  domain: string;
  url: string;
  logoUrl: string;
  userId: string;
  products: string[];
} | null;
