import models from '../models/index.js';

const { Payment, Order, User } = models;

/**
 * @swagger
 * /api/payments:
 *   post:
 *     summary: Create a payment for an order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_id
 *               - payment_method
 *               - payment_gateway
 *             properties:
 *               order_id:
 *                 type: integer
 *                 example: 123
 *               payment_method:
 *                 type: string
 *                 enum: [credit_card, debit_card, paypal, bank_transfer]
 *                 example: "credit_card"
 *               payment_gateway:
 *                 type: string
 *                 example: "stripe"
 *     responses:
 *       201:
 *         description: Payment initiated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 payment:
 *                   $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Bad request
 *       404:
 *         description: Order not found
 */
export const createPayment = async (req, res) => {
    try {
        const { order_id, payment_method, payment_gateway } = req.body;
        
        // Verify order exists and belongs to user
        const order = await Order.findOne({
            where: { 
                id: order_id,
                user_id: req.user.id 
            }
        });
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        // Check if order is already paid
        if (order.status === 'delivered' || order.status === 'cancelled') {
            return res.status(400).json({ 
                message: `Cannot process payment for order with status: ${order.status}` 
            });
        }
        
        // Create payment record
        const payment = await Payment.create({
            order_id,
            user_id: req.user.id,
            payment_method,
            payment_gateway,
            amount: order.total_amount,
            status: 'pending'
        });
        
        // Here you would integrate with actual payment gateway
        // For now, we'll simulate payment processing
        
        // Simulate payment processing
        setTimeout(async () => {
            try {
                // Simulate successful payment 80% of the time
                const isSuccess = Math.random() > 0.2;
                
                if (isSuccess) {
                    await payment.update({
                        status: 'completed',
                        gateway_transaction_id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                        paid_at: new Date()
                    });
                    
                    await order.update({ 
                        status: 'confirmed'
                    });
                } else {
                    await payment.update({
                        status: 'failed',
                        failure_reason: 'Payment gateway declined transaction'
                    });
                }
            } catch (error) {
                console.error('Payment processing error:', error);
            }
        }, 2000);
        
        res.status(201).json({
            message: 'Payment initiated successfully',
            payment
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to create payment',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/payments/{id}:
 *   get:
 *     summary: Get payment by ID
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Payment ID
 *     responses:
 *       200:
 *         description: Successfully retrieved payment
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       404:
 *         description: Payment not found
 *       500:
 *         description: Internal server error
 */
export const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const whereClause = { id };
        if (req.user.role !== 'admin') {
            whereClause.user_id = req.user.id;
        }
        
        const payment = await Payment.findOne({
            where: whereClause,
            include: [
                { model: Order, as: 'order' },
                ...(req.user.role === 'admin' ? [{ model: User, as: 'user' }] : [])
            ]
        });
        
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }
        
        res.status(200).json(payment);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get payment',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/orders/{orderId}/payments:
 *   get:
 *     summary: Get all payments for an order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Successfully retrieved order payments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Payment'
 *       500:
 *         description: Internal server error
 */
export const getOrderPayments = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        const whereClause = { order_id: orderId };
        if (req.user.role !== 'admin') {
            whereClause.user_id = req.user.id;
        }
        
        const payments = await Payment.findAll({
            where: whereClause,
            order: [['created_at', 'DESC']]
        });
        
        res.status(200).json(payments);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get order payments',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/payments/{id}/refund:
 *   post:
 *     summary: Process refund for a payment (Admin only)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Payment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refund_reason
 *             properties:
 *               refund_amount:
 *                 type: number
 *                 format: float
 *                 example: 99.99
 *               refund_reason:
 *                 type: string
 *                 example: "Customer requested refund"
 *     responses:
 *       200:
 *         description: Refund processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 payment:
 *                   $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Bad request
 *       403:
 *         description: Access denied
 *       404:
 *         description: Payment not found
 */
export const processRefund = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        const { id } = req.params;
        const { refund_amount, refund_reason } = req.body;
        
        const payment = await Payment.findByPk(id, {
            include: [{ model: Order, as: 'order' }]
        });
        
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }
        
        if (payment.status !== 'completed') {
            return res.status(400).json({ 
                message: 'Can only refund completed payments' 
            });
        }
        
        const refundAmount = refund_amount || payment.amount;
        
        if (refundAmount > payment.amount) {
            return res.status(400).json({ 
                message: 'Refund amount cannot exceed original payment amount' 
            });
        }
        
        await payment.update({
            status: refundAmount === payment.amount ? 'refunded' : 'partially_refunded',
            refund_amount: refundAmount,
            refund_reason,
            refunded_at: new Date()
        });
        
        // Update order status if full refund
        if (refundAmount === payment.amount) {
            await payment.order.update({ status: 'refunded' });
        }
        
        res.status(200).json({
            message: 'Refund processed successfully',
            payment
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to process refund',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/admin/payments/stats:
 *   get:
 *     summary: Get payment statistics (Admin only)
 *     tags: [Admin Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved payment statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalPayments:
 *                   type: integer
 *                 completedPayments:
 *                   type: integer
 *                 failedPayments:
 *                   type: integer
 *                 totalRevenue:
 *                   type: number
 *                   format: float
 *                 totalRefunds:
 *                   type: number
 *                   format: float
 *                 netRevenue:
 *                   type: number
 *                   format: float
 *       403:
 *         description: Access denied
 *       500:
 *         description: Internal server error
 */
export const getPaymentStats = async (req, res) => {
    try {
        const totalPayments = await Payment.count();
        const completedPayments = await Payment.count({ where: { status: 'completed' } });
        const failedPayments = await Payment.count({ where: { status: 'failed' } });
        
        const revenueResult = await Payment.findOne({
            where: { status: 'completed' },
            attributes: [
                [models.sequelize.fn('SUM', models.sequelize.col('amount')), 'totalRevenue']
            ]
        });
        
        const refundResult = await Payment.findOne({
            where: { 
                [Op.or]: [
                    { status: 'refunded' },
                    { status: 'partially_refunded' }
                ]
            },
            attributes: [
                [models.sequelize.fn('SUM', models.sequelize.col('refund_amount')), 'totalRefunds']
            ]
        });
        
        const totalRevenue = revenueResult.get('totalRevenue') || 0;
        const totalRefunds = refundResult.get('totalRefunds') || 0;
        const netRevenue = totalRevenue - totalRefunds;
        
        res.status(200).json({
            totalPayments,
            completedPayments,
            failedPayments,
            totalRevenue: parseFloat(totalRevenue),
            totalRefunds: parseFloat(totalRefunds),
            netRevenue: parseFloat(netRevenue)
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get payment statistics',
            error: error.message
        });
    }
};

/**
 * @swagger
 * components:
 *   schemas:
 *     Payment:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         order_id:
 *           type: integer
 *         user_id:
 *           type: integer
 *         payment_method:
 *           type: string
 *           enum: [credit_card, debit_card, paypal, bank_transfer]
 *         payment_gateway:
 *           type: string
 *         amount:
 *           type: number
 *           format: float
 *         status:
 *           type: string
 *           enum: [pending, completed, failed, refunded, partially_refunded]
 *         gateway_transaction_id:
 *           type: string
 *         failure_reason:
 *           type: string
 *         refund_amount:
 *           type: number
 *           format: float
 *         refund_reason:
 *           type: string
 *         paid_at:
 *           type: string
 *           format: date-time
 *         refunded_at:
 *           type: string
 *           format: date-time
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *         order:
 *           $ref: '#/components/schemas/Order'
 *         user:
 *           $ref: '#/components/schemas/User'
 *     Order:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         user_id:
 *           type: integer
 *         total_amount:
 *           type: number
 *           format: float
 *         status:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         first_name:
 *           type: string
 *         last_name:
 *           type: string
 *         email:
 *           type: string
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         error:
 *           type: string
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */