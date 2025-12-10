import { DataTypes } from 'sequelize';

export default function (sequelize) {
    const Payment = sequelize.define('Payment', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        order_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        payment_method: {
            type: DataTypes.ENUM('card', 'bank_transfer', 'mobile_money', 'cash_on_delivery', 'credit_card', 'debit_card', 'paypal'),
            allowNull: false
        },
        payment_gateway: {
            type: DataTypes.STRING(100),
            allowNull: true // e.g., 'stripe', 'paypal', 'telebirr', 'cbebirr'
        },
        gateway_transaction_id: {
            type: DataTypes.STRING(255),
            allowNull: true // Unique ID from payment gateway
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: 0
            }
        },
        currency: {
            type: DataTypes.STRING(3),
            defaultValue: 'ETB',
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'partially_refunded'),
            defaultValue: 'pending',
            allowNull: false
        },
        gateway_response: {
            type: DataTypes.TEXT,
            allowNull: true // Raw response from payment gateway
        },
        failure_reason: {
            type: DataTypes.TEXT,
            allowNull: true // Why payment failed
        },
        refund_amount: {
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0,
            allowNull: false,
            validate: {
                min: 0
            }
        },
        refund_reason: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        paid_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        refunded_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        },
        updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        }
    }, {
        tableName: 'payments',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        hooks: {
            beforeUpdate: (payment) => {
                payment.updated_at = new Date();
                
                // Automatically set paid_at when status changes to completed
                if (payment.status === 'completed' && payment.changed('status') && !payment.paid_at) {
                    payment.paid_at = new Date();
                }
                
                // Automatically set refunded_at when status changes to refunded
                if ((payment.status === 'refunded' || payment.status === 'partially_refunded') && 
                    payment.changed('status') && !payment.refunded_at) {
                    payment.refunded_at = new Date();
                }
            }
        },
        indexes: [
            { fields: ['order_id'] },
            { fields: ['user_id'] },
            { fields: ['status'] },
            { fields: ['payment_method'] },
            { fields: ['gateway_transaction_id'] },
            { fields: ['created_at'] }
        ]
    });
    

    return Payment;
}