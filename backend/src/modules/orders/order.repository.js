const orders = [];

async function findAll() {
  return orders;
}

async function findById(id) {
  return orders.find((order) => order.id === id) || null;
}

async function create(payload) {
  const order = { id: orders.length + 1, ...payload };
  orders.push(order);
  return order;
}

module.exports = {
  findAll,
  findById,
  create,
};
