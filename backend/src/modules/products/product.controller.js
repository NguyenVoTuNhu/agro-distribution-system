const productService = require('./product.service');

async function getAll(req, res, next) {
  try {
    const products = await productService.findAll();
    res.json(products);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const product = await productService.findById(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await productService.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAll,
  getById,
  create,
};
