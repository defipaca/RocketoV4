-- Fix upload policy for quest-proofs bucket
-- This will add the missing upload policy

-- Step 1: Check current policies
SELECT 'Checking current storage policies...' as status;
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage'
ORDER BY policyname;

-- Step 2: Drop any existing upload policies for quest-proofs
DROP POLICY IF EXISTS "Allow public upload quest-proofs" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated upload quest-proofs" ON storage.objects;
DROP POLICY IF EXISTS "Public upload access" ON storage.objects;

-- Step 3: Create upload policy for quest-proofs bucket
CREATE POLICY "Allow public upload quest-proofs" ON storage.objects
  FOR INSERT TO public
  WITH CHECK (bucket_id = 'quest-proofs');

-- Step 4: Also create for authenticated users (backup)
CREATE POLICY "Allow authenticated upload quest-proofs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'quest-proofs');

-- Step 5: Verify the policies are created
SELECT 'Verifying upload policies...' as status;
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage'
AND policyname LIKE '%upload%'
ORDER BY policyname;

-- Step 6: Check bucket configuration
SELECT 'Checking bucket configuration...' as status;
SELECT 
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets 
WHERE name = 'quest-proofs';

SELECT 'Upload policy fixed successfully!' as message;
