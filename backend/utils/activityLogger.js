const { query } = require('../db/connection');

const serializeMetadata = (metadata) => {
  if (metadata === undefined || metadata === null) {
    return null;
  }
  if (typeof metadata === 'string') {
    return metadata;
  }
  try {
    return JSON.stringify(metadata);
  } catch (error) {
    return null;
  }
};

const logActivity = async (userId, action, ip, metadata) => {
  try {
    const serializedMetadata = serializeMetadata(metadata);
    await query(
      'INSERT INTO activity_logs (user_id, action, ip_address, metadata) VALUES (?, ?, ?, ?)',
      [userId || null, action, ip || null, serializedMetadata]
    );
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

module.exports = {
  logActivity
};

