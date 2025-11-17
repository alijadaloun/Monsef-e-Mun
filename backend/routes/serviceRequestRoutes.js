const express = require('express');
const router = express.Router();

const {
  getAllServiceRequests,
  getServiceRequestById,
  createServiceRequest,
  updateServiceRequest,
  changeServiceRequestStatus,
  deleteServiceRequest,
  addDocumentToRequest,
  removeDocumentFromRequest,
  getRequestDocuments
} = require('../controllers/serviceRequestController');
// const { requireAuth, requireRoles } = require('../middleware/authorization');

/**
 * @openapi
 * /api/service-requests:
 *   get:
 *     tags: [ServiceRequests]
 *     summary: List service requests
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: service_type_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Success
 *       '500':
 *         description: Server Error
 */
router.get('/', getAllServiceRequests);

/**
 * @openapi
 * /api/service-requests:
 *   post:
 *     tags: [ServiceRequests]
 *     summary: Create service request
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - service_type_id
 *             properties:
 *               user_id:
 *                 type: string
 *               service_type_id:
 *                 type: integer
 *               status:
 *                 type: string
 *               notes:
 *                 type: string
 *               document_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             user_id: "1"
 *             service_type_id: 2
 *             notes: Need quickly
 *             document_ids: ["1","2"]
 *     responses:
 *       '200':
 *         description: Success
 *       '400':
 *         description: Bad Request
 *       '500':
 *         description: Server Error
 */
router.post('/', createServiceRequest);

/**
 * @openapi
 * /api/service-requests/{id}/documents:
 *   get:
 *     tags: [ServiceRequests]
 *     summary: List documents for service request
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
router.get('/:id/documents', getRequestDocuments);

/**
 * @openapi
 * /api/service-requests/{id}/documents:
 *   post:
 *     tags: [ServiceRequests]
 *     summary: Link document to service request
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
 *               - document_id
 *             properties:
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
router.post('/:id/documents', addDocumentToRequest);

/**
 * @openapi
 * /api/service-requests/{id}/documents/{linkId}:
 *   delete:
 *     tags: [ServiceRequests]
 *     summary: Unlink document from service request
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: linkId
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
router.delete('/:id/documents/:linkId', removeDocumentFromRequest);

/**
 * @openapi
 * /api/service-requests/{id}/status:
 *   patch:
 *     tags: [ServiceRequests]
 *     summary: Change service request status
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
 *             properties:
 *               status:
 *                 type: string
 *               notes:
 *                 type: string
 *           example:
 *             status: approved
 *             notes: Completed review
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
router.patch('/:id/status', changeServiceRequestStatus);

/**
 * @openapi
 * /api/service-requests/{id}:
 *   get:
 *     tags: [ServiceRequests]
 *     summary: Get service request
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
router.get('/:id', getServiceRequestById);

/**
 * @openapi
 * /api/service-requests/{id}:
 *   put:
 *     tags: [ServiceRequests]
 *     summary: Update service request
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
 *               service_type_id:
 *                 type: integer
 *               status:
 *                 type: string
 *               notes:
 *                 type: string
 *           example:
 *             status: reviewing
 *             notes: Needs follow-up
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
router.put('/:id', updateServiceRequest);

/**
 * @openapi
 * /api/service-requests/{id}:
 *   delete:
 *     tags: [ServiceRequests]
 *     summary: Delete service request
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
router.delete('/:id', deleteServiceRequest);

module.exports = router;

