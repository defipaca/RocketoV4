import { supabase } from "@rocketo/data/client";

export interface StorageService {
  uploadFile(file: File, path: string): Promise<string>;
  deleteFile(path: string): Promise<void>;
  getPublicUrl(path: string): string;
}

class SupabaseStorageService implements StorageService {
  private bucketName = 'quest-proofs'; // Dedicated bucket for quest proof screenshots

  async uploadFile(file: File, path: string): Promise<string> {
    try {
      console.log(`Uploading file to Supabase Storage:`, {
        bucket: this.bucketName,
        path: path,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      });
      
      // Try to upload to quest-proofs bucket first, fallback to project-logos if it doesn't exist
      let bucketToUse = this.bucketName;
      let { data, error } = await supabase.storage
        .from(bucketToUse)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true // Allow overwriting existing files
        });

      // If quest-proofs bucket doesn't exist, fallback to project-logos
      if (error && error.message.includes('not found')) {
        console.log('quest-proofs bucket not found, falling back to project-logos bucket');
        bucketToUse = 'project-logos';
        const fallbackResult = await supabase.storage
          .from(bucketToUse)
          .upload(path, file, {
            cacheControl: '3600',
            upsert: true
          });
        data = fallbackResult.data;
        error = fallbackResult.error;
      }

      if (error) {
        console.error('Supabase storage upload error:', error);
        throw new Error(`Upload failed: ${error.message}`);
      }

      if (!data) {
        throw new Error('Upload failed: No data returned');
      }

      console.log('Upload data received:', data);

      // Get the public URL for the uploaded file using the bucket we actually used
      const { data: urlData } = supabase.storage
        .from(bucketToUse)
        .getPublicUrl(path);

      console.log(`File uploaded successfully:`, {
        publicUrl: urlData.publicUrl,
        path: path,
        bucket: bucketToUse
      });
      
      return urlData.publicUrl;

    } catch (error) {
      console.error('Storage upload error:', error);
      throw error;
    }
  }

  async deleteFile(path: string): Promise<void> {
    try {
      const { error } = await supabase.storage
        .from(this.bucketName)
        .remove([path]);

      if (error) {
        console.error('Supabase storage delete error:', error);
        throw new Error(`Delete failed: ${error.message}`);
      }

      console.log(`File deleted successfully: ${path}`);
    } catch (error) {
      console.error('Storage delete error:', error);
      throw error;
    }
  }

  getPublicUrl(path: string): string {
    const { data } = supabase.storage
      .from(this.bucketName)
      .getPublicUrl(path);
    
    return data.publicUrl;
  }
}

export const storageService = new SupabaseStorageService();