import { DataTypes } from 'sequelize';

export default function (sequelize) {
    const MedicalRecord = sequelize.define('MedicalRecord', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        appointment_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: {
                model: 'appointments',
                key: 'id'
            }
        },
        patient_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        doctor_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        diagnosis: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        prescription: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        treatment_notes: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'medical_records',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return MedicalRecord;
}
