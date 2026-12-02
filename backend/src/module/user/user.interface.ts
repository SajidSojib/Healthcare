import { Gender } from "../../generated/prisma/enums";

export interface ICreateDoctorPayload {
  password: string;
  doctor: {
    name: string;
    email: string;
    profilePhoto?: string;
    contactNumber?: string;
    address?: string;
    gender: Gender;
    registrationNumber: string;
    experience?: number;
    appointmentFee?: number;
    qualification: string;
    currentWorkingPlace: string;
    designation: string;
  };
  specialities: {
    specialityId: string;
  }[];
}

export interface ICreateAdminPayload {
  password: string;
  admin: {
    name: string;
    email: string;
    profilePhoto?: string;
  };
}