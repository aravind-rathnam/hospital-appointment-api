import { Prisma } from '../generated/prisma/client.js'
import prisma from './lib/prisma.js'

export function createDoctor(data: {
  name: string
  specialty: string
  email: string
}) {
  return prisma.doctor.create({ data })
}

export async function getDoctor(id: number) {
  const doctor = await prisma.doctor.findUnique({ where: { id } })

  if (!doctor) {
    throw new Error('Doctor not found')
  }

  return doctor
}

export function listDoctorsBySpecialty(specialty: string) {
  return prisma.doctor.findMany({
    where: {
      specialty: {
        contains: specialty,
        mode: 'insensitive',
      },
    },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      specialty: true,
      email: true,
    },
  })
}

export async function deleteDoctor(id: number) {
  try {
    return await prisma.doctor.delete({ where: { id } })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new Error('Cannot delete a doctor who still has appointments.')
    }

    throw error
  }
}
