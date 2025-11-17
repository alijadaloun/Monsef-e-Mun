const express = require('express');
const router = express.Router();

const {
  getAllUserRoles,
  getUserRoleById,
  createUserRole,
  updateUserRole,
  deleteUserRole,
  getRolesForUser
} = require('../controllers/userRoleController');
// const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/user-roles:
 *   get:
 *     tags: [UserRoles]
 *     summary: List user roles
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: role_id
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', getAllUserRoles);

/**
 * @openapi
 * /api/user-roles/user/{userId}:
 *   get:
 *     tags: [UserRoles]
 *     summary: List roles for user
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/user/:userId', getRolesForUser);

/**
 * @openapi
 * /api/user-roles/{id}:
 *   get:
 *     tags: [UserRoles]
 *     summary: Get user role assignment
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/:id', getUserRoleById);

/**
 * @openapi
 * /api/user-roles:
 *   post:
 *     tags: [UserRoles]
 *     summary: Create user role assignment
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - role_id
 *             properties:
 *               user_id:
 *                 type: string
 *               role_id:
 *                 type: integer
 *           example:
 *             user_id: "1"
 *             role_id: 2
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createUserRole);

/**
 * @openapi
 * /api/user-roles/{id}:
 *   put:
 *     tags: [UserRoles]
 *     summary: Update user role assignment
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
 *               user_id:
 *                 type: string
 *               role_id:
 *                 type: integer
 *           example:
 *             role_id: 3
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
router.put('/:id', updateUserRole);

/**
 * @openapi
 * /api/user-roles/{id}:
 *   delete:
 *     tags: [UserRoles]
 *     summary: Delete user role assignment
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
router.delete('/:id', deleteUserRole);

module.exports = router;

