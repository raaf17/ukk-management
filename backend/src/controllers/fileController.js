const storageService = require('../services/storageService');
const db = require('../config/database');
const ApiResponse = require('../utils/responses');
const logger = require('../utils/logger');

class FileController {
  async upload(req, res) {
    try {
      if (!req.file) {
        return ApiResponse.error(res, 'No file uploaded', 400);
      }

      const { registrationId } = req.body;

      // Verify registration exists and belongs to user (for students)
      if (req.user.role === 'student') {
        const registration = await db('registrations')
          .join('students', 'registrations.student_id', 'students.id')
          .where('registrations.id', registrationId)
          .where('students.user_id', req.user.id)
          .first();

        if (!registration) {
          return ApiResponse.error(res, 'Registration not found or access denied', 403);
        }
      }

      const uploadResult = await storageService.uploadFile(req.file);

      const [file] = await db('files')
        .insert({
          registration_id: registrationId,
          user_id: req.user.id,
          filename: uploadResult.filename,
          original_name: req.file.originalname,
          mime_type: req.file.mimetype,
          size: req.file.size,
          storage_provider: uploadResult.provider,
          path_or_url: uploadResult.url,
        })
        .returning('*');

      logger.info(`File uploaded: ${file.id} by user ${req.user.id}`);
      return ApiResponse.success(res, file, 'File uploaded successfully', 201);
    } catch (error) {
      logger.error('File upload error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }

  async getFile(req, res) {
    try {
      const { id } = req.params;

      const file = await db('files')
        .where('id', id)
        .first();

      if (!file) {
        return ApiResponse.error(res, 'File not found', 404);
      }

      // For local files, serve directly
      if (file.storage_provider === 'local') {
        return res.sendFile(path.resolve(file.path_or_url));
      }

      // For cloud storage, redirect to URL
      return res.redirect(file.path_or_url);
    } catch (error) {
      logger.error('Get file error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }
}

module.exports = new FileController();