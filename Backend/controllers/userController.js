import models from '../models/index.js';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';

const { User } = models;

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - password
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: John
 *               lastName:
 *                 type: string
 *                 example: Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john.doe@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request - Failed to create user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createUser = async (req, res) => {
    try {
        const { first_name, last_name, email, password, role } = req.body;

        // If role is specified and it's not 'patient', check if user is authenticated as admin
        if (role && role !== 'patient') {
            // Check for authentication token
            const access_token = req.headers.authorization?.split(" ")[1];
            if (!access_token) {
                return res.status(401).json({
                    message: "Authentication required to create users with elevated roles"
                });
            }

            try {
                const decoded = jwt.verify(access_token, process.env.JWT_SECRET);
                if (decoded.role !== 'admin') {
                    return res.status(403).json({
                        message: "Only admins can create users with elevated roles"
                    });
                }
            } catch (error) {
                return res.status(401).json({
                    message: "Invalid or expired token"
                });
            }
        }

        const hashedPassword = await argon2.hash(password);

        const created = await User.create({
            first_name: first_name,
            last_name: last_name,
            email,
            password_hash: hashedPassword,
            role: role || 'patient' // Default to patient role if not specified
        });
        res.status(201).json({
            message: "User created successfully",
            user: created
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to create user",
            error: error.message
        })
    }
}

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john.doe@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: login successful
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 access_token:
 *                   type: string
 *                 refresh_token:
 *                   type: string
 *       401:
 *         description: Invalid password
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
export const Login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } })
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
        const checkPassword = await argon2.verify(user.password_hash, password);
        if (!checkPassword) {
            return res.status(401).json({
                message: "Invalid password"
            })
        }
        const access_token = generateToken({
            user_id: user.id,
            role: user.role,
            expire_in: '1h',
            type: 'access'
        })
        const refresh_token = generateToken({
            user_id: user.id, role: user.role, expire_in: '7d', type: 'refresh'
        })
        res.status(200).json({
            message: "login successful",
            user: user,
            access_token,
            refresh_token
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to login",
            error: error.message
        });
    }
}

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            include: [
                {
                    model: models.DoctorProfile,
                    as: 'doctor_profile',
                    required: false
                }
            ]
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user: user
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to get user profile",
            error: error.message
        });
    }
}

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: List all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Successful operation
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request - Failed to list users
 */
export const listUsers = async (req, res) => {
    try {
        const { role } = req.query;
        const requestingUserRole = req.user.role;
        const whereClause = {};

        // Security: Non-admins can only list doctors
        if (requestingUserRole !== 'admin') {
            if (role && role !== 'doctor') {
                return res.status(403).json({ message: "Access denied. You can only view doctor profiles." });
            }
            // If no role specified, force filter to doctors only (or deny, but forcing is friendlier for generic lists)
            whereClause.role = 'doctor';
        } else if (role) {
            // Admin can filter by any role
            whereClause.role = role;
        }

        const includeOptions = [];
        if (role === 'doctor') {
            includeOptions.push({
                model: models.DoctorProfile,
                as: 'doctor_profile', // Ensure this alias matches your association in models/index.js
                required: false
            });
        }

        const users = await User.findAll({
            where: whereClause,
            include: includeOptions
        });
        res.status(200).json({ users });
    } catch (error) {
        res.status(400).json({
            message: "Failed to list users",
            error: error.message
        })

    }
}

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tokens refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 access_token:
 *                   type: string
 *                 refresh_token:
 *                   type: string
 *       401:
 *         description: Unauthorized - Refresh token missing or invalid
 *       500:
 *         description: Internal server error
 */
export const RefreshToken = (req, res) => {
    try {
        const refreshToken = req.headers.authorization.split(" ")[1];
        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token is required"
            });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET_REFRESH);
        const access_token = generateToken({
            user_id: decoded.user_id,
            role: decoded.role,
            expire_in: '1h',
            type: 'access'
        })
        const refresh_Token_new = generateToken({
            user_id: decoded.user_id,
            role: decoded.role,
            expire_in: '7d',
            type: 'refresh'
        })
        res.send({
            access_token: access_token,
            refresh_token: refresh_Token_new
        })

    } catch (error) {
        res.status(500).json({
            message: "Failed to refresh token",
            error: error.message
        });
    }
}

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: John
 *               lastName:
 *                 type: string
 *                 example: Smith
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john.smith@example.com
 *     responses:
 *       200:
 *         description: User updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request - Failed to update user
 *       404:
 *         description: User not found
 */
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, lastName, email, doctorProfile } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        await user.update({
            first_name: firstName,
            last_name: lastName,
            email,
        });

        // Update Doctor Profile if provided and user is a doctor
        if (doctorProfile && user.role === 'doctor') {
            const [profile, created] = await models.DoctorProfile.findOrCreate({
                where: { user_id: user.id },
                defaults: {
                    specialization: doctorProfile.specialization || 'General',
                    bio: doctorProfile.bio || '',
                    hourly_rate: doctorProfile.hourly_rate || 0,
                    license_number: doctorProfile.license_number || '',
                    availability_hours: doctorProfile.availability_hours || ''
                }
            });

            if (!created) {
                await profile.update({
                    specialization: doctorProfile.specialization,
                    bio: doctorProfile.bio,
                    hourly_rate: doctorProfile.hourly_rate,
                    license_number: doctorProfile.license_number,
                    availability_hours: doctorProfile.availability_hours
                });
            }
        }

        // Fetch updated user with profile
        const updatedUser = await User.findByPk(id, {
            include: [{
                model: models.DoctorProfile,
                as: 'doctor_profile',
                required: false
            }]
        });

        res.json(updatedUser);
    } catch (error) {
        res.status(400).send({
            message: "Failed to update user",
            error: error.message
        })
    }
}

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await user.destroy();
        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete user",
            error: error.message
        });
    }
}
/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID to delete
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User deleted successfully
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


const generateToken = ({ user_id, role, expire_in, type }) => {
    return jwt.sign({
        user_id,
        role,
    }, type == 'access' ? process.env.JWT_SECRET : process.env.JWT_SECRET_REFRESH, { expiresIn: expire_in });
}

/**
 * @swagger
 * components:
 *   schemas:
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
 *         role:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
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