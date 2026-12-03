import z from "zod";

const createSpecialityZodObject = z.object({
  title: z
    .string("Speciality name is required")
    .min(2, "Speciality name must be at least 2 characters long")
    .max(50, "Speciality name must be at most 50 characters long"),
  description: z
    .string("Description is required")
    .min(5, "Description must be at least 5 characters long")
    .max(150, "Description must be at most 150 characters long")
    .optional(),
});


export const specialityValidation = {
  createSpecialityZodObject,
};