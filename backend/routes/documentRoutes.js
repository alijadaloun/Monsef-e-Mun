const express = require('express');
const router = express.Router();

const {
  getAllDocuments,
  getDocumentById,
  getDocumentsByUserId,
  createDocument,
  updateDocument,
  changeDocumentStatus,
  deleteDocument,
  getDocumentHistory
} = require('../controllers/documentController');
// const { requireAuth, requireRoles, requireSelfOrRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/documents:
 *   get:
 *     tags: [Documents]
 *     summary: List documents
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: document_type_id
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', getAllDocuments);

/**
 * @openapi
 * /api/documents/user/{userId}:
 *   get:
 *     tags: [Documents]
 *     summary: List user documents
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
router.get('/user/:userId', getDocumentsByUserId);

/**
 * @openapi
 * /api/documents/{id}/history:
 *   get:
 *     tags: [Documents]
 *     summary: Get document history
 *     parameters:
 *       - in: path
 *         name: id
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
router.get('/:id/history', getDocumentHistory);

/**
 * @openapi
 * /api/documents/{id}:
 *   get:
 *     tags: [Documents]
 *     summary: Get document
 *     parameters:
 *       - in: path
 *         name: id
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
router.get('/:id', getDocumentById);

/**
 * @openapi
 * /api/documents:
 *   post:
 *     tags: [Documents]
 *     summary: Create document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - document_type_id
 *             properties:
 *               user_id:
 *                 type: string
 *               document_type_id:
 *                 type: integer
 *               status:
 *                 type: string
 *           example:
 *             user_id: "1"
 *             document_type_id: 2
 *             status: pending
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createDocument);

/**
 * @openapi
 * /api/documents/{id}:
 *   put:
 *     tags: [Documents]
 *     summary: Update document
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: string
 *               document_type_id:
 *                 type: integer
 *           example:
 *             user_id: "1"
 *             document_type_id: 3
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
router.put('/:id', updateDocument);

/**
 * @openapi
 * /api/documents/{id}/status:
 *   patch:
 *     tags: [Documents]
 *     summary: Change document status
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *               - changed_by
 *             properties:
 *               status:
 *                 type: string
 *               changed_by:
 *                 type: string
 *               reason:
 *                 type: string
 *           example:
 *             status: approved
 *             changed_by: "11"
 *             reason: Verified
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
router.patch('/:id/status', changeDocumentStatus);

/**
 * @openapi
 * /api/documents/{id}:
 *   delete:
 *     tags: [Documents]
 *     summary: Delete document
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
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
router.delete('/:id', deleteDocument);

module.exports = router;