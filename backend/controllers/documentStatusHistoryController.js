const DocumentStatusHistoryModel = require('../models/documentStatusHistory.model');
const DocumentModel = require('../models/document.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const VALID_DOCUMENT_STATUSES = ['pending', 'reviewing', 'approved', 'rejected'];

const getAllHistoryEntries = async (req, res) => {
  try {
    const { document_id } = req.query;
    const entries = await DocumentStatusHistoryModel.findAll({ document_id });
    return sendSuccess(res, 200, 'Document status history retrieved successfully', {
      items: entries,
      count: entries.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document status history');
  }
};

const getHistoryEntryById = async (req, res) => {
  try {
    const { id } = req.params;
    const entry = await DocumentStatusHistoryModel.findById(id);

    if (!entry) {
      return sendError(res, 404, 'Document status history entry not found', null);
    }

    return sendSuccess(res, 200, 'Document status history entry retrieved successfully', entry);
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document status history entry');
  }
};

const createHistoryEntry = async (req, res) => {
  try {
    const { document_id, old_status, new_status, changed_by, reason } = req.body;

    if (!document_id || !new_status || !changed_by) {
      return sendError(res, 400, 'document_id, new_status, and changed_by are required');
    }

    if (!VALID_DOCUMENT_STATUSES.includes(new_status)) {
      return sendError(res, 400, `new_status must be one of: ${VALID_DOCUMENT_STATUSES.join(', ')}`);
    }

    if (old_status && !VALID_DOCUMENT_STATUSES.includes(old_status)) {
      return sendError(res, 400, `old_status must be one of: ${VALID_DOCUMENT_STATUSES.join(', ')}`);
    }

    const document = await ensureRecordExists('documents', document_id, 'Document');
    await ensureRecordExists('users', changed_by, 'Changed by user');

    const entryOldStatus = old_status || document.status;

    const entry = await DocumentStatusHistoryModel.create({
      document_id,
      old_status: entryOldStatus,
      new_status,
      changed_by,
      reason
    });

    if (document.status !== new_status) {
      await DocumentModel.update(document_id, { status: new_status });
    }

    return sendSuccess(res, 201, 'Document status history entry created successfully', entry);
  } catch (error) {
    return handleControllerError(res, error, 'Error creating document status history entry');
  }
};

const updateHistoryEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const { old_status, new_status, reason } = req.body;

    if (old_status === undefined && new_status === undefined && reason === undefined) {
      return sendError(res, 400, 'No fields provided to update');
    }

    const entry = await DocumentStatusHistoryModel.findById(id);
    if (!entry) {
      return sendError(res, 404, 'Document status history entry not found', null);
    }

    if (new_status !== undefined && !VALID_DOCUMENT_STATUSES.includes(new_status)) {
      return sendError(res, 400, `new_status must be one of: ${VALID_DOCUMENT_STATUSES.join(', ')}`);
    }

    if (old_status !== undefined && !VALID_DOCUMENT_STATUSES.includes(old_status)) {
      return sendError(res, 400, `old_status must be one of: ${VALID_DOCUMENT_STATUSES.join(', ')}`);
    }

    const updatedEntry = await DocumentStatusHistoryModel.update(id, { old_status, new_status, reason });
    return sendSuccess(res, 200, 'Document status history entry updated successfully', updatedEntry);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating document status history entry');
  }
};

const deleteHistoryEntry = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('document_status_history', id, 'Document status history entry');
    await DocumentStatusHistoryModel.deleteById(id);
    return sendSuccess(res, 200, 'Document status history entry deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting document status history entry');
  }
};

module.exports = {
  getAllHistoryEntries,
  getHistoryEntryById,
  createHistoryEntry,
  updateHistoryEntry,
  deleteHistoryEntry
};
