import { DataTypes } from 'sequelize';

export default function (sequelize) {
    const DoctorProfile = sequelize.define('DoctorProfile', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        specialization: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        bio: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        hourly_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        license_number: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        availability_hours: {
            type: DataTypes.STRING(255), // e.g., "Mon-Fri 9-5" or JSON string
            allowNull: true
        }
    }, {
        tableName: 'doctor_profiles',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return DoctorProfile;
}
