import { Role } from "../generated/prisma/enums";

export interface IRequestUser {
  id: string;
  role: Role;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  status: string;
  needPasswordChange: boolean;
  isDeleted: boolean;
}