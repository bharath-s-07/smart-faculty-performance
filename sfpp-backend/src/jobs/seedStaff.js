require("dotenv").config();
const bcrypt = require("bcrypt");
const { connectDatabase, disconnectDatabase, User } = require("../models");

async function seedStaff() {
  const staffName = process.env.STAFF_NAME || "Default Staff";
  const staffEmail = (process.env.STAFF_EMAIL || "").trim().toLowerCase();
  const staffPassword = process.env.STAFF_PASSWORD || "";

  if (!staffEmail || !staffPassword) {
    throw new Error("STAFF_EMAIL and STAFF_PASSWORD are required");
  }

  await connectDatabase();

  const passwordHash = await bcrypt.hash(staffPassword, 10);
  const username = staffEmail.split("@")[0];

  const staff = await User.findOneAndUpdate(
    { email: staffEmail },
    {
      $set: {
        name: staffName,
        username,
        email: staffEmail,
        password_hash: passwordHash,
        role: "STAFF",
        status: "ACTIVE",
        must_change_password: false,
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  // eslint-disable-next-line no-console
  console.log("Staff ready:", staff.email);
  await disconnectDatabase();
}

seedStaff().catch(async (error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to seed staff:", error.message);
  try {
    await disconnectDatabase();
  } catch (_) {}
  process.exit(1);
});
