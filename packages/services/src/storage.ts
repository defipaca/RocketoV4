export interface StorageService {
  uploadFile(file: File, path: string): Promise<string>;
  deleteFile(path: string): Promise<void>;
  getPublicUrl(path: string): string;
}

class SupabaseStorageService implements StorageService {
  async uploadFile(file: File, path: string): Promise<string> {
    // Placeholder implementation
    // In a real app, this would upload to Supabase Storage
    return `https://example.com/uploads/${path}`;
  }

  async deleteFile(path: string): Promise<void> {
    // Placeholder implementation
  }

  getPublicUrl(path: string): string {
    return `https://example.com/uploads/${path}`;
  }
}

export const storageService = new SupabaseStorageService();