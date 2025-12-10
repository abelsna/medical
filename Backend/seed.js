import models, { sequelize } from './models/index.js';
import argon2 from 'argon2';

const { User, DoctorProfile, Service, Appointment, MedicalRecord, UserAddress } = models;

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seed...');

        // Sync database (force: true drops tables and recreates them)
        await sequelize.sync({ force: true });
        console.log('✅ Database synced (cleared).');

        // 1. Create Users
        const passwordHash = await argon2.hash('password123'); // Default password for all

        const admin = await User.create({
            first_name: 'Admin',
            last_name: 'User',
            email: 'admin@medical.com',
            password_hash: passwordHash,
            role: 'admin',
            phone_number: '1234567890'
        });
        console.log('👤 Admin created');

        const doctor = await User.create({
            first_name: 'Sarah',
            last_name: 'Smith',
            email: 'doctor@medical.com',
            password_hash: passwordHash,
            role: 'doctor',
            phone_number: '9876543210'
        });
        console.log('👤 Doctor created');

        const patient = await User.create({
            first_name: 'John',
            last_name: 'Doe',
            email: 'patient@medical.com',
            password_hash: passwordHash,
            role: 'patient',
            phone_number: '5551234567'
        });
        console.log('👤 Patient created');

        // 2. Create Doctor Profile
        await DoctorProfile.create({
            user_id: doctor.id,
            specialization: 'Cardiology',
            bio: 'Dr. Smith has over 15 years of experience in cardiology.',
            hourly_rate: 150.00,
            license_number: 'MD12345',
            availability_hours: 'Mon-Fri 9:00 AM - 5:00 PM'
        });
        console.log('🥼 Doctor Profile created');

        // 3. Create Services
        const service1 = await Service.create({
            name: 'General Consultation',
            description: 'Standard medical checkup and consultation.',
            base_price: 50.00,
            duration_minutes: 30
        });

        const service2 = await Service.create({
            name: 'Cardiology Screening',
            description: 'Comprehensive heart health screening.',
            base_price: 200.00,
            duration_minutes: 60
        });
        console.log('🏥 Services created');

        // 4. Create Patient Address
        const address = await UserAddress.create({
            user_id: patient.id,
            label: 'Home',
            address_line1: '123 Main St',
            city: 'Addis Ababa',
            country: 'Ethiopia',
            is_default: true
        });
        console.log('🏠 Address created');

        // 5. Create Appointments
        // Past appointment (Completed)
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - 5);

        const pastAppointment = await Appointment.create({
            patient_id: patient.id,
            doctor_id: doctor.id,
            service_id: service1.id,
            appointment_date: pastDate,
            status: 'completed',
            notes: 'Regular checkup',
            address_id: address.id
        });

        // Upcoming appointment
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 2);

        await Appointment.create({
            patient_id: patient.id,
            doctor_id: doctor.id,
            service_id: service2.id,
            appointment_date: futureDate,
            status: 'confirmed',
            notes: 'Heart palpitations concern',
            address_id: address.id
        });
        console.log('📅 Appointments created');

        // 6. Create Medical Record for past appointment
        await MedicalRecord.create({
            appointment_id: pastAppointment.id,
            patient_id: patient.id,
            doctor_id: doctor.id,
            diagnosis: 'Healthy',
            prescription: 'Vitamins',
            treatment_notes: 'Patient is in good health. Recommended daily exercise.'
        });
        console.log('Vk Medical Record created');

        console.log('\n✅ Seeding complete!');
        console.log('------------------------------------------------');
        console.log('credentials:');
        console.log('Admin:   admin@medical.com   / password123');
        console.log('Doctor:  doctor@medical.com  / password123');
        console.log('Patient: patient@medical.com / password123');
        console.log('------------------------------------------------');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seedDatabase();
