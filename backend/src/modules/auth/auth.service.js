const authRepository = require('./auth.repository');

async function login(credentials) {
  const user = await authRepository.findByEmail(credentials.email);
  if (!user) {
    throw { status: 401, message: 'Invalid credentials' };
  }
  return { message: 'Login successful', user };
}

async function register(payload) {
  const existingUser = await authRepository.findByEmail(payload.email);
  if (existingUser) {
    throw { status: 400, message: 'Email already exists' };
  }
  const created = await authRepository.create(payload);
  return { message: 'Registration successful', user: created };
}

module.exports = {
  login,
  register,
};
