const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const db = require('../config/database');
const ExcelJS = require('exceljs');
const ApiResponse = require('../utils/responses');

const router = express.Router();

// Get summary statistics
router.get('/summary', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const totalRegistrations = await db('registrations').count('* as count').first();
    
    const byStatus = await db('registrations')
      .select('status')
      .count('* as count')
      .groupBy('status');

    const byProgram = await db('registrations')
      .select('applied_program')
      .count('* as count')
      .groupBy('applied_program');

    const totalSessions = await db('sessions').count('* as count').first();

    return ApiResponse.success(res, {
      total_registrations: parseInt(totalRegistrations.count),
      by_status: byStatus,
      by_program: byProgram,
      total_sessions: parseInt(totalSessions.count),
    });
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Export registrations
router.get('/registrations/export', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const { format = 'xlsx' } = req.query;

    const registrations = await db('registrations')
      .join('students', 'registrations.student_id', 'students.id')
      .join('users', 'students.user_id', 'users.id')
      .select(
        'registrations.registration_no',
        'users.name',
        'users.email',
        'students.nisn',
        'students.school_name',
        'students.major',
        'registrations.applied_program',
        'registrations.status',
        'registrations.submitted_at'
      );

    if (format === 'csv') {
      const csv = [
        ['Registration No', 'Name', 'Email', 'NISN', 'School', 'Major', 'Program', 'Status', 'Submitted'],
        ...registrations.map(r => [
          r.registration_no,
          r.name,
          r.email,
          r.nisn,
          r.school_name,
          r.major,
          r.applied_program,
          r.status,
          r.submitted_at,
        ]),
      ].map(row => row.join(',')).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=registrations.csv');
      return res.send(csv);
    }

    // Excel export
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Registrations');

    worksheet.columns = [
      { header: 'Registration No', key: 'registration_no', width: 20 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'NISN', key: 'nisn', width: 15 },
      { header: 'School', key: 'school_name', width: 30 },
      { header: 'Major', key: 'major', width: 20 },
      { header: 'Program', key: 'applied_program', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Submitted', key: 'submitted_at', width: 20 },
    ];

    worksheet.addRows(registrations);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=registrations.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

module.exports = router;