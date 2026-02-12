const { FacultyProfile } = require("../models");

async function getMyProfile(facultyId) {
  const profile = await FacultyProfile.findOne({ user_id: facultyId });
  return profile;
}

async function updateMyProfile(facultyId, profileData) {
  return FacultyProfile.findOneAndUpdate(
    { user_id: facultyId },
    { $set: profileData, $setOnInsert: { user_id: facultyId } },
    { upsert: true, new: true, runValidators: true }
  );
}

module.exports = { getMyProfile, updateMyProfile };
