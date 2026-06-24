const express = require('express');
const router = express.Router();
const {
  ingestEvent,
  getSessions,
  getSessionJourney,
  getHeatmapData,
  getDashboardStats,
} = require('../controllers/eventController');

router.post('/events', ingestEvent);
router.get('/sessions', getSessions);
router.get('/sessions/:sessionId', getSessionJourney);
router.get('/heatmap', getHeatmapData);
router.get('/stats', getDashboardStats);

module.exports = router;
