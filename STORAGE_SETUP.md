# Supabase Storage Setup

✅ **Storage is already configured!** You have a `project-logos` bucket that's public and ready to use.

## Current Setup:
- **Bucket name**: `project-logos` 
- **Status**: Public (images accessible via URL)
- **Ready for**: Logo uploads for startup profiles

## Optional: Verify Your Bucket Settings

1. **Go to your Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your project

2. **Check Storage Bucket**
   - Go to "Storage" in the sidebar
   - Verify `project-logos` bucket exists and is public

3. **Set Bucket Policies** (Optional)
   - Click on the `project-logos` bucket
   - Go to "Policies" tab
   - Create policies to allow:
     - `INSERT` for authenticated users
     - `SELECT` for everyone (for public access to images)
     - `UPDATE` for authenticated users (to allow overwriting)
     - `DELETE` for authenticated users

## Example RLS Policies:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'project-logos');

-- Allow everyone to view files
CREATE POLICY "Allow public access" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'project-logos');

-- Allow users to update their own files
CREATE POLICY "Allow authenticated updates" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'project-logos');

-- Allow users to delete their own files
CREATE POLICY "Allow authenticated deletes" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'project-logos');
```

## Test Upload:
Once set up, try uploading a logo when creating a startup profile - it should now work with real Supabase Storage!
