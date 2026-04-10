const productRepository = require('./product.repository');

async function findAll() {
  return productRepository.findAll();
}

async function findById(id) {
  return productRepository.findById(id);
}

async function create(payload) {
  return productRepository.create(payload);
}

module.exports = {
  findAll,
  findById,
  create,
};
