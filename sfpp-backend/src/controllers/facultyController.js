const facultyService = require("../services/facultyService");
const performanceService = require("../services/performanceService");

async function getProfile(req, res, next) {
  try {
    const profile = await facultyService.getMyProfile(req.user.id);
    return res.json({ data: profile });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const profile = await facultyService.updateMyProfile(req.user.id, req.body);
    return res.json({ message: "Profile updated", data: profile });
  } catch (error) {
    return next(error);
  }
}

async function getPerformance(req, res, next) {
  try {
    const summary = await performanceService.getPerformanceSummary(req.user.id);
    return res.json({ data: summary });
  } catch (error) {
    return next(error);
  }
}

async function getPerformanceHistory(req, res, next) {
  try {
    const history = await performanceService.getPerformanceHistory(req.user.id);
    return res.json({ data: history });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getPerformance,
  getPerformanceHistory,
};
