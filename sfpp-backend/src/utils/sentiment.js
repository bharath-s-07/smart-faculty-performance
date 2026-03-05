const POSITIVE_KEYWORDS = [
  "good",
  "excellent",
  "clear",
  "helpful",
  "understandable",
  "supportive",
  "engaging",
  "interactive",
  "great",
];

const NEGATIVE_KEYWORDS = [
  "confusing",
  "boring",
  "unclear",
  "bad",
  "difficult",
  "poor",
  "rude",
  "fast",
  "slow",
];

const NEUTRAL_KEYWORDS = [
  "okay",
  "average",
  "normal",
  "fine",
];

function analyzeSentiment(comment) {
  if (!comment || !comment.trim()) {
    return { sentimentType: "neutral", sentimentScore: 0 };
  }

  const text = comment.toLowerCase();
  let positiveHits = 0;
  let negativeHits = 0;
  let neutralHits = 0;

  for (const word of POSITIVE_KEYWORDS) {
    if (text.includes(word)) positiveHits += 1;
  }
  for (const word of NEGATIVE_KEYWORDS) {
    if (text.includes(word)) negativeHits += 1;
  }
  for (const word of NEUTRAL_KEYWORDS) {
    if (text.includes(word)) neutralHits += 1;
  }

  if (positiveHits > negativeHits) {
    return { sentimentType: "positive", sentimentScore: 1 };
  }
  if (negativeHits > positiveHits) {
    return { sentimentType: "negative", sentimentScore: -1 };
  }

  const hasAnySignal = positiveHits + negativeHits + neutralHits > 0;
  return { sentimentType: "neutral", sentimentScore: hasAnySignal ? 0 : 0 };
}

function scoreSentiment(comment) {
  return analyzeSentiment(comment).sentimentScore;
}

function sentimentCategory(value) {
  if (typeof value === "string") {
    const normalized = value.toLowerCase();
    if (normalized === "positive") return "POSITIVE";
    if (normalized === "negative") return "NEGATIVE";
    return "NEUTRAL";
  }

  if (Number(value) > 0) return "POSITIVE";
  if (Number(value) < 0) return "NEGATIVE";
  return "NEUTRAL";
}

module.exports = {
  analyzeSentiment,
  scoreSentiment,
  sentimentCategory,
};
