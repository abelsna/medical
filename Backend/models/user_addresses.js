import { DataTypes } from 'sequelize';

export default function (sequelize) {
    const UserAddress = sequelize.define('UserAddress', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            autoIncrement: false,
            references: {
                model: 'users', // This should match your User table name
                key: 'id'
            }
        },
        label: {
            type: DataTypes.STRING(50),
            allowNull: false,
            validate: {
                notEmpty: true
            }
        },
        address_line1: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notEmpty: true
            }
        },
        address_line2: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        city: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: {
                notEmpty: true
            }
        },
        state_region: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        zip_code: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        country: {
            type: DataTypes.STRING(100),
            allowNull: false,
            defaultValue: 'Ethiopia', // You can set a default for your context
            validate: {
                notEmpty: true
            }
        },
        is_default: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        }
    }, {
        tableName: 'user_addresses',
        timestamps: false, // We only have created_at, so disable automatic timestamps
        hooks: {
            beforeCreate: async (userAddress) => {
                // If this address is set as default, unset other defaults for this user
                if (userAddress.is_default) {
                    await UserAddress.update(
                        { is_default: false },
                        {
                            where: {
                                user_id: userAddress.user_id,
                                is_default: true
                            }
                        }
                    );
                }
            },
            beforeUpdate: async (userAddress) => {
                // If this address is being set as default, unset other defaults for this user
                if (userAddress.is_default && userAddress.changed('is_default')) {
                    await UserAddress.update(
                        { is_default: false },
                        {
                            where: {
                                user_id: userAddress.user_id,
                                is_default: true,
                                id: { [sequelize.Sequelize.Op.ne]: userAddress.id }
                            }
                        }
                    );
                }
            }
        }
    });

    return UserAddress;
}