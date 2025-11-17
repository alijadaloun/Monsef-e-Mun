const ServiceRequestDocumentModel = require('../models/serviceRequestDocument.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatLink = (row) => ({
  id: row.id,
  service_request_id: row.service_request_id,
  document_id: row.document_id,
  created_at: row.created_at
});

const getAllRequestDocuments = async (req, res) => {
  try {
    const { service_request_id, document_id } = req.query;
    const links = await ServiceRequestDocumentModel.findAll({ service_request_id, document_id });
    return sendSuccess(res, 200, 'Service request documents retrieved successfully', {
      items: links.map(formatLink),
      count: links.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service request documents');
  }
};

const getRequestDocumentById = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await ServiceRequestDocumentModel.findById(id);

    if (!link) {
      return sendError(res, 404, 'Service request document link not found', null);
    }

    return sendSuccess(res, 200, 'Service request document link retrieved successfully', formatLink(link));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service request document link');
  }
};

const createRequestDocument = async (req, res) => {
  try {
    const { service_request_id, document_id } = req.body;

    if (!service_request_id || !document_id) {
      return sendError(res, 400, 'service_request_id and document_id are required');
    }

    await ensureRecordExists('service_requests', service_request_id, 'Service request');
    await ensureRecordExists('documents', document_id, 'Document');

    const existing = await ServiceRequestDocumentModel.findByServiceRequestAndDocument(service_request_id, document_id);
    if (existing) {
      return sendError(res, 409, 'Document already linked to this service request');
    }

    const link = await ServiceRequestDocumentModel.create(service_request_id, document_id);
    return sendSuccess(res, 201, 'Service request document link created successfully', formatLink(link));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating service request document link');
  }
};

const updateRequestDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_request_id, document_id } = req.body;

    if (!service_request_id && !document_id) {
      return sendError(res, 400, 'At least one of service_request_id or document_id is required to update link');
    }

    const existing = await ensureRecordExists('service_request_documents', id, 'Service request document link');

    const nextServiceRequestId = service_request_id || existing.service_request_id;
    const nextDocumentId = document_id || existing.document_id;

    await ensureRecordExists('service_requests', nextServiceRequestId, 'Service request');
    await ensureRecordExists('documents', nextDocumentId, 'Document');

    const isDuplicate = await ServiceRequestDocumentModel.checkDuplicate(nextServiceRequestId, nextDocumentId, id);
    if (isDuplicate) {
      return sendError(res, 409, 'Another link with the same service request and document already exists');
    }

    const link = await ServiceRequestDocumentModel.update(id, { service_request_id, document_id });
    return sendSuccess(res, 200, 'Service request document link updated successfully', formatLink(link));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating service request document link');
  }
};

const deleteRequestDocument = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('service_request_documents', id, 'Service request document link');
    await ServiceRequestDocumentModel.deleteById(id);
    return sendSuccess(res, 200, 'Service request document link deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting service request document link');
  }
};

const getRequestDocumentsByServiceRequest = async (req, res) => {
  try {
    const { serviceRequestId } = req.params;
    await ensureRecordExists('service_requests', serviceRequestId, 'Service request');
    const links = await ServiceRequestDocumentModel.findByServiceRequestId(serviceRequestId);
    return sendSuccess(res, 200, 'Service request documents retrieved successfully', {
      items: links.map(formatLink),
      count: links.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service request documents');
  }
};

module.exports = {
  getAllRequestDocuments,
  getRequestDocumentById,
  createRequestDocument,
  updateRequestDocument,
  deleteRequestDocument,
  getRequestDocumentsByServiceRequest
};
