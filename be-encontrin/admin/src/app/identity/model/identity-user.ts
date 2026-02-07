export class IdentityUser {
  constructor(
    public id: string,
    public email: string,
  ) {}

  // biome-ignore lint/suspicious/noExplicitAny: any is used to match the JSON structure
  static fromJson(json: Record<string, any>) {
    return new IdentityUser(json.id, json.email);
  }
}
