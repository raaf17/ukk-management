const express = require('express');
const registrationController = require('../controllers/registrationController');
const { authenticate, authorize } = require('../middlewares/auth');
const qrService = require('../services/qrService');
const ApiResponse = require('../utils/responses');

const router = express.Router();

router.get('/', authenticate, registrationController.getAll);
router.get('/:id', authenticate, registrationController.getById);
router.patch('/:id/status', authenticate, authorize('admin', 'committee'), registrationController.updateStatus);
router.get('/:id/files', authenticate, registrationController.getFiles);

// QR Code endpoints
router.get('/:id/qrcode', authenticate, async (req, res) => {
  try {
    const cardData = await qrService.generateParticipantCard(req.params.id);
    return ApiResponse.success(res, { qrCode: cardData.qrCodeDataUrl });
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

router.get('/:id/participant-card', authenticate, async (req, res) => {
  try {
    const pdf = await qrService.generateParticipantPDF(req.params.id);
    res.contentType('application/pdf');
    res.send(pdf);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

module.exports = router;