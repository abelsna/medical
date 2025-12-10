import models from '../models/index.js';
import { Op } from 'sequelize';

const { Review, Product, Order, User, OrderItem } = models;

/**
 * @swagger
 * /api/products/{productId}/reviews:
 *   get:
 *     summary: Get product reviews
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of reviews per page
 *       - in: query
 *         name: rating
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         description: Filter by rating
 *     responses:
 *       200:
 *         description: Successfully retrieved product reviews
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reviews:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Review'
 *                 totalPages:
 *                   type: integer
 *                 currentPage:
 *                   type: integer
 *                 totalReviews:
 *                   type: integer
 *       500:
 *         description: Internal server error
 */
export const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const { page = 1, limit = 10, rating } = req.query;
        const offset = (page - 1) * limit;
        
        const whereClause = { 
            product_id: productId, 
            is_approved: true 
        };
        
        if (rating) whereClause.rating = rating;
        
        const reviews = await Review.findAndCountAll({
            where: whereClause,
            include: [
                { 
                    model: User, 
                    as: 'user', 
                    attributes: ['first_name', 'last_name'] 
                }
            ],
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
        
        res.status(200).json({
            reviews: reviews.rows,
            totalPages: Math.ceil(reviews.count / limit),
            currentPage: parseInt(page),
            totalReviews: reviews.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get product reviews',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/products/{productId}/reviews:
 *   post:
 *     summary: Create a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *               - order_id
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 example: "Great product quality!"
 *               order_id:
 *                 type: integer
 *                 example: 123
 *     responses:
 *       201:
 *         description: Review submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 review:
 *                   $ref: '#/components/schemas/Review'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
export const createReview = async (req, res) => {
    try {
        const { productId } = req.params;
        const { rating, comment, order_id } = req.body;
        
        // Verify user purchased the product
        const order = await Order.findOne({
            where: { 
                id: order_id, 
                user_id: req.user.id,
                status: 'delivered'
            },
            include: [{
                model: OrderItem,
                as: 'items',
                where: { product_id: productId }
            }]
        });
        
        if (!order) {
            return res.status(400).json({ 
                message: 'You can only review products you have purchased and received' 
            });
        }
        
        // Check if review already exists for this order and product
        const existingReview = await Review.findOne({
            where: { 
                user_id: req.user.id, 
                product_id: productId,
                order_id: order_id
            }
        });
        
        if (existingReview) {
            return res.status(400).json({ 
                message: 'You have already reviewed this product for this order' 
            });
        }
        
        const review = await Review.create({
            user_id: req.user.id,
            product_id: productId,
            order_id: order_id,
            rating,
            comment,
            is_approved: false // Requires admin approval
        });
        
        res.status(201).json({
            message: 'Review submitted successfully and awaiting approval',
            review
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to create review',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/reviews/{id}:
 *   put:
 *     summary: Update a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Review ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 4
 *               comment:
 *                 type: string
 *                 example: "Updated review comment"
 *     responses:
 *       200:
 *         description: Review updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 review:
 *                   $ref: '#/components/schemas/Review'
 *       400:
 *         description: Bad request
 *       404:
 *         description: Review not found
 */
export const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const review = await Review.findOne({
            where: { 
                id, 
                user_id: req.user.id 
            }
        });
        
        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }
        
        await review.update({
            ...req.body,
            is_approved: false // Require re-approval after update
        });
        
        res.status(200).json({
            message: 'Review updated successfully and awaiting approval',
            review
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to update review',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/reviews/{id}:
 *   delete:
 *     summary: Delete a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Review not found
 *       500:
 *         description: Internal server error
 */
export const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const review = await Review.findOne({
            where: { 
                id, 
                user_id: req.user.id 
            }
        });
        
        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }
        
        await review.destroy();
        
        res.status(200).json({ message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete review',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/admin/reviews/pending:
 *   get:
 *     summary: Get pending reviews (Admin only)
 *     tags: [Admin Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of reviews per page
 *     responses:
 *       200:
 *         description: Successfully retrieved pending reviews
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reviews:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Review'
 *                 totalPages:
 *                   type: integer
 *                 currentPage:
 *                   type: integer
 *                 totalReviews:
 *                   type: integer
 *       403:
 *         description: Access denied
 *       500:
 *         description: Internal server error
 */
export const getPendingReviews = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;
        
        const reviews = await Review.findAndCountAll({
            where: { is_approved: false },
            include: [
                { model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] },
                { model: Product, as: 'product', attributes: ['name', 'id'] },
                { model: Order, as: 'order', attributes: ['id', 'order_number'] }
            ],
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
        
        res.status(200).json({
            reviews: reviews.rows,
            totalPages: Math.ceil(reviews.count / limit),
            currentPage: parseInt(page),
            totalReviews: reviews.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get pending reviews',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/admin/reviews/{id}/approve:
 *   patch:
 *     summary: Approve a review (Admin only)
 *     tags: [Admin Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review approved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 review:
 *                   $ref: '#/components/schemas/Review'
 *       403:
 *         description: Access denied
 *       404:
 *         description: Review not found
 *       500:
 *         description: Internal server error
 */
export const approveReview = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        const { id } = req.params;
        const review = await Review.findByPk(id);
        
        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }
        
        await review.update({ is_approved: true });
        
        res.status(200).json({
            message: 'Review approved successfully',
            review
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to approve review',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/products/{productId}/reviews/stats:
 *   get:
 *     summary: Get review statistics for a product
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Successfully retrieved review statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 stats:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       rating:
 *                         type: integer
 *                       count:
 *                         type: string
 *                 totalReviews:
 *                   type: integer
 *                 averageRating:
 *                   type: string
 *       500:
 *         description: Internal server error
 */
export const getReviewStats = async (req, res) => {
    try {
        const { productId } = req.params;
        
        const stats = await Review.findAll({
            where: { 
                product_id: productId,
                is_approved: true 
            },
            attributes: [
                'rating',
                [models.sequelize.fn('COUNT', models.sequelize.col('id')), 'count']
            ],
            group: ['rating'],
            order: [['rating', 'DESC']]
        });
        
        const totalReviews = stats.reduce((sum, stat) => sum + parseInt(stat.get('count')), 0);
        const averageRating = stats.reduce((sum, stat) => sum + (stat.rating * parseInt(stat.get('count'))), 0) / totalReviews;
        
        res.status(200).json({
            stats,
            totalReviews,
            averageRating: averageRating.toFixed(1)
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get review statistics',
            error: error.message
        });
    }
};

/**
 * @swagger
 * components:
 *   schemas:
 *     Review:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         user_id:
 *           type: integer
 *         product_id:
 *           type: integer
 *         order_id:
 *           type: integer
 *         rating:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         comment:
 *           type: string
 *         is_approved:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *         user:
 *           type: object
 *           properties:
 *             first_name:
 *               type: string
 *             last_name:
 *               type: string
 *         product:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *             id:
 *               type: integer
 *         order:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *             order_number:
 *               type: string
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