// src/test.ts
import prisma from './lib/prisma.js';
import { createPatient, getPatient, searchPatients, updatePatientPhone } from './patients.js';
import { createDoctor, listDoctorsBySpecialty, deleteDoctor } from './doctors.js';
import {
  bookAppointment,
  getAppointmentFull,
  getDoctorUpcomingAppointments,
  setAppointmentStatus,
  cancelAllPatientAppointments,
  deleteAppointment,
} from './appointments.js';

async function main() {
  const stamp = Date.now();
  let patientId: number | undefined;
  let doctorId: number | undefined;
  let appointmentId: number | undefined;

  try {
    console.log('── Patients ──────────────────────────');
    const patient = await createPatient({
      name: 'Test Patient',
      email: `test.patient.${stamp}@example.com`,
      phone: '9999999999',
    });
    patientId = patient.id;
    console.log('Created:', patient.name);
    console.log('Found:', (await getPatient(patient.id)).name);
    console.log('Updated phone:', (await updatePatientPhone(patient.id, '8888888888')).phone);
    console.log('Search results:', (await searchPatients('test patient')).length);

    console.log('── Doctors ───────────────────────────');
    const doctor = await createDoctor({
      name: 'Dr. Test',
      specialty: 'General Medicine',
      email: `dr.test.${stamp}@hospital.io`,
    });
    doctorId = doctor.id;
    console.log('Created:', doctor.name);
    console.log('General Medicine doctors:', (await listDoctorsBySpecialty('general')).length);

    console.log('── Appointments ──────────────────────');
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const appointment = await bookAppointment(patient.id, doctor.id, nextWeek, 'Initial consultation');
    appointmentId = appointment.id;
    console.log('Booked for', appointment.patient.name);

    const full = await getAppointmentFull(appointment.id);
    console.log('Full fetch:', full.patient.name, 'with', full.doctor.name);
    console.log('Doctor schedule:', (await getDoctorUpcomingAppointments(doctor.id)).length, 'appointment(s)');

    try {
      await deleteDoctor(doctor.id);
    } catch (error) {
      console.log('Delete doctor with an appointment:', (error as Error).message);
    }

    console.log('Status updated to:', (await setAppointmentStatus(appointment.id, 'completed')).status);

    const followUp = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    await bookAppointment(patient.id, doctor.id, followUp, 'Follow-up');
    console.log('Cancelled scheduled appointments:', await cancelAllPatientAppointments(patient.id));
  } finally {
    console.log('── Cleanup ───────────────────────────');
    if (appointmentId !== undefined) await deleteAppointment(appointmentId).catch(() => {});
    // Deleting the patient also removes the follow-up appointment (ON DELETE CASCADE).
    if (patientId !== undefined) await prisma.patient.delete({ where: { id: patientId } }).catch(() => {});
    if (doctorId !== undefined) await prisma.doctor.delete({ where: { id: doctorId } }).catch(() => {});
    console.log('Test data cleaned up.');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());