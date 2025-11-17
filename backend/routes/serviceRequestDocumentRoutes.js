const express = require('express');
const router = express.Router();

const {
  getAllRequestDocuments,
  getRequestDocumentById,
  createRequestDocument,
  updateRequestDocument,
  deleteRequestDocument,
  getRequestDocumentsByServiceRequest
} = require('../controllers/serviceRequestDocumentController');
// const { requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/service-request-documents:
 *   get:
 *     tags: [ServiceRequestDocuments]
 *     summary: List service request document links
 *     parameters:
 *       - in: query
 *         name: service_request_id
 *         schema:
 *           type: string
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
router.get('/', getAllRequestDocuments);

/**
 * @openapi
 * /api/service-request-documents/service-request/{serviceRequestId}:
 *   get:
 *     tags: [ServiceRequestDocuments]
 *     summary: List documents linked to service request
 *     parameters:
 *       - in: path
 *         name: serviceRequestId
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
router.get('/service-request/:serviceRequestId', getRequestDocumentsByServiceRequest);

/**
 * @openapi
 * /api/service-request-documents/{id}:
 *   get:
 *     tags: [ServiceRequestDocuments]
 *     summary: Get service request document link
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
router.get('/:id', getRequestDocumentById);

/**
 * @openapi
 * /api/service-request-documents:
 *   post:
 *     tags: [ServiceRequestDocuments]
 *     summary: Create service request document link
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - service_request_id
 *               - document_id
 *             properties:
 *               service_request_id:
 *                 type: string
 *               document_id:
 *                 type: string
 *           example:
 *             service_request_id: "1"
 *             document_id: "2"
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createRequestDocument);

/**
 * @openapi
 * /api/service-request-documents/{id}:
 *   put:
 *     tags: [ServiceRequestDocuments]
 *     summary: Update service request document link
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
 *               service_request_id:
 *                 type: string
 *               document_id:
 *                 type: string
 *           example:
 *             document_id: "3"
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
router.put('/:id', updateRequestDocument);

/**
 * @openapi
 * /api/service-request-documents/{id}:
 *   delete:
 *     tags: [ServiceRequestDocuments]
 *     summary: Delete service request document link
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
router.delete('/:id', deleteRequestDocument);

module.exports = router;

