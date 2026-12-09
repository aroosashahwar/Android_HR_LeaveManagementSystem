import jwt from 'jsonwebtoken';

export function checkRole(...allowedRoles) {
  return function (req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (!allowedRoles.includes(decoded.role) && decoded.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: Insufficient privileges' });
      }

      req.user = decoded; // ✅ attach decoded user info to request
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }
  };
}

