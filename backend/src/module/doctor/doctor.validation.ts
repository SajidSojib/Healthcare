import z from "zod";
import { Gender } from "../../generated/prisma/enums";

const updateDoctorZodObject = z.object({
  name: z
    .string("Name is required")
    .min(2, "Name must be at least 2 characters long")
    .max(50, "Name must be at most 50 characters long"),
  profilePhoto: z.url("Profile photo must be a valid URL"),
  contactNumber: z
    .string("Contact number is required")
    .min(11, "Contact number must be at least 11 characters long")
    .max(14, "Contact number must be at most 14 characters long")
    .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Invalid contact number"),
  address: z
    .string("Address is required")
    .min(5, "Address must be at least 5 characters long")
    .max(150, "Address must be at most 150 characters long"),
  registrationNumber: z.string("Registration number is required"),
  experience: z
    .int("Experience must be an integer")
    .nonnegative("Experience cannot be negative"),
  gender: z.enum(
    [Gender.MALE, Gender.FEMALE, Gender.OTHER],
    "Gender must be one of 'MALE', 'FEMALE', or 'OTHER'",
  ),
  appointmentFee: z
    .number("Appointment fee must be a number")
    .nonnegative("Appointment fee cannot be negative"),
  qualification: z
    .string("Qualification is required")
    .min(5, "Qualification must be at least 5 characters long")
    .max(100, "Qualification must be at most 100 characters long"),
  currentWorkingPlace: z
    .string("Current working place is required")
    .min(5, "Current working place must be at least 5 characters long")
    .max(100, "Current working place must be at most 100 characters long"),
  designation: z
    .string("Designation is required")
    .min(2, "Designation must be at least 2 characters long")
    .max(100, "Designation must be at most 100 characters long"),
  specialties: z
    .array(
      z.object({
        specialityId: z.uuid("Speciality ID must be a valid UUID"),
      }),
    )
    .optional(),
}).partial();


export const doctorValidation = {
  updateDoctorZodObject,
};