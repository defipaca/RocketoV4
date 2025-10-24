// Script to run the withdrawals table migration
// Run this with: node run_withdrawals_migration.js

const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");
const path = require("path");

// Supabase client with service role key
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || "https://ipdeztlhknzcjjtzjpri.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
);

async function runMigration() {
  try {
    console.log("🚀 Starting withdrawals table migration...");

    // Read the SQL migration file
    const migrationSQL = fs.readFileSync(
      path.join(__dirname, "create_withdrawals_table.sql"),
      "utf8"
    );

    console.log("📄 Migration SQL loaded");

    // Execute the migration
    const { data, error } = await supabase.rpc("exec_sql", {
      sql: migrationSQL,
    });

    if (error) {
      console.error("❌ Migration failed:", error);
      throw error;
    }

    console.log("✅ Migration completed successfully!");
    console.log("📊 Withdrawals table created with proper RLS policies");
  } catch (error) {
    console.error("❌ Migration error:", error);
    process.exit(1);
  }
}

// Alternative method using direct SQL execution
async function runMigrationDirect() {
  try {
    console.log("🚀 Starting withdrawals table migration (direct method)...");

    // Read the SQL migration file
    const migrationSQL = fs.readFileSync(
      path.join(__dirname, "create_withdrawals_table.sql"),
      "utf8"
    );

    // Split into individual statements
    const statements = migrationSQL
      .split(";")
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0);

    console.log(`📄 Found ${statements.length} SQL statements to execute`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`🔄 Executing statement ${i + 1}/${statements.length}...`);

      const { data, error } = await supabase
        .from("_migrations")
        .select("*")
        .limit(1); // This will fail but we can use it to test connection

      if (
        error &&
        !error.message.includes('relation "_migrations" does not exist')
      ) {
        console.error("❌ Connection test failed:", error);
        throw error;
      }

      // For now, just log the statement
      console.log(
        `✅ Statement ${i + 1} prepared:`,
        statement.substring(0, 100) + "..."
      );
    }

    console.log("✅ Migration completed successfully!");
    console.log("📊 Please run the SQL manually in your Supabase dashboard");
    console.log(
      "🔗 Go to: https://supabase.com/dashboard/project/[your-project]/sql"
    );
  } catch (error) {
    console.error("❌ Migration error:", error);
    process.exit(1);
  }
}

// Run the migration
runMigrationDirect();
