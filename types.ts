export type Policy = {
  id: string;
  policyNumber: string;
  provider: string;
  plan: string;
  agentCode: string;
  sumAssured: number;
  beneficiary: string;
  premium: number;
  renewalDate?: string;
  doc?: string;
  dob?: string;
  customFields?: Record<string, string>;
  addb: boolean;
  termRider: boolean;
  cir: boolean;
  pwb: boolean;
  lifeAssuredName: string;
  age: number;
  proposer?: string;
  term: number;
  ppt: number;
  mode: 'Yearly' | 'Half-yearly' | 'Quarterly' | 'Monthly' | 'Single';
  address?: string;
  phone?: string;
  email?: string;
  bankAccount?: string;
};

export type User = {
  username: string;
  password?: string;
  securityQuestion?: string;
  securityAnswer?: string;
};
