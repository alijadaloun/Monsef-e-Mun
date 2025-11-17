const express = require('express');
const router = express.Router();

const {
  getAllDocTypes,
  getDocTypeById,
  createDocType,
  updateDocType,
  deleteDocType,
  toggleDocTypeApproval
} = require('../controllers/docTypeController');
const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/doctypes:
 *   get:
 *     tags: [DocumentTypes]
 *     summary: List document types
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', getAllDocTypes);

/**
 * @openapi
 * /api/doctypes/{id}:
 *   get:
 *     tags: [DocumentTypes]
 *     summary: Get document type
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
router.get('/:id', getDocTypeById);

/**
 * @openapi
 * /api/doctypes:
 *   post:
 *     tags: [DocumentTypes]
 *     summary: Create document type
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
 *               requires_approval:
 *                 type: boolean
 *           example:
 *             name: Residency Proof
 *             description: Proof of residence
 *             requires_approval: true
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createDocType);

/**
 * @openapi
 * /api/doctypes/{id}:
 *   put:
 *     tags: [DocumentTypes]
 *     summary: Update document type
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
 *               requires_approval:
 *                 type: boolean
 *           example:
 *             name: Updated Name
 *             requires_approval: false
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
router.put('/:id', updateDocType);

/**
 * @openapi
 * /api/doctypes/{id}/toggle-approval:
 *   patch:
 *     tags: [DocumentTypes]
 *     summary: Toggle document type approval requirement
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
router.patch('/:id/toggle-approval', toggleDocTypeApproval);

/**
 * @openapi
 * /api/doctypes/{id}:
 *   delete:
 *     tags: [DocumentTypes]
 *     summary: Delete document type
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
router.delete('/:id', deleteDocType);

module.exports = router;