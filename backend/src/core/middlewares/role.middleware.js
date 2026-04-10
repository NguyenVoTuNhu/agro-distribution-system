function roleMiddleware(requiredRole) {
  return (req, res, next) => {
    const userRole = req.user?.role;

    if (!userRole || userRole !== requiredRole) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    next();
  };
}

module.exports = roleMiddleware;
