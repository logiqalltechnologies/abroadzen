// Dummy experts removed: all expert records are loaded from PostgreSQL.
export interface PlatformExpert {
  id: string;
  name: string;
  businessName?: string;
  fullName?: string;
  role: string;
  city: string;
  state?: string;
  country?: string;
  address?: string;
  bio: string;
  tags: string[];
  countries: string[];
  rating: number;
  reviews: number;
  isVerified?: boolean;
  isRemote?: boolean;
  govReg?: string;
  image?: string;
  email?: string;
  phone?: string;
  experienceYears?: string | number;
  hourlyRate?: number | string;
  serviceCategory?: string;
  languages?: string[];
}

export const dummyExperts: PlatformExpert[] = [];

export function getExpertById(_id: string): PlatformExpert | undefined {
  return undefined;
}
