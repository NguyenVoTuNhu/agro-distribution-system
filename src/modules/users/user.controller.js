const userService = require('./user.service');

const userController = {

  async createUser(req, res, next) {
    try {
      const result = await userService.createUser(req.user, req.body);

      res.status(201).json({
        message: 'User created successfully',
        data: result,
      });

    } catch (err) {
      next(err);
    }
  },

  async getAllUsers(req, res, next) {
    try {
      const users = await userService.getAllUsers();
      res.json(users);
    } catch (err) {
      next(err);
    }
  },

  async updateUser(req, res, next) {
    try {
      const result = await userService.updateUser(
        req.params.id,
        req.body
      );

      res.json(result);

    } catch (err) {
      next(err);
    }
  },

  async toggleLockUser(req, res, next) {
    try {
      const result = await userService.toggleLockUser(
        req.params.id,
        req.body.lock
      );

      res.json(result);

    } catch (err) {
      next(err);
    }
  },

  async updateUserRole(req, res, next) {
    try {
      const result = await userService.updateUserRole(
        req.params.id,
        req.body.role
      );

      res.json(result);

    } catch (err) {
      next(err);
    }
  },
  async getUserById(req, res, next) {
    
    console.log("🔥 DETAIL ROUTE HIT");
      console.log("ID:", req.params.id);

    try {
        const user = await userService.getUserById(req.params.id);

        if (!user) {
          return res.status(404).json({
            message: 'User not found'
          });
        }

        res.json(user);
        console.log("ID:", req.params.id);

      } catch (err) {
        next(err);
      }
  }
};

module.exports = userController;