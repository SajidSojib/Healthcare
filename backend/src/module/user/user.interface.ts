/**
 model Doctor {
    id                  String  @id @default(uuid(7))
    name                String
    email               String  @unique
    profilePhoto        String?
    contactNumber       String?
    address             String?
    gender              Gender
    registrationNumber  String  @unique
    experience          Int     @default(0)
    appointmentFee      Float   @default(0.0)
    qualification       String
    currentWorkingPlace String
    designation         String
    averageRating       Float   @default(0.0)

    isDeleted Boolean   @default(false)
    deletedAt DateTime?
    createdAt DateTime  @default(now())
    updatedAt DateTime  @updatedAt

    userId String @unique
    user   User   @relation(fields: [userId], references: [id], onDelete: Cascade, onUpdate: Cascade)

    specialities DoctorSpeciality[]

    @@index([email], name: "idx_doctor_email")
    @@index([isDeleted], name: "idx_doctor_isDeleted")
    @@map("doctor")
}
 */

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