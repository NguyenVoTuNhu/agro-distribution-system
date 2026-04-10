function validateLogin(payload) {
  const errors = [];
  if (!payload.email) errors.push('Email is required');
  if (!payload.password) errors.push('Password is required');
  return errors;
}

function validateRegister(payload) {
  const errors = [];
  if (!payload.email) errors.push('Email is required');
  if (!payload.password) errors.push('Password is required');
  if (!payload.name) errors.push('Name is required');
  return errors;
}

module.exports = {
  validateLogin,
  validateRegister,
};
