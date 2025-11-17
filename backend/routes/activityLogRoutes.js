const express = require('express');
const router = express.Router();

const {
  getAllActivityLogs,
  getActivityLogById,
  createActivityLog,
  updateActivityLog,
  deleteActivityLog,
  getActivityLogsForUser
} = require('../controllers/activityLogController');
// const { requireAuth, requireRoles, requireSelfOrRoles } = require('../middleware/authorization');
/**
 * @openapi
 * /api/activity-logs:
 *   get:
 *     tags: [ActivityLogs]
 *     summary: List activity logs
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
router.get('/', getAllActivityLogs);

/**
 * @openapi
 * /api/activity-logs/user/{userId}:
 *   get:
 *     tags: [ActivityLogs]
 *     summary: List activity logs for user
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '404':
 *         description: Not Found
 *       '500':
 *         description: Server Error
 */
router.get('/user/:userId', getActivityLogsForUser);

/**
 * @openapi
 * /api/activity-logs/{id}:
 *   get:
 *     tags: [ActivityLogs]
 *     summary: Get activity log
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
router.get('/:id', getActivityLogById);

/**
 * @openapi
 * /api/activity-logs:
 *   post:
 *     tags: [ActivityLogs]
 *     summary: Create activity log
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - action
 *             properties:
 *               user_id:
 *                 type: string
 *               action:
 *                 type: string
 *               ip_address:
 *                 type: string
 *               metadata:
 *                 type: object
 *           example:
 *             action: Approved document
 *             user_id: "11"
 *             ip_address: 192.168.1.10
 *             metadata:
 *               document_id: "1"
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/',  createActivityLog); 
/**
 * @openapi
 * /api/activity-logs/{id}:
 *   put:
 *     tags: [ActivityLogs]
 *     summary: Update activity log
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
 *               action:
 *                 type: string
 *               ip_address:
 *                 type: string
 *               metadata:
 *                 type: object
 *           example:
 *             action: Updated request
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
console.log('updateActivityLog----------------------------------');
router.put('/:id', updateActivityLog);

/**
 * @openapi
 * /api/activity-logs/{id}:
 *   delete:
 *     tags: [ActivityLogs]
 *     summary: Delete activity log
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
console.log('deleteActivityLog----------------------------------');
router.delete('/:id', deleteActivityLog);

module.exports = router;
