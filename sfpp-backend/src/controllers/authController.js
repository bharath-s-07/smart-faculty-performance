const authService = require("../services/authService");

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body.email, req.body.password);
    return res.json({ message: "Login successful", data: result });
  } catch (error) {
    return next(error);
  }
}

async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    return res.status(201).json({ message: "Account created successfully", data: result });
  } catch (error) {
    return next(error);
  }
}

async function firstLoginChangePassword(req, res, next) {
  try {
    const result = await authService.firstLoginChangePassword(
      req.user.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    return res.json({ message: "Password updated successfully", data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = { login, register, firstLoginChangePassword };
