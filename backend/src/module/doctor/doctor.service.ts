import { prisma } from "../../lib/prisma";

const getAllDoctors = async () => {
    const doctors = await prisma.doctor.findMany({
        where: {
            isDeleted: false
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

    return doctors;
}

export const doctorService = {
    getAllDoctors
}