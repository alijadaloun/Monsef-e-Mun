const express = require('express');
const router = express.Router();

const {
  getAllVerificationCodes,
  getVerificationCodeById,
  createVerificationCode,
  updateVerificationCode,
  deleteVerificationCode,
  verifyCode
} = require('../controllers/verificationCodeController');
const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/verification-codes:
 *   get:
 *     tags: [VerificationCodes]
 *     summary: List verification codes
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', requireRoles('admin'), getAllVerificationCodes);

/**
 * @openapi
 * /api/verification-codes/{id}:
 *   get:
 *     tags: [VerificationCodes]
 *     summary: Get verification code
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Success
 *       '404':
 *         description: Not Found
 *       '500':
 *         description: Server Error
 */
router.get('/:id', requireRoles('admin'), getVerificationCodeById);

/**
 * @openapi
 * /api/verification-codes:
 *   post:
 *     tags: [VerificationCodes]
 *     summary: Create verification code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - code
 *               - type
 *               - expires_at
 *             properties:
 *               user_id:
 *                 type: string
 *               code:
 *                 type: string
 *               type:
 *                 type: string
 *               expires_at:
 *                 type: string
 *           example:
 *             user_id: "3"
 *             code: "123456"
 *             type: email_verification
 *             expires_at: 2025-12-31T00:00:00Z
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', requireRoles('admin'), createVerificationCode);

/**
 * @openapi
 * /api/verification-codes/{id}:
 *   put:
 *     tags: [VerificationCodes]
 *     summary: Update verification code
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *               type:
 *                 type: string
 *               expires_at:
 *                 type: string
 *           example:
 *             expires_at: 2026-01-01T00:00:00Z
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '404':
 *         description: Not Found
 *       '500':
 *         description: Server Error
 */
router.put('/:id', requireRoles('admin'), updateVerificationCode);

/**
 * @openapi
 * /api/verification-codes/{id}:
 *   delete:
 *     tags: [VerificationCodes]
 *     summary: Delete verification code
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Success
 *       '404':
 *         description: Not Found
 *       '500':
 *         description: Server Error
 */
router.delete('/:id', requireRoles('admin'), deleteVerificationCode);

/**
 * @openapi
 * /api/verification-codes/verify:
 *   post:
 *     tags: [VerificationCodes]
 *     summary: Verify code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - code
 *               - type
 *             properties:
 *               user_id:
 *                 type: string
 *               code:
 *                 type: string
 *               type:
 *                 type: string
 *               consume:
 *                 type: boolean
 *           example:
 *             user_id: "3"
 *             code: "123456"
 *             type: email_verification
 *             consume: true
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '404':
 *         description: Not Found
 *       '500':
 *         description: Server Error
 */
router.post('/verify', verifyCode);

module.exports = router;

