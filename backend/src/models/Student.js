const db = require('../config/database');

class Student {
  static async findById(id) {
    return db('students')
      .where({ id })
      .first();
  }

  static async findByUserId(userId) {
    return db('students')
      .where({ user_id: userId })
      .first();
  }

  static async create(studentData) {
    const [student] = await db('students')
      .insert(studentData)
      .returning('*');
    return student;
  }

  static async update(id, studentData) {
    await db('students')
      .where({ id })
      .update({ ...studentData, updated_at: new Date() });
    return this.findById(id);
  }

  static async getWithUser(studentId) {
    return db('students')
      .join('users', 'students.user_id', 'users.id')
      .where('students.id', studentId)
      .select('students.*', 'users.name', 'users.email', 'users.phone')
      .first();
  }
}

module.exports = Student;