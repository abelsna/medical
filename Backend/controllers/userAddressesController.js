import models from '../models/index.js';

const { UserAddress } = models;

/**
 * @swagger
 * /api/user/addresses:
 *   get:
 *     summary: Get all user addresses
 *     tags: [User Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved user addresses
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UserAddress'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getUserAddresses = async (req, res) => {
    try {
        const addresses = await UserAddress.findAll({
            where: { user_id: req.user.id },
            order: [['is_default', 'DESC'], ['created_at', 'DESC']]
        });
        
        res.status(200).json({ addresses });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get user addresses',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/user/addresses/{id}:
 *   get:
 *     summary: Get address by ID
 *     tags: [User Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Address ID
 *     responses:
 *       200:
 *         description: Successfully retrieved address
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserAddress'
 *       404:
 *         description: Address not found
 *       500:
 *         description: Internal server error
 */
export const getAddressById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const address = await UserAddress.findOne({
            where: { 
                id, 
                user_id: req.user.id 
            }
        });
        
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }
        
        res.status(200).json(address);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get address',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/user/addresses:
 *   post:
 *     summary: Create a new user address
 *     tags: [User Addresses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - address_line1
 *               - city
 *               - state
 *               - postal_code
 *               - country
 *             properties:
 *               address_line1:
 *                 type: string
 *                 example: "123 Main Street"
 *               address_line2:
 *                 type: string
 *                 example: "Apt 4B"
 *               city:
 *                 type: string
 *                 example: "New York"
 *               state:
 *                 type: string
 *                 example: "NY"
 *               postal_code:
 *                 type: string
 *                 example: "10001"
 *               country:
 *                 type: string
 *                 example: "USA"
 *               is_default:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       201:
 *         description: Address created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 address:
 *                   $ref: '#/components/schemas/UserAddress'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
export const createUserAddress = async (req, res) => {
    try {
        const addressData = {
            user_id: req.user.id,
            label: req.body.label || 'Home', // Default label if not provided
            ...req.body
        };
        
        // If this address is set as default, unset other defaults
        if (addressData.is_default) {
            await UserAddress.update(
                { is_default: false },
                { where: { user_id: req.user.id, is_default: true } }
            );
        }
        
        const address = await UserAddress.create(addressData);
        
        res.status(201).json({
            message: 'Address created successfully',
            address
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to create address',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/user/addresses/{id}:
 *   put:
 *     summary: Update user address
 *     tags: [User Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Address ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               address_line1:
 *                 type: string
 *                 example: "123 Updated Street"
 *               address_line2:
 *                 type: string
 *                 example: "Suite 500"
 *               city:
 *                 type: string
 *                 example: "Los Angeles"
 *               state:
 *                 type: string
 *                 example: "CA"
 *               postal_code:
 *                 type: string
 *                 example: "90210"
 *               country:
 *                 type: string
 *                 example: "USA"
 *               is_default:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Address updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 address:
 *                   $ref: '#/components/schemas/UserAddress'
 *       400:
 *         description: Bad request
 *       404:
 *         description: Address not found
 */
export const updateUserAddress = async (req, res) => {
    try {
        const { id } = req.params;
        
        const address = await UserAddress.findOne({
            where: { 
                id, 
                user_id: req.user.id 
            }
        });
        
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }
        
        // If this address is being set as default, unset other defaults
        if (req.body.is_default && !address.is_default) {
            await UserAddress.update(
                { is_default: false },
                { 
                    where: { 
                        user_id: req.user.id, 
                        is_default: true,
                        id: { [models.Sequelize.Op.ne]: id }
                    } 
                }
            );
        }
        
        await address.update(req.body);
        
        res.status(200).json({
            message: 'Address updated successfully',
            address
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to update address',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/user/addresses/{id}:
 *   delete:
 *     summary: Delete user address
 *     tags: [User Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Address ID
 *     responses:
 *       200:
 *         description: Address deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Address not found
 *       500:
 *         description: Internal server error
 */
export const deleteUserAddress = async (req, res) => {
    try {
        const { id } = req.params;
        
        const address = await UserAddress.findOne({
            where: { 
                id, 
                user_id: req.user.id 
            }
        });
        
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }
        
        await address.destroy();
        
        res.status(200).json({ message: 'Address deleted successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete address',
            error: error.message
        });
    }
};

/**
 * @swagger
 * /api/user/addresses/{id}/default:
 *   patch:
 *     summary: Set address as default
 *     tags: [User Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Address ID to set as default
 *     responses:
 *       200:
 *         description: Default address set successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 address:
 *                   $ref: '#/components/schemas/UserAddress'
 *       400:
 *         description: Bad request
 *       404:
 *         description: Address not found
 */
export const setDefaultAddress = async (req, res) => {
    try {
        const { id } = req.params;
        
        const address = await UserAddress.findOne({
            where: { 
                id, 
                user_id: req.user.id 
            }
        });
        
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }
        
        // Unset all other default addresses
        await UserAddress.update(
            { is_default: false },
            { 
                where: { 
                    user_id: req.user.id, 
                    is_default: true,
                    id: { [models.Sequelize.Op.ne]: id }
                } 
            }
        );
        
        // Set this address as default
        await address.update({ is_default: true });
        
        res.status(200).json({
            message: 'Default address set successfully',
            address
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to set default address',
            error: error.message
        });
    }
};

/**
 * @swagger
 * components:
 *   schemas:
 *     UserAddress:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         user_id:
 *           type: integer
 *         address_line1:
 *           type: string
 *         address_line2:
 *           type: string
 *         city:
 *           type: string
 *         state:
 *           type: string
 *         postal_code:
 *           type: string
 *         country:
 *           type: string
 *         is_default:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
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