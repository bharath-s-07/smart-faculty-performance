const teacherService = require("../services/teacherService");

async function createTeacher(req, res, next) {
  try {
    const teacher = await teacherService.createTeacher(req.body, req.user.id);
    return res.status(201).json({ message: "Teacher created", data: teacher });
  } catch (error) {
    return next(error);
  }
}

async function getTeachers(req, res, next) {
  try {
    const teachers = await teacherService.listTeachers();
    return res.json({ data: teachers });
  } catch (error) {
    return next(error);
  }
}

async function getTeacher(req, res, next) {
  try {
    const teacher = await teacherService.getTeacherById(req.params.id);
    return res.json({ data: teacher });
  } catch (error) {
    return next(error);
  }
}

async function getCurrentTeacher(req, res, next) {
  try {
    const teacher = await teacherService.getTeacherByUserId(req.user.id);
    return res.json({ data: teacher });
  } catch (error) {
    return next(error);
  }
}

async function updateTeacher(req, res, next) {
  try {
    const teacher = await teacherService.updateTeacher(req.params.id, req.body);
    return res.json({ message: "Teacher updated", data: teacher });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createTeacher,
  getTeachers,
  getTeacher,
  getCurrentTeacher,
  updateTeacher,
};
