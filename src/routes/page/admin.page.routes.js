const express = require('express');
const router = express.Router();

const { verifyPageAuth } = require('../../core/middlewares/verifyPageAuth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

/* =========================================================
   ADMIN GUARD (CLEAN VERSION)
========================================================= */
const adminGuard = [
  verifyPageAuth,
  authorizeRoles('ADMIN')
];

/* =========================================================
   APPLY GLOBAL GUARD
========================================================= */
router.use(adminGuard);

/* =========================================================
   PAGE VALIDATION MIDDLEWARE (EDIT USER)
========================================================= */
function validateUserId(req, res, next) {
  const { id } = req.params;

  if (!id || isNaN(Number(id))) {
    return res.redirect('/admin/users');
  }

  next();
}

/* =========================================================
   ADMIN DASHBOARD
========================================================= */
router.get('/dashboard', (req, res) => {
  res.render('admin/dashboard', {
    title: 'Dashboard',
    currentPage: 'admin.dashboard',
    user: req.user
  });
});

/* =========================================================
   USER MANAGEMENT
========================================================= */
router.get('/users', (req, res) => {
  res.render('admin/users', {
    title: 'Quản lý tài khoản',
    currentPage: 'admin.users',
    user: req.user
  });
});

/* =========================================================
   CREATE USER
========================================================= */
router.get('/users/create', (req, res) => {
  res.render('admin/create-user', {
    title: 'Tạo tài khoản mới',
    currentPage: 'admin.users',
    user: req.user
  });
});

/* =========================================================
   EDIT USER
========================================================= */
router.get(
  '/users/edit/:id',
  validateUserId,
  (req, res) => {
    res.render('admin/edit-user', {
      title: 'Chỉnh sửa tài khoản',
      currentPage: 'admin.users',
      user: req.user,
      userId: req.params.id
    });
  }
);

/* =========================================================
   ROLES
========================================================= */
router.get('/roles', (req, res) => {
  res.render('admin/roles', {
    title: 'Phân quyền',
    currentPage: 'admin.roles',
    user: req.user
  });
});

/* =========================================================
   SETTINGS
========================================================= */
router.get('/settings', (req, res) => {
  res.render('admin/settings', {
    title: 'Cài đặt',
    currentPage: 'admin.settings',
    user: req.user
  });
});

module.exports = router;