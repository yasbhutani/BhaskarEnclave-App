export type UserRole = "admin" | "member";

export type FamilyMember = {
  id: string;
  name: string;
  age?: string | number;
  contactNumber?: string;
  relation?: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  age?: number;
  contactNumber?: string;
  flatNumber?: string;
  occupation?: string;
  familyMembers?: FamilyMember[];
};
