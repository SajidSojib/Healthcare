import { Speciality } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";


const createspeciality = async (payload: Speciality) : Promise<Speciality> => {
    const speciality = await prisma.speciality.create({
        data: payload
    })
    return speciality;
}


const getAllspecialities = async () : Promise<Speciality[]> => {
    const specialities = await prisma.speciality.findMany();
    return specialities;
}


const deletespeciality = async (id: string) : Promise<Speciality> =>{
    const speciality = prisma.speciality.delete({
        where: { id }
    })
    return speciality
}


export const specialityService = {
    createspeciality,
    getAllspecialities,
    deletespeciality
}