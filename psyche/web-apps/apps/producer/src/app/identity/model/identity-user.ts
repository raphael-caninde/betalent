export class IdentityUser {
	constructor(
		public id: string,
		public email: string,
		public firstName: string,
		public surName: string,
		public avatar: string,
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
		);
	}
}
