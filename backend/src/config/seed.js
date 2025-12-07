const seedVendors = async (db) => {
  const row = await db.get("SELECT COUNT(*) as count FROM vendors");
  if (row.count > 0) {
    console.log("Vendors already seeded.");
    return;
  }

  const vendors = [
    { name: "Vendor A", email: "a@example.com" },
    { name: "Vendor B", email: "b@example.com" },
    { name: "Vendor C", email: "c@example.com" },
  ];

  const insertStmt = await db.prepare(
    "INSERT INTO vendors (name, email) VALUES (?, ?)"
  );

  for (const v of vendors) {
    await insertStmt.run(v.name, v.email);
  }

  await insertStmt.finalize();

  console.log("Vendors table seeded.");
};

export default seedVendors;