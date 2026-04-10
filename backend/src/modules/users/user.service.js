const userRepository = require('./user.repository');

async function findAll() {
  return userRepository.findAll();
}

async function findById(id) {
  return userRepository.findById(id);
}

async function create(payload) {
  return userRepository.create(payload);
}

module.exports = {
  findAll,
  findById,
  create,
};
