const accountService = require("../services/accountService");

async function createStaff(req, res, next) {
  try {
    const data = await accountService.createStaffAccount(req.user.id, req.body);
    return res.status(201).json({ message: "Staff account created", data });
  } catch (error) {
    return next(error);
  }
}

async function listStaff(req, res, next) {
  try {
    const data = await accountService.listStaffAccounts();
    return res.json({ data });
  } catch (error) {
    return next(error);
  }
}

async function updateStaff(req, res, next) {
  try {
    const data = await accountService.updateStaffAccount(req.params.id, req.body);
    return res.json({ message: "Staff account updated", data });
  } catch (error) {
    return next(error);
  }
}

async function deleteStaff(req, res, next) {
  try {
    const data = await accountService.deleteStaffAccount(req.params.id);
    return res.json({ message: "Staff account deleted", data });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createStaff,
  listStaff,
  updateStaff,
  deleteStaff,
};
