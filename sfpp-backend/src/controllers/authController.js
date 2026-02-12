const authService = require("../services/authService");

async function register(req, res, next) {
  try {
    const user = await authService.registerUser(req.body);
    return res.status(201).json({ message: "User registered", data: user });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body.email, req.body.password);
    return res.json({ message: "Login successful", data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };
