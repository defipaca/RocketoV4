// Test script to verify storage upload works
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTA2MDYsImV4cCI6MjA3MTk2NjYwNn0.0UL7nvUwtTDlNT5N37H9QeZzvzTQ37Yc_OWTX_SEO-o";
const supabase = createClient(supabaseUrl, supabaseKey);

async function testStorageUpload() {
  console.log("📁 Testing Storage Upload...\n");

  try {
    // Step 1: Check if quest-proofs bucket exists
    console.log("📋 Step 1: Checking quest-proofs bucket...");
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error("❌ Error fetching buckets:", bucketsError);
      return;
    }

    const questProofsBucket = buckets.find(bucket => bucket.name === 'quest-proofs');
    if (questProofsBucket) {
      console.log("✅ quest-proofs bucket exists:");
      console.log(`  - Public: ${questProofsBucket.public}`);
      console.log(`  - File size limit: ${questProofsBucket.file_size_limit} bytes`);
      console.log(`  - Allowed MIME types: ${questProofsBucket.allowed_mime_types?.join(', ')}`);
    } else {
      console.log("❌ quest-proofs bucket not found");
      return;
    }

    // Step 2: Create a test file
    console.log("\n📋 Step 2: Creating test file...");
    const testContent = "This is a test file for quest proof upload";
    const testFile = new Blob([testContent], { type: 'text/plain' });
    const testFileName = `test_proof_${Date.now()}.txt`;
    
    console.log(`📝 Test file: ${testFileName}`);

    // Step 3: Try to upload the test file
    console.log("\n📋 Step 3: Testing file upload...");
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('quest-proofs')
      .upload(testFileName, testFile, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadError) {
      console.error("❌ Upload failed:", uploadError);
      console.log("💡 This indicates RLS policy issues");
    } else {
      console.log("✅ Upload successful!");
      console.log(`📁 Uploaded to: ${uploadData.path}`);
      
      // Step 4: Get public URL
      console.log("\n📋 Step 4: Getting public URL...");
      const { data: urlData } = supabase.storage
        .from('quest-proofs')
        .getPublicUrl(uploadData.path);
      
      console.log(`🔗 Public URL: ${urlData.publicUrl}`);
      
      // Step 5: Test file download
      console.log("\n📋 Step 5: Testing file download...");
      const { data: downloadData, error: downloadError } = await supabase.storage
        .from('quest-proofs')
        .download(uploadData.path);
      
      if (downloadError) {
        console.error("❌ Download failed:", downloadError);
      } else {
        console.log("✅ Download successful!");
        console.log(`📄 File size: ${downloadData.size} bytes`);
      }
      
      // Step 6: Clean up test file
      console.log("\n📋 Step 6: Cleaning up test file...");
      const { error: deleteError } = await supabase.storage
        .from('quest-proofs')
        .remove([uploadData.path]);
      
      if (deleteError) {
        console.warn("⚠️ Could not delete test file:", deleteError);
      } else {
        console.log("✅ Test file cleaned up");
      }
    }

    // Step 7: Check storage policies
    console.log("\n📋 Step 7: Checking storage policies...");
    const { data: policies, error: policiesError } = await supabase
      .from('pg_policies')
      .select('*')
      .eq('tablename', 'objects')
      .eq('schemaname', 'storage');

    if (policiesError) {
      console.log("⚠️ Could not check policies (may need admin access)");
    } else {
      console.log(`📝 Found ${policies?.length || 0} storage policies:`);
      policies?.forEach((policy, index) => {
        console.log(`  ${index + 1}. ${policy.policyname} (${policy.cmd})`);
      });
    }

    console.log("\n✅ Storage upload test completed!");

  } catch (error) {
    console.error("❌ Test failed with error:", error);
  }
}

// Run the test
testStorageUpload();
