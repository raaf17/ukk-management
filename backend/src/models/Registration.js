const db = require('../config/database');

class Registration {
  static async findById(id) {
    return db('registrations')
      .where({ id })
      .first();
  }

  static async create(registrationData) {
    const [registration] = await db('registrations')
      .insert(registrationData)
      .returning('*');
    return registration;
  }

  static async update(id, registrationData) {
    await db('registrations')
      .where({ id })
      .update({ ...registrationData, updated_at: new Date() });
    return this.findById(id);
  }

  static async findByStudentId(studentId) {
    return db('registrations')
      .where({ student_id: studentId })
      .orderBy('created_at', 'desc');
  }

  static async findWithDetails(id) {
    return db('registrations')
      .join('students', 'registrations.student_id', 'students.id')
      .join('users', 'students.user_id', 'users.id')
      .leftJoin('users as processor', 'registrations.processed_by', 'processor.id')
      .where('registrations.id', id)
      .select(
        'registrations.*',
        'users.name',
        'users.email',
        'users.phone',
        'students.nisn',
        'students.school_name',
        'students.major',
        'students.birth_date',
        'students.address',
        'processor.name as processed_by_name'
      )
      .first();
  }

  static async countByStatus() {
    return db('registrations')
      .select('status')
      .count('* as count')
      .groupBy('status');
  }

  static async getRecentRegistrations(limit = 10) {
    return db('registrations')
      .join('students', 'registrations.student_id', 'students.id')
      .join('users', 'students.user_id', 'users.id')
      .select(
        'registrations.*',
        'users.name',
        'students.school_name'
      )
      .orderBy('registrations.submitted_at', 'desc')
      .limit(limit);
  }
}

module.exports = Registration;