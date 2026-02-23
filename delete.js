const fs = require("fs");
const path = require("path");

const files = [
  "app/routes/admin.series.$id.seasons.tsx",
  "app/routes/admin.login.tsx",
  "routes.txt",
];

for (const file of files) {
  try {
    fs.unlinkSync(path.join(__dirname, file));
    console.log("✅ Deleted:", file);
  } catch (err) {
    console.error("❌ Failed to delete:", file, err.message);
  }
}
