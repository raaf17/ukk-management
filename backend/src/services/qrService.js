const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const archiver = require('archiver');
const db = require('../config/database');

class QRService {
  async generateQRCode(data) {
    try {
      const qrDataUrl = await QRCode.toDataURL(JSON.stringify(data), {
        width: 300,
        margin: 2,
      });
      return qrDataUrl;
    } catch (error) {
      throw new Error('Failed to generate QR code');
    }
  }

  async generateParticipantCard(registrationId) {
    const registration = await db('registrations')
      .join('students', 'registrations.student_id', 'students.id')
      .join('users', 'students.user_id', 'users.id')
      .select(
        'registrations.*',
        'users.name',
        'students.nisn',
        'students.school_name',
        'students.major'
      )
      .where('registrations.id', registrationId)
      .first();

    if (!registration) {
      throw new Error('Registration not found');
    }

    const schedule = await db('schedules')
      .join('sessions', 'schedules.session_id', 'sessions.id')
      .join('rooms', 'sessions.room_id', 'rooms.id')
      .select('schedules.*', 'sessions.*', 'rooms.name as room_name', 'rooms.location')
      .where('schedules.registration_id', registrationId)
      .first();

    const qrData = {
      type: 'ukk:participant',
      registration_id: registration.id,
      registration_no: registration.registration_no,
      token: Buffer.from(registration.id).toString('base64'),
    };

    const qrCodeDataUrl = await this.generateQRCode(qrData);

    return {
      registration,
      schedule,
      qrCodeDataUrl,
    };
  }

  async generateParticipantPDF(registrationId) {
    const cardData = await this.generateParticipantCard(registrationId);
    
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('KARTU PESERTA UKK', { align: 'center' });
      doc.moveDown();

      // QR Code
      if (cardData.qrCodeDataUrl) {
        const qrImage = cardData.qrCodeDataUrl.split(',')[1];
        doc.image(Buffer.from(qrImage, 'base64'), 250, 100, { width: 150 });
      }

      // Participant Info
      doc.moveDown(8);
      doc.fontSize(12);
      doc.text(`No. Registrasi: ${cardData.registration.registration_no}`);
      doc.text(`Nama: ${cardData.registration.name}`);
      doc.text(`NISN: ${cardData.registration.nisn}`);
      doc.text(`Sekolah: ${cardData.registration.school_name}`);
      doc.text(`Jurusan: ${cardData.registration.major}`);
      doc.text(`Program: ${cardData.registration.applied_program}`);

      if (cardData.schedule) {
        doc.moveDown();
        doc.text(`Sesi: ${cardData.schedule.name}`);
        doc.text(`Tanggal: ${cardData.schedule.date}`);
        doc.text(`Waktu: ${cardData.schedule.start_time} - ${cardData.schedule.end_time}`);
        doc.text(`Ruangan: ${cardData.schedule.room_name} - ${cardData.schedule.location}`);
        doc.text(`No. Kursi: ${cardData.schedule.seat_no || '-'}`);
      }

      doc.end();
    });
  }

  async batchGenerateCards(sessionId) {
    const schedules = await db('schedules')
      .join('registrations', 'schedules.registration_id', 'registrations.id')
      .where('schedules.session_id', sessionId)
      .select('registrations.id');

    const archive = archiver('zip');
    const buffers = [];

    archive.on('data', (chunk) => buffers.push(chunk));

    for (const schedule of schedules) {
      const pdf = await this.generateParticipantPDF(schedule.id);
      archive.append(pdf, { name: `participant-${schedule.id}.pdf` });
    }

    await archive.finalize();
    return Buffer.concat(buffers);
  }
}

module.exports = new QRService();