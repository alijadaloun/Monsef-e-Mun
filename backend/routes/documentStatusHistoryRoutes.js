const express = require('express');
const router = express.Router();

const {
  getAllHistoryEntries,
  getHistoryEntryById,
  createHistoryEntry,
  updateHistoryEntry,
  deleteHistoryEntry
} = require('../controllers/documentStatusHistoryController');
// const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/document-status-history:
 *   get:
 *     tags: [DocumentStatusHistory]
 *     summary: List document status history
 *     parameters:
 *       - in: query
 *         name: document_id
 *         schema:
 *           type: string
 */
router.get('/', getAllHistoryEntries);

/**
 * @openapi
 * /api/document-status-history/{id}:
 *   get:
 *     tags: [DocumentStatusHistory]
 *     summary: Get document status history entry
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.get('/:id', getHistoryEntryById);

/**
 * @openapi
 * /api/document-status-history:
 *   post:
 *     tags: [DocumentStatusHistory]
 *     summary: Create document status history entry
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - document_id
 *               - new_status
 *               - changed_by
 *             properties:
 *               document_id:
 *                 type: string
 *               old_status:
 *                 type: string
 *               new_status:
 *                 type: string
 *               changed_by:
 *                 type: string
 *               reason:
 *                 type: string
 *           example:
 *             document_id: "1"
 *             new_status: approved
 *             changed_by: "11"
 *             reason: Approved
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createHistoryEntry);

/**
 * @openapi
 * /api/document-status-history/{id}:
 *   put:
 *     tags: [DocumentStatusHistory]
 *     summary: Update document status history entry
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
 *               old_status:
 *                 type: string
 *               new_status:
 *                 type: string
 *               reason:
 *                 type: string
 *           example:
 *             new_status: reviewing
 *             reason: Additional review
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
router.put('/:id', updateHistoryEntry);

/**
 * @openapi
 * /api/document-status-history/{id}:
 *   delete:
 *     tags: [DocumentStatusHistory]
 *     summary: Delete document status history entry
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
router.delete('/:id', deleteHistoryEntry);

module.exports = router;

