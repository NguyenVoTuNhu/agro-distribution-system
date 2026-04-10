const inventoryRepository = require('./inventory.repository');

async function findAll() {
  return inventoryRepository.findAll();
}

async function findById(id) {
  return inventoryRepository.findById(id);
}

async function create(payload) {
  return inventoryRepository.create(payload);
}

module.exports = {
  findAll,
  findById,
  create,
};
