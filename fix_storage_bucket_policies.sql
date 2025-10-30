-- Fix storage bucket RLS policies for quest-proofs
-- This addresses the "new row violates row-level security policy" error when uploading files

-- Step 1: Check if the quest-proofs bucket exists
SELECT 'Checking quest-proofs bucket...' as status;
SELECT name, public, file_size_limit, allowed_mime_types
FROM storage.buckets 
WHERE name = 'quest-proofs';

-- Step 2: Create the quest-proofs bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'quest-proofs',
  'quest-proofs', 
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Step 3: Drop existing policies for quest-proofs bucket
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read quest-proofs" ON storage.objects;
DROP POLICY IF EXISTS "Allow public upload quest-proofs" ON storage.objects;

-- Step 4: Create new RLS policies for quest-proofs bucket
-- Allow public read access to all files in quest-proofs bucket
CREATE POLICY "Allow public read quest-proofs" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'quest-proofs');

-- Allow public upload to quest-proofs bucket (for quest proof submissions)
CREATE POLICY "Allow public upload quest-proofs" ON storage.objects
  FOR INSERT TO public
  WITH CHECK (bucket_id = 'quest-proofs');

-- Allow public update to quest-proofs bucket (for file updates)
CREATE POLICY "Allow public update quest-proofs" ON storage.objects
  FOR UPDATE TO public
  USING (bucket_id = 'quest-proofs')
  WITH CHECK (bucket_id = 'quest-proofs');

-- Allow public delete to quest-proofs bucket (for file cleanup)
CREATE POLICY "Allow public delete quest-proofs" ON storage.objects
  FOR DELETE TO public
  USING (bucket_id = 'quest-proofs');

-- Step 5: Also create policies for authenticated users (backup)
CREATE POLICY "Allow authenticated read quest-proofs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'quest-proofs');

CREATE POLICY "Allow authenticated upload quest-proofs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'quest-proofs');

CREATE POLICY "Allow authenticated update quest-proofs" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'quest-proofs')
  WITH CHECK (bucket_id = 'quest-proofs');

CREATE POLICY "Allow authenticated delete quest-proofs" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'quest-proofs');

-- Step 6: Verify the policies are created
SELECT 'Verifying storage policies...' as status;
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage'
ORDER BY policyname;

-- Step 7: Test the bucket configuration
SELECT 'Testing bucket configuration...' as status;
SELECT 
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets 
WHERE name = 'quest-proofs';

-- Step 8: Check if RLS is enabled on storage.objects
SELECT 'Checking RLS status...' as status;
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'storage' AND tablename = 'objects';

SELECT 'Storage bucket policies fixed successfully!' as message;
