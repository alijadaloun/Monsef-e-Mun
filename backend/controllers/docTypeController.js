const DocumentTypeModel = require('../models/documentType.model');
const DocumentModel = require('../models/document.model');
const { ensureRecordExists, ensureUniqueValue } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatDocumentType = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  requires_approval: row.requires_approval
});

const getAllDocTypes = async (req, res) => {
  try {
    const docTypes = await DocumentTypeModel.findAll();
    return sendSuccess(res, 200, 'Document types retrieved successfully', {
      items: docTypes.map(formatDocumentType),
      count: docTypes.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document types');
  }
};

const getDocTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    const docType = await DocumentTypeModel.findById(id);

    if (!docType) {
      return sendError(res, 404, 'Document type not found', null);
    }

    return sendSuccess(res, 200, 'Document type retrieved successfully', formatDocumentType(docType));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching document type');
  }
};

const createDocType = async (req, res) => {
  try {
    const { name, description, requires_approval = true } = req.body;

    if (!name) {
      return sendError(res, 400, 'name is required');
    }

    const isUnique = await ensureUniqueValue('document_types', 'name', name);
    if (!isUnique) {
      return sendError(res, 409, 'Document type with this name already exists');
    }

    const docType = await DocumentTypeModel.create({ name, description, requires_approval });
    return sendSuccess(res, 201, 'Document type created successfully', formatDocumentType(docType));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating document type');
  }
};

const updateDocType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, requires_approval } = req.body;

    await ensureRecordExists('document_types', id, 'Document type');

    if (name === undefined && description === undefined && requires_approval === undefined) {
      return sendError(res, 400, 'No fields provided to update');
    }

    if (name !== undefined) {
      const isUnique = await ensureUniqueValue('document_types', 'name', name, id);
      if (!isUnique) {
        return sendError(res, 409, 'Document type with this name already exists');
      }
    }

    const docType = await DocumentTypeModel.update(id, { name, description, requires_approval });
    return sendSuccess(res, 200, 'Document type updated successfully', formatDocumentType(docType));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating document type');
  }
};

const deleteDocType = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('document_types', id, 'Document type');

    const hasDocuments = await DocumentTypeModel.hasDocuments(id);
    if (hasDocuments) {
      return sendError(res, 400, 'Cannot delete document type with existing documents. Reassign or delete documents first.');
    }

    await DocumentTypeModel.deleteById(id);
    return sendSuccess(res, 200, 'Document type deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting document type');
  }
};

const toggleDocTypeApproval = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('document_types', id, 'Document type');
    const docType = await DocumentTypeModel.toggleApproval(id);
    return sendSuccess(res, 200, 'Document type approval requirement toggled successfully', formatDocumentType(docType));
  } catch (error) {
    return handleControllerError(res, error, 'Error toggling document type approval');
  }
};

module.exports = {
  getAllDocTypes,
  getDocTypeById,
  createDocType,
  updateDocType,
  deleteDocType,
  toggleDocTypeApproval
};
