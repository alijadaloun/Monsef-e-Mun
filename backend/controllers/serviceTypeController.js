const ServiceTypeModel = require('../models/serviceType.model');
const { ensureRecordExists, ensureUniqueValue } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatServiceType = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  requires_documents: row.requires_documents
});

const getAllServiceTypes = async (req, res) => {
  try {
    const serviceTypes = await ServiceTypeModel.findAll();
    return sendSuccess(res, 200, 'Service types retrieved successfully', {
      items: serviceTypes.map(formatServiceType),
      count: serviceTypes.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service types');
  }
};

const getServiceTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    const serviceType = await ServiceTypeModel.findById(id);

    if (!serviceType) {
      return sendError(res, 404, 'Service type not found', null);
    }

    return sendSuccess(res, 200, 'Service type retrieved successfully', formatServiceType(serviceType));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching service type');
  }
};

const createServiceType = async (req, res) => {
  try {
    const { name, description, requires_documents = true } = req.body;

    if (!name) {
      return sendError(res, 400, 'name is required');
    }

    const isUnique = await ensureUniqueValue('service_types', 'name', name);
    if (!isUnique) {
      return sendError(res, 409, 'Service type with this name already exists');
    }

    const serviceType = await ServiceTypeModel.create({ name, description, requires_documents });
    return sendSuccess(res, 201, 'Service type created successfully', formatServiceType(serviceType));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating service type');
  }
};

const updateServiceType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, requires_documents } = req.body;

    await ensureRecordExists('service_types', id, 'Service type');

    if (name === undefined && description === undefined && requires_documents === undefined) {
      return sendError(res, 400, 'No fields provided to update');
    }

    if (name !== undefined) {
      const isUnique = await ensureUniqueValue('service_types', 'name', name, id);
      if (!isUnique) {
        return sendError(res, 409, 'Service type with this name already exists');
      }
    }

    const serviceType = await ServiceTypeModel.update(id, { name, description, requires_documents });
    return sendSuccess(res, 200, 'Service type updated successfully', formatServiceType(serviceType));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating service type');
  }
};

const deleteServiceType = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('service_types', id, 'Service type');

    const hasRequests = await ServiceTypeModel.hasServiceRequests(id);
    if (hasRequests) {
      return sendError(res, 400, 'Cannot delete service type with existing service requests. Reassign or delete requests first.');
    }

    await ServiceTypeModel.deleteById(id);
    return sendSuccess(res, 200, 'Service type deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting service type');
  }
};

const toggleServiceTypeRequirement = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('service_types', id, 'Service type');
    const serviceType = await ServiceTypeModel.toggleRequirement(id);
    return sendSuccess(res, 200, 'Service type document requirement toggled successfully', formatServiceType(serviceType));
  } catch (error) {
    return handleControllerError(res, error, 'Error toggling service type requirement');
  }
};

module.exports = {
  getAllServiceTypes,
  getServiceTypeById,
  createServiceType,
  updateServiceType,
  deleteServiceType,
  toggleServiceTypeRequirement
};
