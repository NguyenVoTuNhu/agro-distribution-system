const express = require('express');
const router = express.Router();

const userController = require('./user.controller');
const { verifyAccessToken } = require('../../core/middlewares/auth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

/* ================= ADMIN ONLY ================= */

// CREATE USER
router.post(
  '/',
  verifyAccessToken,
  authorizeRoles('ADMIN'),
  userController.createUser
);

/* ================= GET USERS ================= */

// GET USER BY ID ⭐ (BẮT BUỘC)
router.get(
  '/:id',
  verifyAccessToken,
  authorizeRoles('ADMIN'),
  userController.getUserById
);


// GET ALL USERS
router.get(
  '/',
  verifyAccessToken,
  authorizeRoles('ADMIN'),
  userController.getAllUsers
);


/* ================= UPDATE SYSTEM (PATCH STYLE) ================= */

// PATCH USER PROFILE (SAFE UPDATE)
router.patch(
  '/:id',
  verifyAccessToken,
  authorizeRoles('ADMIN'),
  userController.updateUser
);

// LOCK / UNLOCK
router.patch(
  '/:id/lock',
  verifyAccessToken,
  authorizeRoles('ADMIN'),
  userController.toggleLockUser
);

// UPDATE ROLE
router.patch(
  '/:id/role',
  verifyAccessToken,
  authorizeRoles('ADMIN'),
  userController.updateUserRole
);

module.exports = router;