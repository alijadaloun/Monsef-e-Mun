const express = require('express');
const router = express.Router();

const {
  getAllSessions,
  getSessionById,
  createSession,
  updateSession,
  deleteSession,
  revokeSessionByToken
} = require('../controllers/sessionController');
const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/sessions:
 *   get:
 *     tags: [Sessions]
 *     summary: List sessions
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', requireRoles('admin'), getAllSessions);

/**
 * @openapi
 * /api/sessions/{id}:
 *   get:
 *     tags: [Sessions]
 *     summary: Get session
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
router.get('/:id', requireRoles('admin'), getSessionById);

/**
 * @openapi
 * /api/sessions:
 *   post:
 *     tags: [Sessions]
 *     summary: Create session
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - refresh_token
 *               - expires_at
 *             properties:
 *               user_id:
 *                 type: string
 *               refresh_token:
 *                 type: string
 *               expires_at:
 *                 type: string
 *           example:
 *             user_id: "1"
 *             refresh_token: token-value
 *             expires_at: 2026-01-01T00:00:00Z
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createSession);

/**
 * @openapi
 * /api/sessions/{id}:
 *   put:
 *     tags: [Sessions]
 *     summary: Update session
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
 *               refresh_token:
 *                 type: string
 *               expires_at:
 *                 type: string
 *           example:
 *             refresh_token: new-token
 *             expires_at: 2026-06-01T00:00:00Z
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
router.put('/:id', requireRoles('admin'), updateSession);

/**
 * @openapi
 * /api/sessions/{id}:
 *   delete:
 *     tags: [Sessions]
 *     summary: Delete session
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
router.delete('/:id', requireRoles('admin'), deleteSession);

/**
 * @openapi
 * /api/sessions/revoke-token:
 *   post:
 *     tags: [Sessions]
 *     summary: Revoke session by token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refresh_token
 *             properties:
 *               refresh_token:
 *                 type: string
 *           example:
 *             refresh_token: token-to-revoke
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
router.post('/revoke-token', requireRoles('admin'), revokeSessionByToken);

module.exports = router;

