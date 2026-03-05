const accountService = require("../services/accountService");

async function createUser(req, res, next) {
  try {
    const data = await accountService.createUserAccount(req.user.id, req.body);
    return res.status(201).json({ message: "User account created", data });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const data = await accountService.listUserAccounts();
    return res.json({ data });
  } catch (error) {
    return next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const data = await accountService.updateUserAccount(req.user.id, req.params.id, req.body);
    return res.json({ message: "User account updated", data });
  } catch (error) {
    return next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const data = await accountService.deleteUserAccount(req.user.id, req.params.id);
    return res.json({ message: "User account deleted", data });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createUser,
  listUsers,
  updateUser,
  deleteUser,
};
