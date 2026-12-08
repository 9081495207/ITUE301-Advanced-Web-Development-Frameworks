const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const rootEnv = path.resolve(__dirname, '../.env');
const localEnv = path.resolve(__dirname, '.env');
dotenv.config({ path: fs.existsSync(localEnv) ? localEnv : rootEnv });

const User = require('./models/User');
const Doctor = require('./models/Doctor');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Rao',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Kulkarni',
    specialization: 'Neurology',
    consultationFee: 900,
    isAvailable: false,
  },
];

async function seedDatabase() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding:', process.env.MONGO_URI);

  for (const doc of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: doc.name },
      { $setOnInsert: doc },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log('Seeded doctors (including unavailable doctor Dr. Sneha Kulkarni).');

  // Create doctor login account directly in MongoDB (role: 'doctor')
  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedDoctorPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Mehta',
      email: doctorEmail,
      password: hashedDoctorPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor user: doctor@medislot.com / Doctor@123');
  }

  // Create sample patient login account
  const patientEmail = 'patient@medislot.com';
  const existingPatientUser = await User.findOne({ email: patientEmail });
  if (!existingPatientUser) {
    const hashedPatientPassword = await bcrypt.hash('Patient@123', 10);
    await User.create({
      name: 'Jainam Kamani',
      email: patientEmail,
      password: hashedPatientPassword,
      phone: '9123456789',
      role: 'patient',
    });
    console.log('Seeded patient user: patient@medislot.com / Patient@123');
  }

  await mongoose.disconnect();
  console.log('Seeding complete.');
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
