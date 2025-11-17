const express = require('express');
const router = express.Router();

const {
  getAllAttachments,
  getAttachmentById,
  createAttachment,
  updateAttachment,
  deleteAttachment,
  getAttachmentsByDocument
} = require('../controllers/documentAttachmentController');
const { requireAuth } = require('../middleware/authorization');
const { requireAdmin } = require('../middleware/auth');

/**
 * @openapi
 * /api/document-attachments:
 *   get:
 *     tags: [DocumentAttachments]
 *     summary: List document attachments
 *     parameters:
 *       - in: query
 *         name: document_id
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', requireAuth, requireAdmin, getAllAttachments);

/**
 * @openapi
 * /api/document-attachments/document/{documentId}:
 *   get:
 *     tags: [DocumentAttachments]
 *     summary: List attachments for document
 *     parameters:
 *       - in: path
 *         name: documentId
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
router.get('/document/:documentId', requireAuth, getAttachmentsByDocument);

/**
 * @openapi
 * /api/document-attachments/{id}:
 *   get:
 *     tags: [DocumentAttachments]
 *     summary: Get document attachment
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
router.get('/:id', requireAuth, getAttachmentById);

/**
 * @openapi
 * /api/document-attachments:
 *   post:
 *     tags: [DocumentAttachments]
 *     summary: Create document attachment
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - document_id
 *               - file_url
 *             properties:
 *               document_id:
 *                 type: string
 *               file_url:
 *                 type: string
 *           example:
 *             document_id: "1"
 *             file_url: /uploads/file.pdf
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', requireAuth, createAttachment);

/**
 * @openapi
 * /api/document-attachments/{id}:
 *   put:
 *     tags: [DocumentAttachments]
 *     summary: Update document attachment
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
 *               - file_url
 *             properties:
 *               file_url:
 *                 type: string
 *           example:
 *             file_url: /uploads/new-file.pdf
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
router.put('/:id', requireAuth, requireAdmin, updateAttachment);

/**
 * @openapi
 * /api/document-attachments/{id}:
 *   delete:
 *     tags: [DocumentAttachments]
 *     summary: Delete document attachment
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
router.delete('/:id', requireAuth, requireAdmin, deleteAttachment);

module.exports = router;

