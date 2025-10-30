// Script to set up the quest-proofs storage bucket
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";
const supabase = createClient(supabaseUrl, supabaseKey);

async function setupStorageBucket() {
  console.log("🚀 Setting up quest-proofs storage bucket...\n");

  try {
    // Step 1: Check existing buckets
    console.log("📋 Step 1: Checking existing buckets...");
    const { data: buckets, error: bucketsError } =
      await supabase.storage.listBuckets();

    if (bucketsError) {
      console.error("❌ Error fetching buckets:", bucketsError);
      return;
    }

    console.log(`📝 Found ${buckets.length} existing buckets:`);
    buckets.forEach((bucket, index) => {
      console.log(`  ${index + 1}. ${bucket.name} (public: ${bucket.public})`);
    });

    // Step 2: Check if quest-proofs bucket exists
    const questProofsBucket = buckets.find(
      (bucket) => bucket.name === "quest-proofs"
    );

    if (questProofsBucket) {
      console.log("\n✅ quest-proofs bucket already exists!");
      console.log(`📁 Bucket details:`);
      console.log(`  - Public: ${questProofsBucket.public}`);
      console.log(
        `  - File size limit: ${questProofsBucket.file_size_limit} bytes`
      );
      console.log(
        `  - Allowed MIME types: ${questProofsBucket.allowed_mime_types?.join(
          ", "
        )}`
      );
    } else {
      console.log("\n❌ quest-proofs bucket not found");
      console.log(
        "💡 You need to create this bucket manually in Supabase dashboard:"
      );
      console.log("   1. Go to https://supabase.com/dashboard");
      console.log("   2. Select your project");
      console.log("   3. Go to Storage section");
      console.log("   4. Click 'Create a new bucket'");
      console.log("   5. Name: 'quest-proofs'");
      console.log("   6. Make it public: Yes");
      console.log("   7. File size limit: 10MB");
      console.log(
        "   8. Allowed MIME types: image/jpeg, image/png, image/gif, image/webp"
      );
      console.log("   9. Click 'Create bucket'");
      return;
    }

    // Step 3: Test upload to existing bucket
    console.log("\n📋 Step 3: Testing upload to quest-proofs bucket...");
    const testContent = "Test file for quest proof upload";
    const testFile = new Blob([testContent], { type: "text/plain" });
    const testFileName = `test_proof_${Date.now()}.txt`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("quest-proofs")
      .upload(testFileName, testFile, {
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      console.error("❌ Upload test failed:", uploadError);
      console.log("\n💡 This indicates RLS policy issues. You need to:");
      console.log(
        "   1. Go to Supabase dashboard > Storage > quest-proofs bucket"
      );
      console.log("   2. Go to 'Policies' tab");
      console.log("   3. Add these policies:");
      console.log("      - SELECT policy: Allow public read access");
      console.log("      - INSERT policy: Allow public upload");
      console.log("      - UPDATE policy: Allow public update");
      console.log("      - DELETE policy: Allow public delete");
    } else {
      console.log("✅ Upload test successful!");
      console.log(`📁 Uploaded to: ${uploadData.path}`);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("quest-proofs")
        .getPublicUrl(uploadData.path);

      console.log(`🔗 Public URL: ${urlData.publicUrl}`);

      // Clean up test file
      const { error: deleteError } = await supabase.storage
        .from("quest-proofs")
        .remove([uploadData.path]);

      if (deleteError) {
        console.warn("⚠️ Could not delete test file:", deleteError);
      } else {
        console.log("✅ Test file cleaned up");
      }
    }

    // Step 4: Check if we can use project-logos as fallback
    console.log("\n📋 Step 4: Checking project-logos bucket as fallback...");
    const projectLogosBucket = buckets.find(
      (bucket) => bucket.name === "project-logos"
    );

    if (projectLogosBucket) {
      console.log("✅ project-logos bucket exists - can be used as fallback");

      // Test upload to project-logos
      const { data: fallbackUploadData, error: fallbackUploadError } =
        await supabase.storage
          .from("project-logos")
          .upload(`proofs/test_proof_${Date.now()}.txt`, testFile, {
            cacheControl: "3600",
            upsert: true,
          });

      if (fallbackUploadError) {
        console.error("❌ Fallback upload failed:", fallbackUploadError);
      } else {
        console.log("✅ Fallback upload successful!");
        console.log(`📁 Uploaded to: ${fallbackUploadData.path}`);

        // Clean up
        const { error: fallbackDeleteError } = await supabase.storage
          .from("project-logos")
          .remove([fallbackUploadData.path]);

        if (!fallbackDeleteError) {
          console.log("✅ Fallback test file cleaned up");
        }
      }
    } else {
      console.log("❌ project-logos bucket not found either");
    }

    console.log("\n✅ Storage bucket setup check completed!");
  } catch (error) {
    console.error("❌ Setup failed with error:", error);
  }
}

// Run the setup
setupStorageBucket();
