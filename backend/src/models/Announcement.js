const db = require('../config/database');

class Announcement {
  static async findById(id) {
    return db('announcements').where({ id }).first();
  }

  static async create(announcementData) {
    const [announcement] = await db('announcements')
      .insert(announcementData)
      .returning('*');
    return announcement;
  }

  static async update(id, announcementData) {
    await db('announcements')
      .where({ id })
      .update({ ...announcementData, updated_at: new Date() });
    return this.findById(id);
  }

  static async delete(id) {
    return db('announcements').where({ id }).delete();
  }

  static async findPublished() {
    return db('announcements')
      .join('users', 'announcements.created_by', 'users.id')
      .where('announcements.is_published', true)
      .select('announcements.*', 'users.name as created_by_name')
      .orderBy('announcements.published_at', 'desc');
  }

  static async findAll() {
    return db('announcements')
      .join('users', 'announcements.created_by', 'users.id')
      .select('announcements.*', 'users.name as created_by_name')
      .orderBy('announcements.created_at', 'desc');
  }
}

module.exports = Announcement;