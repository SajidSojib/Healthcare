import status from "http-status";
import { UserStatus } from "../../generated/prisma/enums";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";

interface IRegisterPatient {
  name: string;
  email: string;
  password: string;
}
interface ILoginUser {
    email: string;
    password: string;
}


const registerPatient = async (payload: IRegisterPatient) => {
    const { name, email, password } = payload;

    const { headers, response } = await auth.api.signUpEmail({
      body: { name, email, password },
      returnHeaders: true,
    });

    if (!response.user) {
      throw new AppError(status.INTERNAL_SERVER_ERROR, "User registration failed");
    }

    try {
        const patient = await prisma.$transaction(async (tx) => {
          return tx.patient.create({
            data: {
              userId: response.user.id,
              name,
              email,
            },
          });
        });

        return { headers, response, patient };
    } catch (error) {
        console.log("Transaction error ", error)
        await prisma.user.delete({
            where: {
                id: response.user.id
            }
        })
        throw error;
    }
}


const loginUser = async (payload: ILoginUser) => {
    const { email, password } = payload;

    const data = await auth.api.signInEmail({
        body: {
            email,
            password,
        }
    })

     if (!data.user) {
       throw new AppError(status.UNAUTHORIZED, "User login failed");
     }

     if (data.user.status === UserStatus.BLOCKED) {
       throw new AppError(status.FORBIDDEN, "User is blocked");
     }

     if (data.user.status === UserStatus.DELETED) {
       throw new AppError(status.NOT_FOUND, "User is deleted");
     }

    return data
}


export const authService = {
    registerPatient,
    loginUser
}