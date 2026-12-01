const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const { generateBulkStudents } = require('./seedGenerator');

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function runCliSeed() {
  const args = process.argv.slice(2);
  const resetMode = args.includes('--reset');

  if (!MONGODB_URI) {
    console.error('Error: MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  const studentsCol = mongoose.connection.collection('students');

  const bulkStudents = generateBulkStudents(10);

  if (resetMode) {
    const delRes = await studentsCol.deleteMany({ id: { $regex: /^STU-[2-9]\d{2}$/ } });
    console.log(`Removed ${delRes.deletedCount} previously seeded built-in students.`);
  }

  const ops = bulkStudents.map((st) => ({
    updateOne: {
      filter: { id: st.id },
      update: { $setOnInsert: st },
      upsert: true,
    },
  }));

  const result = await studentsCol.bulkWrite(ops, { ordered: false });
  const totalCount = await studentsCol.countDocuments();

  console.log(
    `SmartCampus bulk seed complete (${resetMode ? 'reset+upsert' : 'idempotent upsert'}): ` +
      `${result.upsertedCount} inserted, ${bulkStudents.length} generated across 30 classes, ` +
      `${totalCount} total students in MongoDB.`
  );

  await mongoose.disconnect();
}

runCliSeed().catch((err) => {
  console.error('Bulk seed failed:', err);
  process.exit(1);
});
