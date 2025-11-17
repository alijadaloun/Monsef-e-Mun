const express = require('express');
const router = express.Router();
const { login, register, verifyTokenController } = require('../controllers/authController');
const { validateLoginBody, validateRegisterBody } = require('../middleware/validation/authValidation');
const { verifyToken } = require('../middleware/auth');

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Login user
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
 *               password:
 *                 type: string
 *                 minLength: 8
 *           example:
 *             email: user@example.com
 *             password: password123
 *     responses:
 *       '200':
 *         description: Login successful
 *       '401':
 *         description: Invalid credentials
 *       '400':
 *         description: Bad request
 */
router.post('/login', validateLoginBody, login);

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Authentication]
 *     summary: Register new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - password
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 8
 *           example:
 *             first_name: Ali
 *             last_name: Jad
 *             email: ali@example.com
 *             phone: "03651234"
 *             password: password123
 *     responses:
 *       '201':
 *         description: User registered successfully
 *       '409':
 *         description: Email or phone already exists
 *       '400':
 *         description: Bad request
 */
router.post('/register', validateRegisterBody, register);

/**
 * @openapi
 * /api/auth/verify:
 *   get:
 *     tags: [Authentication]
 *     summary: Verify token
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Token is valid
 *       '401':
 *         description: Authentication required
 */
router.get('/verify', verifyToken, verifyTokenController);

module.exports = router;

