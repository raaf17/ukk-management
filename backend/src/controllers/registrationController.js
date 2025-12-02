const db = require('../config/database');
const ApiResponse = require('../utils/responses');
const logger = require('../utils/logger');

class RegistrationController {
  async getAll(req, res) {
    try {
      const { status, program, school, page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      let query = db('registrations')
        .join('students', 'registrations.student_id', 'students.id')
        .join('users', 'students.user_id', 'users.id')
        .select(
          'registrations.*',
          'users.name',
          'users.email',
          'students.nisn',
          'students.school_name',
          'students.major'
        );

      if (status) query = query.where('registrations.status', status);
      if (program) query = query.where('registrations.applied_program', 'like', `%${program}%`);
      if (school) query = query.where('students.school_name', 'like', `%${school}%`);

      const total = await query.clone().count('* as count').first();
      const registrations = await query
        .orderBy('registrations.submitted_at', 'desc')
        .limit(limit)
        .offset(offset);

      return ApiResponse.success(res, {
        registrations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(total.count),
          pages: Math.ceil(total.count / limit),
        },
      });
    } catch (error) {
      logger.error('Get registrations error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;

      const registration = await db('registrations')
        .join('students', 'registrations.student_id', 'students.id')
        .join('users', 'students.user_id', 'users.id')
        .leftJoin('users as processor', 'registrations.processed_by', 'processor.id')
        .select(
          'registrations.*',
          'users.name',
          'users.email',
          'users.phone',
          'students.*',
          'processor.name as processed_by_name'
        )
        .where('registrations.id', id)
        .first();

      if (!registration) {
        return ApiResponse.error(res, 'Registration not found', 404);
      }

      // Get uploaded files
      const files = await db('files')
        .where('registration_id', id)
        .select('*');

      return ApiResponse.success(res, { ...registration, files });
    } catch (error) {
      logger.error('Get registration error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;

      const registration = await db('registrations')
        .where('id', id)
        .first();

      if (!registration) {
        return ApiResponse.error(res, 'Registration not found', 404);
      }

      const updateData = {
        status,
        verification_notes: notes,
        processed_by: req.user.id,
      };

      if (status === 'verified' || status === 'approved') {
        updateData.verified_at = new Date();
      }

      await db('registrations')
        .where('id', id)
        .update(updateData);

      // Log audit
      await db('audit_logs').insert({
        action: 'UPDATE_REGISTRATION_STATUS',
        resource_type: 'registration',
        resource_id: id,
        performed_by: req.user.id,
        meta: { old_status: registration.status, new_status: status, notes },
      });

      logger.info(`Registration ${id} status updated to ${status} by user ${req.user.id}`);
      return ApiResponse.success(res, { id, status }, 'Status updated successfully');
    } catch (error) {
      logger.error('Update registration status error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }

  async getFiles(req, res) {
    try {
      const { id } = req.params;

      const files = await db('files')
        .where('registration_id', id)
        .select('*')
        .orderBy('uploaded_at', 'desc');

      return ApiResponse.success(res, files);
    } catch (error) {
      logger.error('Get files error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }
}

module.exports = new RegistrationController();