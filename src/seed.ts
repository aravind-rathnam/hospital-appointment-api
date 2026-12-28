import prisma from './lib/prisma.js'

function appointmentDate(daysFromNow: number, hour: number) {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + daysFromNow)
  date.setUTCHours(hour, 0, 0, 0)
  return date
}

async function main() {
  await prisma.appointment.deleteMany()
  await prisma.patient.deleteMany()
  await prisma.doctor.deleteMany()

  const priya = await prisma.doctor.create({
    data: {
      name: 'Dr. Priya Sharma',
      specialty: 'Cardiology',
      email: 'priya.sharma@hospital.io',
    },
  })
  const vikram = await prisma.doctor.create({
    data: {
      name: 'Dr. Vikram Rao',
      specialty: 'Neurology',
      email: 'vikram.rao@hospital.io',
    },
  })

  const aditi = await prisma.patient.create({
    data: {
      name: 'Aditi Mehra',
      email: 'aditi@example.com',
      phone: '9876543210',
      dateOfBirth: new Date('1990-04-12T00:00:00.000Z'),
    },
  })
  const rahul = await prisma.patient.create({
    data: {
      name: 'Rahul Singh',
      email: 'rahul@example.com',
    },
  })

  await prisma.appointment.create({
    data: {
      appointmentDate: appointmentDate(7, 10),
      notes: 'Annual cardiac checkup',
      patient: { connect: { id: aditi.id } },
      doctor: { connect: { id: priya.id } },
    },
  })
  await prisma.appointment.create({
    data: {
      appointmentDate: appointmentDate(8, 14),
      patient: { connect: { id: rahul.id } },
      doctor: { connect: { id: vikram.id } },
    },
  })

  const [doctorCount, patientCount, appointmentCount] = await Promise.all([
    prisma.doctor.count(),
    prisma.patient.count(),
    prisma.appointment.count(),
  ])

  console.log(
    `Doctors: ${doctorCount}, Patients: ${patientCount}, Appointments: ${appointmentCount}`,
  )
}

main().finally(async () => {
  await prisma.$disconnect()
})
