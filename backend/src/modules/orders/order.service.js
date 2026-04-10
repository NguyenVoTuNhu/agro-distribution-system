const orderRepository = require('./order.repository');

async function findAll() {
  return orderRepository.findAll();
}

async function findById(id) {
  return orderRepository.findById(id);
}

async function create(payload) {
  return orderRepository.create(payload);
}

module.exports = {
  findAll,
  findById,
  create,
};
