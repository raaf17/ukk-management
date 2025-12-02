const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

exports.seed = async function(knex) {
  // Clean existing data
  await knex('audit_logs').del();
  await knex('schedules').del();
  await knex('files').del();
  await knex('announcements').del();
  await knex('sessions').del();
  await knex('rooms').del();
  await knex('registrations').del();
  await knex('students').del();
  await knex('refresh_tokens').del();
  await knex('users').del();

  const passwordHash = await bcrypt.hash('password123', 12);

  // Create admin user
  const [admin] = await knex('users').insert({
    email: 'admin@ukk.test',
    password_hash: passwordHash,
    name: 'System Administrator',
    role: 'admin',
    phone: '081234567890',
  }).returning('*');

  // Create committee users
  const committeeUsers = await knex('users').insert([
    {
      email: 'committee1@ukk.test',
      password_hash: passwordHash,
      name: 'Budi Santoso',
      role: 'committee',
      phone: '081234567891',
    },
    {
      email: 'committee2@ukk.test',
      password_hash: passwordHash,
      name: 'Siti Nurhaliza',
      role: 'committee',
      phone: '081234567892',
    },
  ]).returning('*');

  // Create student users and profiles
  const schools = ['SMK Negeri 1 Jakarta', 'SMK Negeri 2 Bandung', 'SMK Negeri 3 Surabaya'];
  const majors = ['Rekayasa Perangkat Lunak', 'Teknik Komputer dan Jaringan', 'Multimedia'];
  const programs = ['Web Development', 'Mobile Development', 'Network Administration', 'Graphic Design'];

  for (let i = 1; i <= 30; i++) {
    const [user] = await knex('users').insert({
      email: `student${i}@test.com`,
      password_hash: passwordHash,
      name: `Student ${i}`,
      role: 'student',
      phone: `0812345678${String(i).padStart(2, '0')}`,
    }).returning('*');

    const [student] = await knex('students').insert({
      user_id: user.id,
      nisn: `12345678${String(i).padStart(2, '0')}`,
      school_name: schools[i % schools.length],
      major: majors[i % majors.length],
      birth_date: new Date(2005, (i % 12), (i % 28) + 1),
      address: `Jl. Student ${i}, Jakarta`,
    }).returning('*');

    const statuses = ['pending', 'verified', 'approved'];
    const status = i <= 10 ? 'pending' : i <= 20 ? 'verified' : 'approved';

    await knex('registrations').insert({
      student_id: student.id,
      registration_no: `REG-2024-${String(i).padStart(4, '0')}`,
      applied_program: programs[i % programs.length],
      status: status,
      submitted_at: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000),
      verified_at: status !== 'pending' ? new Date() : null,
      processed_by: status !== 'pending' ? committeeUsers[0].id : null,
    });
  }

  // Create rooms
  const rooms = await knex('rooms').insert([
    {
      name: 'Lab Komputer 1',
      location: 'Gedung A Lt. 2',
      capacity: 30,
      notes: 'Lab utama dengan 30 komputer',
    },
    {
      name: 'Lab Komputer 2',
      location: 'Gedung A Lt. 3',
      capacity: 25,
      notes: 'Lab cadangan',
    },
    {
      name: 'Ruang Multimedia',
      location: 'Gedung B Lt. 1',
      capacity: 20,
      notes: 'Dilengkapi peralatan multimedia',
    },
  ]).returning('*');

  // Create sessions
  const sessions = await knex('sessions').insert([
    {
      name: 'Sesi 1 - Web Development',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      start_time: '08:00:00',
      end_time: '12:00:00',
      room_id: rooms[0].id,
      capacity: 30,
      notes: 'Ujian Web Development',
      created_by: admin.id,
    },
    {
      name: 'Sesi 2 - Mobile Development',
      date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      start_time: '08:00:00',
      end_time: '12:00:00',
      room_id: rooms[1].id,
      capacity: 25,
      notes: 'Ujian Mobile Development',
      created_by: admin.id,
    },
  ]).returning('*');

  // Create announcements
  await knex('announcements').insert([
    {
      title: 'Selamat Datang di Sistem UKK 2024',
      body: 'Selamat datang di sistem manajemen UKK. Silakan lengkapi data registrasi Anda.',
      is_published: true,
      published_at: new Date(),
      created_by: admin.id,
    },
    {
      title: 'Jadwal Ujian Telah Tersedia',
      body: 'Jadwal ujian untuk semua program telah tersedia. Silakan cek dashboard Anda.',
      is_published: true,
      published_at: new Date(),
      created_by: admin.id,
    },
  ]);

  console.log('Seed data created successfully!');
  console.log('Admin: admin@ukk.test / password123');
  console.log('Committee: committee1@ukk.test / password123');
  console.log('Student: student1@test.com - student30@test.com / password123');
};
