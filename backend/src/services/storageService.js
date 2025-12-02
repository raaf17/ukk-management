const fs = require('fs').promises;
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const admin = require('firebase-admin');

class StorageService {
  constructor() {
    this.provider = process.env.STORAGE_PROVIDER || 'local';
    this.initializeProvider();
  }

  initializeProvider() {
    if (this.provider === 'supabase') {
      this.supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_KEY
      );
    } else if (this.provider === 'firebase') {
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          }),
          storageBucket: process.env.FIREBASE_BUCKET,
        });
      }
      this.bucket = admin.storage().bucket();
    }
  }

  async uploadFile(file, options = {}) {
    switch (this.provider) {
      case 'local':
        return this.uploadLocal(file, options);
      case 'supabase':
        return this.uploadSupabase(file, options);
      case 'firebase':
        return this.uploadFirebase(file, options);
      default:
        throw new Error(`Unsupported storage provider: ${this.provider}`);
    }
  }

  async uploadLocal(file, options) {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    
    const relativePath = path.join(year.toString(), month);
    const fullPath = path.join(uploadDir, relativePath);
    
    await fs.mkdir(fullPath, { recursive: true });
    
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(fullPath, filename);
    
    await fs.writeFile(filepath, file.buffer);
    
    return {
      filename,
      path: path.join(relativePath, filename),
      url: `/uploads/${relativePath}/${filename}`,
      provider: 'local',
    };
  }

  async uploadSupabase(file, options) {
    const filename = `${Date.now()}-${file.originalname}`;
    const { data, error } = await this.supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .upload(filename, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) throw error;

    const { data: urlData } = this.supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .getPublicUrl(filename);

    return {
      filename,
      path: data.path,
      url: urlData.publicUrl,
      provider: 'supabase',
    };
  }

  async uploadFirebase(file, options) {
    const filename = `${Date.now()}-${file.originalname}`;
    const blob = this.bucket.file(filename);
    
    await blob.save(file.buffer, {
      metadata: { contentType: file.mimetype },
    });

    await blob.makePublic();
    
    const url = `https://storage.googleapis.com/${this.bucket.name}/${filename}`;

    return {
      filename,
      path: filename,
      url,
      provider: 'firebase',
    };
  }

  async deleteFile(pathOrUrl, provider) {
    switch (provider) {
      case 'local':
        await fs.unlink(path.join(process.env.UPLOAD_DIR, pathOrUrl));
        break;
      case 'supabase':
        await this.supabase.storage
          .from(process.env.SUPABASE_BUCKET)
          .remove([pathOrUrl]);
        break;
      case 'firebase':
        await this.bucket.file(pathOrUrl).delete();
        break;
    }
  }
}

module.exports = new StorageService();