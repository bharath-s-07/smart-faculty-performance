const { FacultyPerformance, StudentFeedback } = require("../models");

function round2(v) {
  return Number(Number(v).toFixed(2));
}

function deriveTrend(previousScore, currentScore) {
  if (previousScore === null || previousScore === undefined) {
    return "STABLE";
  }
  const diff = currentScore - previousScore;
  const threshold = 2; // points
  if (diff > threshold) return "IMPROVING";
  if (diff < -threshold) return "DECLINING";
  return "STABLE";
}

function getCurrentMonthPeriod() {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return {
    periodStart: start.toISOString().slice(0, 10),
    periodEnd: end.toISOString().slice(0, 10),
  };
}

async function calculatePerformanceForPeriod(facultyId, periodStart, periodEnd) {
  const feedbacks = await StudentFeedback.find({
    faculty_id: facultyId,
    period_start: { $gte: new Date(periodStart) },
    period_end: { $lte: new Date(periodEnd) },
  });

  const avgRating = feedbacks.length
    ? feedbacks.reduce((sum, item) => sum + Number(item.rating), 0) / feedbacks.length
    : 0;

  const teachingScore = round2((avgRating / 5) * 100);
  const academicScore = 0;
  const professionalScore = 0;
  const totalScore = round2(0.5 * teachingScore + 0.3 * academicScore + 0.2 * professionalScore);

  const previous = await FacultyPerformance.findOne({
    faculty_id: facultyId,
    period_end: { $lt: new Date(periodStart) },
  }).sort({ period_end: -1 });

  const trend = deriveTrend(previous ? Number(previous.total_score) : null, totalScore);

  const row = await FacultyPerformance.findOneAndUpdate(
    {
      faculty_id: facultyId,
      period_start: new Date(periodStart),
      period_end: new Date(periodEnd),
    },
    {
      $set: {
        faculty_id: facultyId,
        period_start: new Date(periodStart),
        period_end: new Date(periodEnd),
        teaching_score: teachingScore,
        academic_score: academicScore,
        professional_score: professionalScore,
        total_score: totalScore,
        trend,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );

  if (!row) {
    throw new Error("Failed to persist faculty performance");
  }

  if (row.total_score !== totalScore || row.trend !== trend) {
    await row.set({
      teaching_score: teachingScore,
      academic_score: academicScore,
      professional_score: professionalScore,
      total_score: totalScore,
      trend,
    });
    await row.save();
  }

  return { current: row, previous };
}

async function getPerformanceSummary(facultyId) {
  const { periodStart, periodEnd } = getCurrentMonthPeriod();
  const { current, previous } = await calculatePerformanceForPeriod(facultyId, periodStart, periodEnd);
  const currentScore = Number(current.total_score);
  const previousScore = previous ? Number(previous.total_score) : 0;
  const difference = round2(currentScore - previousScore);
  const percentageChange = previousScore > 0 ? round2((difference / previousScore) * 100) : null;

  return {
    period: { periodStart, periodEnd },
    currentScore,
    previousScore,
    difference,
    percentageChange,
    trend: current.trend,
  };
}

async function getPerformanceHistory(facultyId) {
  return FacultyPerformance.find({ faculty_id: facultyId }).sort({ period_start: 1 });
}

module.exports = {
  calculatePerformanceForPeriod,
  getPerformanceSummary,
  getPerformanceHistory,
};
