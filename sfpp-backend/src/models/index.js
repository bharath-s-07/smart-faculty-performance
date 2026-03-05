const {
  connectDatabase,
  disconnectDatabase,
  isConnected,
  mongoose,
} = require("../config/database");

const User = require("./User");
const Teacher = require("./Teacher");
const FacultyProfile = require("./FacultyProfile");
const StudentFeedback = require("./StudentFeedback");
const FacultyPerformance = require("./FacultyPerformance");
const AcademicEvent = require("./AcademicEvent");
const EventParticipation = require("./EventParticipation");
const Document = require("./Document");
const Notification = require("./Notification");
const PerformancePrediction = require("./PerformancePrediction");

module.exports = {
  mongoose,
  connectDatabase,
  disconnectDatabase,
  isConnected,
  User,
  Teacher,
  FacultyProfile,
  StudentFeedback,
  FacultyPerformance,
  AcademicEvent,
  EventParticipation,
  Document,
  Notification,
  PerformancePrediction,
};
