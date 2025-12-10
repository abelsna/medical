import sequelize from "../config/db.js";
import User from "./user.js";
import UserAddress from "./user_addresses.js";
import DoctorProfile from "./doctor_profile.js";
import Service from "./service.js";
import Appointment from "./appointment.js";
import MedicalRecord from "./medical_record.js";
import Payment from "./payment.js";
import Review from "./review.js";

// Initialize all models
const models = {
    User: User(sequelize),
    UserAddress: UserAddress(sequelize),
    DoctorProfile: DoctorProfile(sequelize),
    Service: Service(sequelize),
    Appointment: Appointment(sequelize),
    MedicalRecord: MedicalRecord(sequelize),
    Payment: Payment(sequelize),
    Review: Review(sequelize)
};

// ===== ASSOCIATIONS =====

// User Associations
models.User.hasMany(models.UserAddress, { foreignKey: 'user_id', as: 'addresses' });
models.User.hasOne(models.DoctorProfile, { foreignKey: 'user_id', as: 'doctor_profile' });
models.User.hasMany(models.Appointment, { foreignKey: 'patient_id', as: 'patient_appointments' });
models.User.hasMany(models.Appointment, { foreignKey: 'doctor_id', as: 'doctor_appointments' });
models.User.hasMany(models.MedicalRecord, { foreignKey: 'patient_id', as: 'patient_records' });
models.User.hasMany(models.MedicalRecord, { foreignKey: 'doctor_id', as: 'doctor_records' });
models.User.hasMany(models.Payment, { foreignKey: 'user_id', as: 'payments' });

// UserAddress Associations
models.UserAddress.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.UserAddress.hasMany(models.Appointment, { foreignKey: 'address_id', as: 'appointments' });

// DoctorProfile Associations
models.DoctorProfile.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

// Service Associations
models.Service.hasMany(models.Appointment, { foreignKey: 'service_id', as: 'appointments' });

// Appointment Associations
models.Appointment.belongsTo(models.User, { foreignKey: 'patient_id', as: 'patient' });
models.Appointment.belongsTo(models.User, { foreignKey: 'doctor_id', as: 'doctor' });
models.Appointment.belongsTo(models.Service, { foreignKey: 'service_id', as: 'service' });
models.Appointment.belongsTo(models.UserAddress, { foreignKey: 'address_id', as: 'address' });
models.Appointment.hasOne(models.MedicalRecord, { foreignKey: 'appointment_id', as: 'medical_record' });
models.Appointment.hasMany(models.Payment, { foreignKey: 'appointment_id', as: 'payments' });

// MedicalRecord Associations
models.MedicalRecord.belongsTo(models.Appointment, { foreignKey: 'appointment_id', as: 'appointment' });
models.MedicalRecord.belongsTo(models.User, { foreignKey: 'patient_id', as: 'patient' });
models.MedicalRecord.belongsTo(models.User, { foreignKey: 'doctor_id', as: 'doctor' });

// Payment Associations
// Note: Payment model might need update to reference appointment instead of order
models.Payment.belongsTo(models.Appointment, { foreignKey: 'appointment_id', as: 'appointment' });
models.Payment.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

// Review Associations (Optional, can be used for doctor reviews)
models.Review.belongsTo(models.User, { foreignKey: 'user_id', as: 'reviewer' });
// Assuming reviews might be for doctors or services, but for now let's leave it loosely coupled or remove if unused.
// If we want to review doctors, we might need a target_user_id or similar.
// For now, let's just keep it simple.

console.log('All models and associations have been initialized!');

export { sequelize };
export default models;