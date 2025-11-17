const { v4: uuidv4 } = require('uuid');
const ServiceRequestModel = require('../models/serviceRequest.model');
const ServiceRequestDocumentModel = require('../models/serviceRequestDocument.model');
const DocumentModel = require('../models/document.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const VALID_SERVICE_REQUEST_STATUSES = ['submitted', 'reviewing', 'approved', 'rejected'];

const getAllServiceRequests = async (req, res) => {
  try {
    const { user_id, service_type_id, status } = req.query;
    const requests = await ServiceRequestModel.findAll({ user_id, service_type_id, status });
    return sendSuccess(res, 200, 'Service requests retrieved successfully', {
      items: requests,
      count: requests.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service requests');
  }
};

const getServiceRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ServiceRequestModel.findById(id);

    if (!request) {
      return sendError(res, 404, 'Service request not found', null);
    }

    const documents = await ServiceRequestDocumentModel.findByServiceRequestIdWithDetails(id);
    return sendSuccess(res, 200, 'Service request retrieved successfully', {
      ...request,
      documents
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service request');
  }
};

const createServiceRequest = async (req, res) => {
  try {
    const {
      user_id,
      service_type_id,
      status = 'submitted',
      notes,
      document_ids = []
    } = req.body;

    if (!user_id || !service_type_id) {
      return sendError(res, 400, 'user_id and service_type_id are required');
    }

    if (!VALID_SERVICE_REQUEST_STATUSES.includes(status)) {
      return sendError(res, 400, `status must be one of: ${VALID_SERVICE_REQUEST_STATUSES.join(', ')}`);
    }

    await ensureRecordExists('users', user_id, 'User');
    await ensureRecordExists('service_types', service_type_id, 'Service type');

    const requestId = uuidv4();
    await ServiceRequestModel.create({ id: requestId, user_id, service_type_id, status, notes });

    if (Array.isArray(document_ids) && document_ids.length > 0) {
      for (const documentId of document_ids) {
        await ensureRecordExists('documents', documentId, 'Document');
      }
      await ServiceRequestDocumentModel.createMany(requestId, document_ids);
    }

    const request = await ServiceRequestModel.findById(requestId);
    return sendSuccess(res, 201, 'Service request created successfully', request);
  } catch (error) {
    return handleControllerError(res, error, 'Error creating service request');
  }
};

const updateServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_type_id, status, notes } = req.body;

    const existing = await ensureRecordExists('service_requests', id, 'Service request');

    if (
      service_type_id === undefined &&
      status === undefined &&
      notes === undefined
    ) {
      return sendError(res, 400, 'No fields provided to update');
    }

    if (service_type_id !== undefined) {
      await ensureRecordExists('service_types', service_type_id, 'Service type');
    }

    if (status !== undefined) {
      if (!VALID_SERVICE_REQUEST_STATUSES.includes(status)) {
        return sendError(res, 400, `status must be one of: ${VALID_SERVICE_REQUEST_STATUSES.join(', ')}`);
      }
    }

    const updateData = {};
    if (service_type_id !== undefined) updateData.service_type_id = service_type_id;
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    if (Object.keys(updateData).length > 0) {
      await ServiceRequestModel.update(id, updateData);
    }

    const updated = await ServiceRequestModel.findById(id);
    return sendSuccess(res, 200, 'Service request updated successfully', updated || existing);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating service request');
  }
};

const changeServiceRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      return sendError(res, 400, 'status is required');
    }

    if (!VALID_SERVICE_REQUEST_STATUSES.includes(status)) {
      return sendError(res, 400, `status must be one of: ${VALID_SERVICE_REQUEST_STATUSES.join(', ')}`);
    }

    const request = await ensureRecordExists('service_requests', id, 'Service request');

    if (request.status === status) {
      return sendError(res, 400, 'Service request is already in the requested status');
    }

    const updated = await ServiceRequestModel.updateStatus(id, status, notes);
    return sendSuccess(res, 200, 'Service request status updated successfully', updated);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating service request status');
  }
};

const deleteServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('service_requests', id, 'Service request');

    await ServiceRequestDocumentModel.deleteByServiceRequestId(id);
    await ServiceRequestModel.deleteById(id);

    return sendSuccess(res, 200, 'Service request deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting service request');
  }
};

const addDocumentToRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { document_id } = req.body;

    if (!document_id) {
      return sendError(res, 400, 'document_id is required');
    }

    const request = await ensureRecordExists('service_requests', id, 'Service request');
    await ensureRecordExists('documents', document_id, 'Document');

    const existing = await ServiceRequestDocumentModel.findByServiceRequestAndDocument(id, document_id);
    if (existing) {
      return sendError(res, 409, 'Document already linked to this service request');
    }

    if (request.user_id) {
      const document = await DocumentModel.findById(document_id);
      if (document && document.user_id !== request.user_id) {
        return sendError(res, 400, 'Document belongs to a different user');
      }
    }

    const link = await ServiceRequestDocumentModel.create(id, document_id);
    return sendSuccess(res, 201, 'Document linked to service request successfully', link);
  } catch (error) {
    return handleControllerError(res, error, 'Error linking document to service request');
  }
};

const removeDocumentFromRequest = async (req, res) => {
  try {
    const { id, linkId } = req.params;
    await ensureRecordExists('service_requests', id, 'Service request');
    await ensureRecordExists('service_request_documents', linkId, 'Service request document link');
    await ServiceRequestDocumentModel.deleteById(linkId);
    return sendSuccess(res, 200, 'Document unlinked from service request successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error unlinking document from service request');
  }
};

const getRequestDocuments = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('service_requests', id, 'Service request');
    const documents = await ServiceRequestDocumentModel.findByServiceRequestIdWithDetails(id);
    return sendSuccess(res, 200, 'Service request documents retrieved successfully', {
      items: documents,
      count: documents.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service request documents');
  }
};

module.exports = {
  getAllServiceRequests,
  getServiceRequestById,
  createServiceRequest,
  updateServiceRequest,
  changeServiceRequestStatus,
  deleteServiceRequest,
  addDocumentToRequest,
  removeDocumentFromRequest,
  getRequestDocuments
};
