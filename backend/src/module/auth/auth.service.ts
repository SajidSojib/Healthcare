import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

interface IRegisterPatient {
  name: string;
  email: string;
  password: string;
}
const registerPatient = async (payload: IRegisterPatient) => {
    const { name, email, password } = payload;

    const data = await auth.api.signUpEmail({
        body: {
            name,
            email,
            password,
        }
    })

    if(!data.user) {
        throw new Error("User registration failed");
    }

    // TODO: After adding patient table, add data to patient table as well
    // const patient = await prisma.$transaction(async (tx) => {

    // })
    return data
}


export const authService = {
    registerPatient
}