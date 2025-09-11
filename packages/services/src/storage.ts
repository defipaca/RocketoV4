import { supabase } from "@rocketo/data/client";

export interface StorageService {
  uploadFile(file: File, path: string): Promise<string>;
  deleteFile(path: string): Promise<void>;
  getPublicUrl(path: string): string;
}

class SupabaseStorageService implements StorageService {
  private bucketName = 'project-logos'; // Using existing public bucket

  async uploadFile(file: File, path: string): Promise<string> {
    try {
      console.log(`Uploading file to Supabase Storage:`, {
        bucket: this.bucketName,
        path: path,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      });
      
      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from(this.bucketName)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true // Allow overwriting existing files
        });

      if (error) {
        console.error('Supabase storage upload error:', error);
        throw new Error(`Upload failed: ${error.message}`);
      }

      if (!data) {
        throw new Error('Upload failed: No data returned');
      }

      console.log('Upload data received:', data);

      // Get the public URL for the uploaded file
      const { data: urlData } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(path);

      console.log(`File uploaded successfully:`, {
        publicUrl: urlData.publicUrl,
        path: path,
        bucket: this.bucketName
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