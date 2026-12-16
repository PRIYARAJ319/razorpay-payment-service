const jwt = require("jsonwebtoken");

const verify_token = (req, res, next) => {
  try {
    const auth_header = req.headers.authorization;

    if (!auth_header || !auth_header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token missing or invalid" });
    }

    const token = auth_header.split(" ")[1];
    const decoded_user = jwt.verify(token, process.env.jwt_secret);

    req.user = decoded_user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "invalid or expired token" });
  }
};

module.exports = verify_token;