require("dotenv").config();
const bcrypt = require("bcrypt");
const { connectDatabase, disconnectDatabase, User } = require("../models");

async function seedAdmin() {
  const adminName = process.env.ADMIN_NAME || "System Admin";
  const adminEmail = (process.env.ADMIN_EMAIL || "system@admin.in").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";

  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }

  await connectDatabase();

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const username = adminEmail.split("@")[0];

  const admin = await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $set: {
        name: adminName,
        username,
        email: adminEmail,
        password_hash: passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  // eslint-disable-next-line no-console
  console.log("Admin ready:", admin.email);
  await disconnectDatabase();
}

seedAdmin().catch(async (error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to seed admin:", error.message);
  try {
    await disconnectDatabase();
  } catch (_) {}
  process.exit(1);
});
