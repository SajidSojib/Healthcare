import { prisma } from "../../lib/prisma";
// import { IUpdateDoctor } from "./doctor.interface";

const getAllDoctors = async () => {
  const doctors = await prisma.doctor.findMany({
    where: {
      isDeleted: false,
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
              icon: true,
            },
          },
        },
      },
    },
  });

  return doctors;
};

// const updateDoctor = async (doctorId: string, payload: IUpdateDoctor) => {
//   const doctor = await prisma.doctor.findUnique({
//     where: {
//       id: doctorId,
//     },
//   });

//   if (!doctor) {
//     throw new Error("Doctor not found");
//   }

//   const { specialities, ...doctorData } = payload;
//   const updatedDoctor = await prisma.doctor.update({
//     where: {
//       id: doctorId,
//     },
//     data: doctorData,
//     include: {
//       specialities: {
//         include: {
//           speciality: true,
//         },
//       },
//     },
//   });

//   if (specialities && specialities.length > 0) {
//     // Delete old specialties
//     await prisma.doctorSpeciality.deleteMany({
//       where: { doctorId: doctorId },
//     });

//     // Add new specialties
//     const specialtiesData = specialities.map((speciality) => ({
//       doctorId: doctorId,
//       specialityId: speciality.specialityId,
//     }));

//     await prisma.doctorSpeciality.createMany({
//       data: specialtiesData,
//     });

//     // Fetch updated doctor with new specialties
//     const result = await prisma.doctor.findUnique({
//       where: { id: doctorId },
//       include: {
//         specialities: {
//           include: {
//             speciality: true,
//           },
//         },
//       },
//     });

//     return {...result, specialities: result?.specialities.map((ds) => ds.speciality)};
//   }
//   return { ...updatedDoctor, specialities: updatedDoctor.specialities.map((ds) => ds.speciality) };
// };

export const doctorService = {
  getAllDoctors,
//   updateDoctor,
};
