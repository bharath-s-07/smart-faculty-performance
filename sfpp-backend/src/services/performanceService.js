const { StudentFeedback, Teacher } = require("../models");
const ApiError = require("../utils/ApiError");
const { sentimentCategory } = require("../utils/sentiment");

function round2(value) {
  return Number(Number(value).toFixed(2));
}

function calculateEntryAverage(item) {
  const values = [
    item.rating_teaching_clarity,
    item.rating_subject_knowledge,
    item.rating_communication_skills,
    item.rating_student_interaction,
    item.rating_punctuality,
    item.rating_overall_satisfaction,
  ];
  return values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
}

function getStatusBadge(overallPercent) {
  return overallPercent >= 70 ? "ACTIVE" : "NEEDS_IMPROVEMENT";
}

function monthsBetween(startDate, endDate) {
  const years = endDate.getUTCFullYear() - startDate.getUTCFullYear();
  const months = endDate.getUTCMonth() - startDate.getUTCMonth();
  const totalMonths = years * 12 + months;
  const yearCount = Math.max(0, Math.floor(totalMonths / 12));
  return `${yearCount} year${yearCount === 1 ? "" : "s"}`;
}

function getFeedbackSentimentType(row) {
  if (row.sentiment_type) return row.sentiment_type;
  const fallback = sentimentCategory(Number(row.sentiment_score || 0));
  if (fallback === "POSITIVE") return "positive";
  if (fallback === "NEGATIVE") return "negative";
  return "neutral";
}

function buildImprovementSuggestions(averages) {
  const suggestions = [];

  if (averages.communicationSkills < 3) {
    suggestions.push("Improve explanation clarity and simplify complex topics.");
  }
  if (averages.teachingMethod < 3) {
    suggestions.push("Consider using more examples, visual aids, and real-life case studies.");
  }
  if (averages.studentInteraction < 3) {
    suggestions.push("Encourage student participation and ask more interactive questions.");
  }
  if (averages.doubtClarification < 3) {
    suggestions.push("Provide more time for student questions and discussion.");
  }
  if (averages.classEngagement < 3) {
    suggestions.push("Increase in-class engagement using activities and collaborative exercises.");
  }
  if (averages.subjectKnowledge < 3) {
    suggestions.push("Deepen subject mastery with updated references and structured concept revision.");
  }

  return suggestions;
}

function computePrediction({ averageRating, positivePercent, totalFeedbackCount, percentageChange }) {
  const averageRatingPercent = (averageRating / 5) * 100;
  const feedbackCountWeight = Math.min((totalFeedbackCount / 50) * 100, 100);

  const predictedPerformancePercent = round2(
    averageRatingPercent * 0.5 + positivePercent * 0.3 + feedbackCountWeight * 0.2
  );

  let trend = "Stable";
  if (percentageChange > 1) trend = "Improving";
  if (percentageChange < -1) trend = "Declining";

  return { predictedPerformancePercent, trend };
}

async function getTeacherPerformance(teacherId) {
  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new ApiError(404, "Teacher not found", "TEACHER_NOT_FOUND");
  }

  const feedbackRows = await StudentFeedback.find({ teacher_id: teacherId }).sort({ created_at: 1 });
  const totalFeedbackCount = feedbackRows.length;

  if (totalFeedbackCount === 0) {
    return {
      teacher: {
        id: String(teacher._id),
        name: teacher.name,
        department: teacher.department,
        designation: teacher.designation,
        joining_date: teacher.joining_date,
        experience: monthsBetween(teacher.joining_date, new Date()),
        status: "NEEDS_IMPROVEMENT",
        is_active: teacher.is_active,
      },
      kpis: {
        overallPerformancePercent: 0,
        totalFeedbackCount: 0,
        averageRating: 0,
        averageSentimentScore: 0,
        predictedPerformancePercent: 0,
      },
      trend: {
        currentSemester: null,
        previousSemester: null,
        percentageChange: 0,
      },
      prediction: {
        predictedPerformancePercent: 0,
        trend: "Stable",
      },
      sentiment: {
        positivePercent: 0,
        neutralPercent: 0,
        negativePercent: 0,
        distribution: [
          { name: "Positive", value: 0 },
          { name: "Neutral", value: 0 },
          { name: "Negative", value: 0 },
        ],
      },
      teachingAverages: {
        subjectKnowledge: 0,
        communicationSkills: 0,
        teachingMethod: 0,
        studentInteraction: 0,
        doubtClarification: 0,
        classEngagement: 0,
      },
      improvementSuggestions: [],
      keywordHighlights: [],
      feedback: [],
    };
  }

  const averageRatings = feedbackRows.map(calculateEntryAverage);
  const averageRating = round2(averageRatings.reduce((sum, v) => sum + v, 0) / totalFeedbackCount);
  const overallPerformancePercent = round2((averageRating / 5) * 100);
  const averageSentimentScore = round2(
    feedbackRows.reduce((sum, row) => sum + Number(row.sentiment_score || 0), 0) / totalFeedbackCount
  );

  const groupedBySemester = new Map();
  for (const row of feedbackRows) {
    if (!groupedBySemester.has(row.semester)) groupedBySemester.set(row.semester, []);
    groupedBySemester.get(row.semester).push(row);
  }

  const semesterKeys = Array.from(groupedBySemester.keys());
  const currentSemester = semesterKeys[semesterKeys.length - 1] || null;
  const previousSemester = semesterKeys[semesterKeys.length - 2] || null;

  const semesterPercent = (semester) => {
    if (!semester) return 0;
    const rows = groupedBySemester.get(semester) || [];
    if (rows.length === 0) return 0;
    const avg = rows.reduce((sum, row) => sum + calculateEntryAverage(row), 0) / rows.length;
    return (avg / 5) * 100;
  };

  const currentValue = semesterPercent(currentSemester);
  const previousValue = semesterPercent(previousSemester);
  const percentageChange = previousValue > 0 ? round2(((currentValue - previousValue) / previousValue) * 100) : 0;

  let positive = 0;
  let neutral = 0;
  let negative = 0;
  const words = new Map();

  for (const row of feedbackRows) {
    const type = getFeedbackSentimentType(row);
    if (type === "positive") positive += 1;
    if (type === "neutral") neutral += 1;
    if (type === "negative") negative += 1;

    for (const token of String(row.comment || "")
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 4)) {
      words.set(token, (words.get(token) || 0) + 1);
    }
  }

  const toPercent = (count) => round2((count / totalFeedbackCount) * 100);
  const positivePercent = toPercent(positive);
  const keywordHighlights = Array.from(words.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([keyword, count]) => ({ keyword, count }));

  const teachingAverages = {
    subjectKnowledge: round2(
      feedbackRows.reduce((sum, row) => sum + Number(row.rating_subject_knowledge || 0), 0) /
        totalFeedbackCount
    ),
    communicationSkills: round2(
      feedbackRows.reduce((sum, row) => sum + Number(row.rating_communication_skills || 0), 0) /
        totalFeedbackCount
    ),
    teachingMethod: round2(
      feedbackRows.reduce((sum, row) => sum + Number(row.rating_teaching_clarity || 0), 0) /
        totalFeedbackCount
    ),
    studentInteraction: round2(
      feedbackRows.reduce((sum, row) => sum + Number(row.rating_student_interaction || 0), 0) /
        totalFeedbackCount
    ),
    doubtClarification: round2(
      feedbackRows.reduce((sum, row) => sum + Number(row.rating_punctuality || 0), 0) /
        totalFeedbackCount
    ),
    classEngagement: round2(
      feedbackRows.reduce((sum, row) => sum + Number(row.rating_overall_satisfaction || 0), 0) /
        totalFeedbackCount
    ),
  };

  const improvementSuggestions = buildImprovementSuggestions(teachingAverages);
  const prediction = computePrediction({
    averageRating,
    positivePercent,
    totalFeedbackCount,
    percentageChange,
  });

  return {
    teacher: {
      id: String(teacher._id),
      name: teacher.name,
      department: teacher.department,
      designation: teacher.designation,
      joining_date: teacher.joining_date,
      experience: monthsBetween(teacher.joining_date, new Date()),
      status: getStatusBadge(overallPerformancePercent),
      is_active: teacher.is_active,
    },
    kpis: {
      overallPerformancePercent,
      totalFeedbackCount,
      averageRating,
      averageSentimentScore,
      predictedPerformancePercent: prediction.predictedPerformancePercent,
    },
    trend: {
      currentSemester,
      previousSemester,
      percentageChange,
    },
    prediction,
    sentiment: {
      positivePercent,
      neutralPercent: toPercent(neutral),
      negativePercent: toPercent(negative),
      distribution: [
        { name: "Positive", value: positivePercent },
        { name: "Neutral", value: toPercent(neutral) },
        { name: "Negative", value: toPercent(negative) },
      ],
    },
    teachingAverages,
    improvementSuggestions,
    keywordHighlights,
    feedback: feedbackRows
      .slice()
      .reverse()
      .map((row) => ({
        id: String(row._id),
        semester: row.semester,
        comment: row.comment,
        created_at: row.created_at,
        rating_teaching_clarity: row.rating_teaching_clarity,
        rating_subject_knowledge: row.rating_subject_knowledge,
        rating_communication_skills: row.rating_communication_skills,
        rating_student_interaction: row.rating_student_interaction,
        rating_punctuality: row.rating_punctuality,
        rating_overall_satisfaction: row.rating_overall_satisfaction,
        average_rating: round2(calculateEntryAverage(row)),
        sentiment_type: row.sentiment_type || "neutral",
        sentiment_score: row.sentiment_score,
        sentiment_category: sentimentCategory(row.sentiment_type || row.sentiment_score),
      })),
  };
}

module.exports = {
  getTeacherPerformance,
};
