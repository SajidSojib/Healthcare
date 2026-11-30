import { UserStatus } from "../../generated/prisma/enums";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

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
      throw new Error("User registration failed");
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

    if(!data.user) {
        throw new Error("User login failed");
    }
    if(data.user.status === UserStatus.BLOCKED) {
        throw new Error("User is blocked");
    }
    if(data.user.status === UserStatus.DELETED) {
        throw new Error("User is deleted");
    }

    return data
}


export const authService = {
    registerPatient,
    loginUser
}