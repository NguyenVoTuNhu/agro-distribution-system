function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Authorization required' });
  }

  // TODO: validate JWT / session token
  req.user = { id: null, role: 'user' };
  next();
}

module.exports = authMiddleware;
