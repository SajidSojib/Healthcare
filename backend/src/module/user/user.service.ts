import status from "http-status";
import { Role, Speciality } from "../../generated/prisma/client";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";
import { ICreateAdminPayload, ICreateDoctorPayload } from "./user.interface";

const createDoctor = async (payload: ICreateDoctorPayload) => {
    const specialities: Speciality[] = [];

    for (const speciality of payload.specialities) {
        const specialityData = await prisma.speciality.findUnique({
            where: {
                id: speciality.specialityId,
            },
        });

        if (!specialityData) {
            throw new AppError(status.NOT_FOUND, `Speciality with ID ${speciality.specialityId} not found`);
        }
        specialities.push(specialityData);
    }

    const userExists = await prisma.user.findUnique({
        where: {
            email: payload.doctor.email
        }
    })

   if (userExists) {
     throw new AppError(
       status.CONFLICT,
       `User with email ${payload.doctor.email} already exists`,
     );
   }

    const user = await auth.api.signUpEmail({
        body: {
            name: payload.doctor.name,
            email: payload.doctor.email,
            password: payload.password,
            role: Role.DOCTOR,
            needPasswordChange: true,
            image: payload.doctor.profilePhoto,
        }
    })

    try {
        const result = prisma.$transaction(async (tx) => {
            const doctor = await tx.doctor.create({
                data: {
                    userId: user.user?.id as string,
                    ...payload.doctor
                }
            })
            const doctorSpecialities = specialities.map(speciality => ({
                doctorId: doctor.id,
                specialityId: speciality.id
            }))
            await tx.doctorSpeciality.createMany({
                data: doctorSpecialities
            })
            
            const doctorData = await tx.doctor.findUnique({
                where: {
                    id: doctor.id
                },
                include: {
                    user: true,
                    specialities: {
                        select: {
                            speciality: {
                                select: {
                                    id: true,
                                    title: true,
                                    description: true,
                                    icon: true
                                }
                            }
                        }
                    }
                }
            })
            return doctorData;
        })

        return result;
    } catch (error) {
        console.log("Transaction error: ", error)
        await prisma.user.delete({
            where: {
                id: user.user?.id
            }
        })
        throw error;
    }
}


const createAdmin = async (payload: ICreateAdminPayload) => {
  const userExists = await prisma.user.findUnique({
    where: {
      email: payload.admin.email,
    },
  });

  if (userExists) {
    throw new AppError(
      status.CONFLICT,
      `User with email ${payload.admin.email} already exists`,
    );
  }

  const admin = await auth.api.signUpEmail({
    body: {
      name: payload.admin.name,
      email: payload.admin.email,
      password: payload.password,
      role: Role.ADMIN,
      needPasswordChange: true,
      image: payload.admin.profilePhoto,
      rememberMe: false,
    },
  });
  return admin;
};

export const userService = {
    createDoctor,
    createAdmin
};