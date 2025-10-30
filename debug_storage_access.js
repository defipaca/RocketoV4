// Debug script to check storage access
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";
const supabase = createClient(supabaseUrl, supabaseKey);

async function debugStorageAccess() {
  console.log("🔍 Debugging Storage Access...\n");

  try {
    // Step 1: Test basic connection
    console.log("📋 Step 1: Testing basic connection...");
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.log("⚠️ Auth error (this is normal for anon key):", authError.message);
    } else {
      console.log("✅ Auth working, user:", user?.id || "anonymous");
    }

    // Step 2: Test storage list buckets
    console.log("\n📋 Step 2: Testing storage list buckets...");
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error("❌ Buckets error:", bucketsError);
      console.log("💡 This might be due to RLS policies or API key permissions");
    } else {
      console.log(`✅ Found ${buckets.length} buckets:`);
      buckets.forEach((bucket, index) => {
        console.log(`  ${index + 1}. ${bucket.name} (public: ${bucket.public})`);
      });
    }

    // Step 3: Try to access quest-proofs bucket directly
    console.log("\n📋 Step 3: Testing quest-proofs bucket access...");
    const { data: questProofsFiles, error: questProofsError } = await supabase.storage
      .from('quest-proofs')
      .list('', { limit: 10 });

    if (questProofsError) {
      console.error("❌ quest-proofs access error:", questProofsError);
      
      if (questProofsError.message.includes('not found')) {
        console.log("💡 Bucket doesn't exist or not accessible");
      } else if (questProofsError.message.includes('permission')) {
        console.log("💡 Permission issue - check RLS policies");
      }
    } else {
      console.log(`✅ quest-proofs bucket accessible! Found ${questProofsFiles.length} files:`);
      questProofsFiles.forEach((file, index) => {
        console.log(`  ${index + 1}. ${file.name} (${file.metadata?.size || 'unknown size'} bytes)`);
      });
    }

    // Step 4: Try to upload a test file
    console.log("\n📋 Step 4: Testing file upload...");
    const testContent = "Test file for debugging";
    const testFile = new Blob([testContent], { type: "text/plain" });
    const testFileName = `debug_test_${Date.now()}.txt`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('quest-proofs')
      .upload(testFileName, testFile, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadError) {
      console.error("❌ Upload error:", uploadError);
      
      if (uploadError.message.includes('not found')) {
        console.log("💡 Bucket doesn't exist");
      } else if (uploadError.message.includes('policy')) {
        console.log("💡 RLS policy issue - need to add upload policy");
      } else if (uploadError.message.includes('permission')) {
        console.log("💡 Permission issue");
      }
    } else {
      console.log("✅ Upload successful!");
      console.log(`📁 Uploaded to: ${uploadData.path}`);
      
      // Get public URL
      const { data: urlData } = supabase.storage
        .from('quest-proofs')
        .getPublicUrl(uploadData.path);
      
      console.log(`🔗 Public URL: ${urlData.publicUrl}`);
      
      // Clean up
      const { error: deleteError } = await supabase.storage
        .from('quest-proofs')
        .remove([uploadData.path]);
      
      if (deleteError) {
        console.warn("⚠️ Could not delete test file:", deleteError);
      } else {
        console.log("✅ Test file cleaned up");
      }
    }

    // Step 5: Check API key permissions
    console.log("\n📋 Step 5: Checking API key info...");
    console.log("🔑 Using API key:", supabaseKey.substring(0, 20) + "...");
    console.log("🌐 Supabase URL:", supabaseUrl);

    console.log("\n✅ Storage access debug completed!");

  } catch (error) {
    console.error("❌ Debug failed with error:", error);
  }
}

// Run the debug
debugStorageAccess();
