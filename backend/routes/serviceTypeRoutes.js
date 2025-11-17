const express = require('express');
const router = express.Router();

const {
  getAllServiceTypes,
  getServiceTypeById,
  createServiceType,
  updateServiceType,
  deleteServiceType,
  toggleServiceTypeRequirement
} = require('../controllers/serviceTypeController');
const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/service-types:
 *   get:
 *     tags: [ServiceTypes]
 *     summary: List service types
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', requireRoles('admin'), getAllServiceTypes);

/**
 * @openapi
 * /api/service-types/{id}:
 *   get:
 *     tags: [ServiceTypes]
 *     summary: Get service type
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
router.get('/:id', requireRoles('admin'), getServiceTypeById);

/**
 * @openapi
 * /api/service-types:
 *   post:
 *     tags: [ServiceTypes]
 *     summary: Create service type
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               requires_documents:
 *                 type: boolean
 *           example:
 *             name: Proof of Residence
 *             description: Provide residence certificate
 *             requires_documents: true
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', requireRoles('admin'), createServiceType);

/**
 * @openapi
 * /api/service-types/{id}:
 *   put:
 *     tags: [ServiceTypes]
 *     summary: Update service type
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
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               requires_documents:
 *                 type: boolean
 *           example:
 *             description: Updated description
 *             requires_documents: false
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
router.put('/:id', requireRoles('admin'), updateServiceType);

/**
 * @openapi
 * /api/service-types/{id}/toggle-requirement:
 *   patch:
 *     tags: [ServiceTypes]
 *     summary: Toggle service type document requirement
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
router.patch('/:id/toggle-requirement', requireRoles('admin'), toggleServiceTypeRequirement);

/**
 * @openapi
 * /api/service-types/{id}:
 *   delete:
 *     tags: [ServiceTypes]
 *     summary: Delete service type
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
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
router.delete('/:id', requireRoles('admin'), deleteServiceType);

module.exports = router;

