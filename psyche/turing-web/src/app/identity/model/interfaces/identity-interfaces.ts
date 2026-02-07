export interface Login {
  email: string;
  password: string;
}

export interface RegisterUser extends Login {
  firstName: string;
  lastName: string;
  termsAcceptance: {
    termsOfService: boolean;
    privacyPolicy: boolean;
    marketingEmails?: boolean;
  };
  origin?: string;
}
