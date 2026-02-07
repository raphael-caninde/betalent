export interface IPermission {
  action: string;
  subject: string;
  inverted: boolean;
  conditions: Record<string, unknown>;
}

export interface IOrganization {
  id: string;
  name: string;
}

export interface IGroup {
  id: string;
  name: string;
}

export class IdentityUser {
  constructor(
    public id: string,
    public email: string,
    public firstName: string,
    public surName: string,
    public avatar: string,
    public phone: string,
    public groups: IGroup[],
    public organizations: IOrganization[],
    public permissions: IPermission[],
  ) {}

  get fullName() {
    return `${this.firstName} ${this.surName}`;
  }

  get lastName() {
    const names = this.surName.split(' ');
    return names[names.length - 1];
  }

  get initials() {
    try {
      const names = this.fullName.split(' ');
      return names[0][0] + names[names.length - 1][0];
    } catch {
      return this.firstName[0];
    }
  }

  // biome-ignore lint/suspicious/noExplicitAny: any is used to match the JSON structure
  static fromJson(json: Record<string, any>) {
    return new IdentityUser(
      json.id,
      json.email,
      json.firstName,
      json.lastName,
      json.avatar,
      json.phone,
      json.groups,
      json.organizations,
      json.permissions,
    );
  }
}
