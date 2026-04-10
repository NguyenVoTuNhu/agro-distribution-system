const orderService = require('./order.service');

async function getAll(req, res, next) {
  try {
    const orders = await orderService.findAll();
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const order = await orderService.findById(Number(req.params.id));
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await orderService.create(req.body);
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
