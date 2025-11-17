const VerificationCodeModel = require('../models/verificationCode.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const VALID_CODE_TYPES = ['email_verification', 'password_reset'];

const formatVerificationCode = (row) => ({
  id: row.id,
  user_id: row.user_id,
  code: row.code,
  type: row.type,
  expires_at: row.expires_at,
  created_at: row.created_at
});

const getAllVerificationCodes = async (req, res) => {
  try {
    const { user_id, type } = req.query;
    const codes = await VerificationCodeModel.findAll({ user_id, type });
    return sendSuccess(res, 200, 'Verification codes retrieved successfully', {
      items: codes.map(formatVerificationCode),
      count: codes.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching verification codes');
  }
};

const getVerificationCodeById = async (req, res) => {
  try {
    const { id } = req.params;
    const code = await VerificationCodeModel.findById(id);

    if (!code) {
      return sendError(res, 404, 'Verification code not found', null);
    }

    return sendSuccess(res, 200, 'Verification code retrieved successfully', formatVerificationCode(code));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching verification code');
  }
};

const createVerificationCode = async (req, res) => {
  try {
    const { user_id, code, type, expires_at } = req.body;

    if (!user_id || !code || !type || !expires_at) {
      return sendError(res, 400, 'user_id, code, type, and expires_at are required');
    }

    if (!VALID_CODE_TYPES.includes(type)) {
      return sendError(res, 400, `type must be one of: ${VALID_CODE_TYPES.join(', ')}`);
    }

    await ensureRecordExists('users', user_id, 'User');

    const verificationCode = await VerificationCodeModel.create({ user_id, code, type, expires_at });
    return sendSuccess(res, 201, 'Verification code created successfully', formatVerificationCode(verificationCode));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating verification code');
  }
};

const updateVerificationCode = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, type, expires_at } = req.body;

    if (code === undefined && type === undefined && expires_at === undefined) {
      return sendError(res, 400, 'No fields provided to update');
    }

    if (type !== undefined && !VALID_CODE_TYPES.includes(type)) {
      return sendError(res, 400, `type must be one of: ${VALID_CODE_TYPES.join(', ')}`);
    }

    await ensureRecordExists('verification_codes', id, 'Verification code');

    const verificationCode = await VerificationCodeModel.update(id, { code, type, expires_at });
    return sendSuccess(res, 200, 'Verification code updated successfully', formatVerificationCode(verificationCode));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating verification code');
  }
};

const deleteVerificationCode = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('verification_codes', id, 'Verification code');
    await VerificationCodeModel.deleteById(id);
    return sendSuccess(res, 200, 'Verification code deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting verification code');
  }
};

const verifyCode = async (req, res) => {
  try {
    const { user_id, code, type, consume = false } = req.body;

    if (!user_id || !code || !type) {
      return sendError(res, 400, 'user_id, code, and type are required');
    }

    if (!VALID_CODE_TYPES.includes(type)) {
      return sendError(res, 400, `type must be one of: ${VALID_CODE_TYPES.join(', ')}`);
    }

    await ensureRecordExists('users', user_id, 'User');

    const record = await VerificationCodeModel.findByUserCodeAndType(user_id, code, type);

    if (!record) {
      return sendError(res, 404, 'Verification code not found', null);
    }

    const now = new Date();
    const expiry = new Date(record.expires_at);

    if (expiry < now) {
      return sendError(res, 410, 'Verification code has expired');
    }

    if (consume) {
      await VerificationCodeModel.deleteById(record.id);
    }

    return sendSuccess(res, 200, 'Verification code is valid', formatVerificationCode(record));
  } catch (error) {
    return handleControllerError(res, error, 'Error verifying code');
  }
};

module.exports = {
  getAllVerificationCodes,
  getVerificationCodeById,
  createVerificationCode,
  updateVerificationCode,
  deleteVerificationCode,
  verifyCode
};
