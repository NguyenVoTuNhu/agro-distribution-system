const inventoryService = require('./inventory.service');

async function getAll(req, res, next) {
  try {
    const inventory = await inventoryService.findAll();
    res.json(inventory);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const item = await inventoryService.findById(Number(req.params.id));
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await inventoryService.create(req.body);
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
