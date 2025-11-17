const { v4: uuidv4 } = require('uuid');
const DocumentModel = require('../models/document.model');
const DocumentStatusHistoryModel = require('../models/documentStatusHistory.model');
const DocumentAttachmentModel = require('../models/documentAttachment.model');
const ServiceRequestDocumentModel = require('../models/serviceRequestDocument.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const VALID_DOCUMENT_STATUSES = ['pending', 'reviewing', 'approved', 'rejected'];

const getAllDocuments = async (req, res) => {
  try {
    const { status, user_id, document_type_id } = req.query;
    const documents = await DocumentModel.findAll({ status, user_id, document_type_id });
    return sendSuccess(res, 200, 'Documents retrieved successfully', {
      items: documents,
      count: documents.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching documents');
  }
};

const getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;
    const document = await DocumentModel.findById(id);

    if (!document) {
      return sendError(res, 404, 'Document not found', null);
    }

    return sendSuccess(res, 200, 'Document retrieved successfully', document);
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document');
  }
};

const getDocumentsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    await ensureRecordExists('users', userId, 'User');
    const documents = await DocumentModel.findByUserId(userId);
    return sendSuccess(res, 200, 'User documents retrieved successfully', {
      items: documents,
      count: documents.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching user documents');
  }
};

const createDocument = async (req, res) => {
  try {
    const { user_id, document_type_id, status = 'pending' } = req.body;

    if (!user_id || !document_type_id) {
      return sendError(res, 400, 'user_id and document_type_id are required');
    }

    if (!VALID_DOCUMENT_STATUSES.includes(status)) {
      return sendError(res, 400, `Invalid status. Must be one of: ${VALID_DOCUMENT_STATUSES.join(', ')}`);
    }

    await ensureRecordExists('users', user_id, 'User');
    await ensureRecordExists('document_types', document_type_id, 'Document type');

    const documentId = uuidv4();
    const document = await DocumentModel.create({ id: documentId, user_id, document_type_id, status });
    return sendSuccess(res, 201, 'Document created successfully', document);
  } catch (error) {
    return handleControllerError(res, error, 'Error creating document');
  }
};

const updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, document_type_id } = req.body;

    const existingDocument = await ensureRecordExists('documents', id, 'Document');

    if (!user_id && !document_type_id) {
      return sendError(res, 400, 'No fields provided to update');
    }

    if (user_id) {
      await ensureRecordExists('users', user_id, 'User');
    }

    if (document_type_id) {
      await ensureRecordExists('document_types', document_type_id, 'Document type');
    }

    const updateData = {};
    if (user_id) updateData.user_id = user_id;
    if (document_type_id) updateData.document_type_id = document_type_id;

    if (Object.keys(updateData).length > 0) {
      await DocumentModel.update(id, updateData);
    }

    const updatedDocument = await DocumentModel.findById(id);
    return sendSuccess(res, 200, 'Document updated successfully', updatedDocument || existingDocument);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating document');
  }
};

const changeDocumentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, changed_by, reason } = req.body;

    if (!status || !changed_by) {
      return sendError(res, 400, 'status and changed_by are required');
    }

    if (!VALID_DOCUMENT_STATUSES.includes(status)) {
      return sendError(res, 400, `Invalid status. Must be one of: ${VALID_DOCUMENT_STATUSES.join(', ')}`);
    }

    const document = await ensureRecordExists('documents', id, 'Document');
    if (document.status === status) {
      return sendError(res, 400, 'Document is already in the requested status');
    }

    await ensureRecordExists('users', changed_by, 'Changed by user');

    await DocumentModel.update(id, { status });

    await DocumentStatusHistoryModel.create({
      document_id: id,
      old_status: document.status,
      new_status: status,
      changed_by,
      reason
    });

    const updatedDocument = await DocumentModel.findById(id);
    return sendSuccess(res, 200, 'Document status updated successfully', updatedDocument);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating document status');
  }
};

const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('documents', id, 'Document');

    const hasAttachments = await DocumentModel.hasAttachments(id);
    if (hasAttachments) {
      return sendError(res, 400, 'Cannot delete document with existing attachments. Remove attachments first.');
    }

    const hasLinkedRequests = await DocumentModel.hasLinkedRequests(id);
    if (hasLinkedRequests) {
      return sendError(res, 400, 'Cannot delete document linked to service requests. Unlink requests first.');
    }

    await DocumentStatusHistoryModel.deleteByDocumentId(id);
    await DocumentModel.deleteById(id);

    return sendSuccess(res, 200, 'Document deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting document');
  }
};

const getDocumentHistory = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('documents', id, 'Document');
    const history = await DocumentStatusHistoryModel.findByDocumentId(id);
    return sendSuccess(res, 200, 'Document history retrieved successfully', {
      items: history,
      count: history.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document history');
  }
};

module.exports = {
  getAllDocuments,
  getDocumentById,
  getDocumentsByUserId,
  createDocument,
  updateDocument,
  changeDocumentStatus,
  deleteDocument,
  getDocumentHistory
};
