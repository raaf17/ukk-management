const db = require('../config/database');

class Session {
  static async findById(id) {
    return db('sessions')
      .where({ id })
      .first();
  }

  static async create(sessionData) {
    const [session] = await db('sessions')
      .insert(sessionData)
      .returning('*');
    return session;
  }

  static async update(id, sessionData) {
    await db('sessions')
      .where({ id })
      .update({ ...sessionData, updated_at: new Date() });
    return this.findById(id);
  }

  static async delete(id) {
    return db('sessions').where({ id }).delete();
  }

  static async findWithRoom(id) {
    return db('sessions')
      .leftJoin('rooms', 'sessions.room_id', 'rooms.id')
      .where('sessions.id', id)
      .select(
        'sessions.*',
        'rooms.name as room_name',
        'rooms.location as room_location',
        'rooms.capacity as room_capacity'
      )
      .first();
  }

  static async getUpcomingSessions() {
    return db('sessions')
      .leftJoin('rooms', 'sessions.room_id', 'rooms.id')
      .where('sessions.date', '>=', new Date())
      .select('sessions.*', 'rooms.name as room_name', 'rooms.location')
      .orderBy('sessions.date', 'asc');
  }

  static async getSessionParticipants(sessionId) {
    return db('schedules')
      .join('registrations', 'schedules.registration_id', 'registrations.id')
      .join('students', 'registrations.student_id', 'students.id')
      .join('users', 'students.user_id', 'users.id')
      .where('schedules.session_id', sessionId)
      .select(
        'schedules.*',
        'users.name',
        'students.nisn',
        'students.school_name',
        'registrations.registration_no',
        'registrations.applied_program'
      )
      .orderBy('schedules.seat_no');
  }
}

module.exports = Session;