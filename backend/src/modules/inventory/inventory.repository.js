const inventory = [];

async function findAll() {
  return inventory;
}

async function findById(id) {
  return inventory.find((item) => item.id === id) || null;
}

async function create(payload) {
  const item = { id: inventory.length + 1, ...payload };
  inventory.push(item);
  return item;
}

module.exports = {
  findAll,
  findById,
  create,
};
