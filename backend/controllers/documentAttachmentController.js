const { v4: uuidv4 } = require('uuid');
const DocumentAttachmentModel = require('../models/documentAttachment.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatAttachment = (row) => ({
  id: row.id,
  document_id: row.document_id,
  file_url: row.file_url,
  created_at: row.created_at
});

const getAllAttachments = async (req, res) => {
  try {
    const { document_id } = req.query;
    const attachments = await DocumentAttachmentModel.findAll({ document_id });
    return sendSuccess(res, 200, 'Document attachments retrieved successfully', {
      items: attachments.map(formatAttachment),
      count: attachments.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document attachments');
  }
};

const getAttachmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const attachment = await DocumentAttachmentModel.findById(id);

    if (!attachment) {
      return sendError(res, 404, 'Document attachment not found', null);
    }

    return sendSuccess(res, 200, 'Document attachment retrieved successfully', formatAttachment(attachment));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document attachment');
  }
};

const createAttachment = async (req, res) => {
  try {
    const { document_id, file_url } = req.body;

    if (!document_id || !file_url) {
      return sendError(res, 400, 'document_id and file_url are required');
    }

    await ensureRecordExists('documents', document_id, 'Document');

    const attachmentId = uuidv4();
    const attachment = await DocumentAttachmentModel.create({ id: attachmentId, document_id, file_url });
    return sendSuccess(res, 201, 'Document attachment created successfully', formatAttachment(attachment));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating document attachment');
  }
};

const updateAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    const { file_url } = req.body;

    if (!file_url) {
      return sendError(res, 400, 'file_url is required to update attachment');
    }

    await ensureRecordExists('document_attachments', id, 'Document attachment');

    const attachment = await DocumentAttachmentModel.update(id, file_url);
    return sendSuccess(res, 200, 'Document attachment updated successfully', formatAttachment(attachment));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating document attachment');
  }
};

const deleteAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('document_attachments', id, 'Document attachment');
    await DocumentAttachmentModel.deleteById(id);
    return sendSuccess(res, 200, 'Document attachment deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting document attachment');
  }
};

const getAttachmentsByDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    await ensureRecordExists('documents', documentId, 'Document');
    const attachments = await DocumentAttachmentModel.findByDocumentId(documentId);
    return sendSuccess(res, 200, 'Document attachments retrieved successfully', {
      items: attachments.map(formatAttachment),
      count: attachments.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document attachments');
  }
};

module.exports = {
  getAllAttachments,
  getAttachmentById,
  createAttachment,
  updateAttachment,
  deleteAttachment,
  getAttachmentsByDocument
};
