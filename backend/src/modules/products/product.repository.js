const products = [];

async function findAll() {
  return products;
}

async function findById(id) {
  return products.find((product) => product.id === id) || null;
}

async function create(payload) {
  const product = { id: products.length + 1, ...payload };
  products.push(product);
  return product;
}

module.exports = {
  findAll,
  findById,
  create,
};
