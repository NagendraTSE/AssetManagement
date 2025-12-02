const { ALLOWED_TYPES, ALLOWED_STATUSES } = require('../db/assetsRepository');

const isValidDate = (value) => {
  if (!value) return true;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

const validateAssetPayload = (payload = {}) => {
  const errors = {};

  if (!payload.name || typeof payload.name !== 'string' || payload.name.trim().length < 3) {
    errors.name = 'Name must be at least 3 characters';
  }

  if (!payload.type || typeof payload.type !== 'string' || !ALLOWED_TYPES.includes(payload.type.toLowerCase())) {
    errors.type = `Type must be one of: ${ALLOWED_TYPES.join(', ')}`;
  }

  if (payload.status && (!ALLOWED_STATUSES.includes(payload.status.toLowerCase()))) {
    errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`;
  }

  if (payload.purchaseDate && !isValidDate(payload.purchaseDate)) {
    errors.purchaseDate = 'Purchase date must be a valid date string';
  }

  if (payload.warrantyExpiry && !isValidDate(payload.warrantyExpiry)) {
    errors.warrantyExpiry = 'Warranty expiry must be a valid date string';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

module.exports = {
  validateAssetPayload,
};
