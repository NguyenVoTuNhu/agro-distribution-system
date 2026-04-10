const userService = require('./user.service');

async function getAll(req, res, next) {
  try {
    const users = await userService.findAll();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const user = await userService.findById(Number(req.params.id));
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await userService.create(req.body);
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
