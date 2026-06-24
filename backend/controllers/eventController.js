const Event = require('../models/Event');
const useragent = require('useragent');

// Helper to mock country based on IP or session hash
const getCountryFromIp = (ip, sessionId) => {
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') {
    // Generate a pseudo-random country based on sessionId to populate dashboard
    const countries = ['United States', 'India', 'United Kingdom', 'Germany', 'Canada', 'France', 'Australia', 'Japan'];
    let hash = 0;
    for (let i = 0; i < sessionId.length; i++) {
      hash = sessionId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return countries[Math.abs(hash) % countries.length];
  }
  
  // Basic mock lookup for external IPs
  const ipParts = ip.split('.');
  if (ipParts[0] === '192' || ipParts[0] === '10' || ipParts[0] === '172') {
    return 'Local Network';
  }
  
  return 'United States';
};

// @desc    Ingest event
// @route   POST /api/events
// @access  Public
const ingestEvent = async (req, res) => {
  try {
    const { session_id, event_type, page_url, timestamp, x, y } = req.body;

    // Validation
    if (!session_id || !event_type || !page_url || !timestamp) {
      return res.status(400).json({
        error: 'Missing required fields: session_id, event_type, page_url, and timestamp are required.',
      });
    }

    // Parse User Agent
    const uaString = req.headers['user-agent'] || '';
    const agent = useragent.parse(uaString);
    
    const browser = agent.family !== 'Other' ? `${agent.family} ${agent.major}` : 'Unknown';
    const os = agent.os.family !== 'Other' ? agent.os.family : 'Unknown';
    
    // Simple device detection
    let device = 'Desktop';
    const uaLower = uaString.toLowerCase();
    if (uaLower.includes('mobi') || uaLower.includes('android') || uaLower.includes('iphone')) {
      device = 'Mobile';
    } else if (uaLower.includes('tablet') || uaLower.includes('ipad')) {
      device = 'Tablet';
    }

    // Parse IP Address
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const country = getCountryFromIp(ip, session_id);

    // Save Event
    const newEvent = new Event({
      session_id,
      event_type,
      page_url,
      timestamp: new Date(timestamp),
      x: x !== undefined ? x : null,
      y: y !== undefined ? y : null,
      browser,
      os,
      device,
      ip,
      country,
    });

    await newEvent.save();

    res.status(201).json({ success: true });
  } catch (error) {
    console.error('Ingest Event Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// @desc    Get all sessions with stats
// @route   GET /api/sessions
// @access  Public
const getSessions = async (req, res) => {
  try {
    const sessions = await Event.aggregate([
      {
        $group: {
          _id: '$session_id',
          event_count: { $sum: 1 },
          last_activity: { $max: '$timestamp' },
          browser: { $first: '$browser' },
          os: { $first: '$os' },
          device: { $first: '$device' },
          country: { $first: '$country' },
        },
      },
      { $sort: { last_activity: -1 } },
    ]);

    const formattedSessions = sessions.map((s) => ({
      session_id: s._id,
      event_count: s.event_count,
      last_activity: s.last_activity,
      browser: s.browser,
      os: s.os,
      device: s.device,
      country: s.country,
    }));

    res.json(formattedSessions);
  } catch (error) {
    console.error('Get Sessions Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// @desc    Get all events for a session
// @route   GET /api/sessions/:sessionId
// @access  Public
const getSessionJourney = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const events = await Event.find({ session_id: sessionId }).sort({ timestamp: 1 });
    
    const formattedEvents = events.map((e) => ({
      event_type: e.event_type,
      page_url: e.page_url,
      timestamp: e.timestamp,
      x: e.x,
      y: e.y,
      browser: e.browser,
      os: e.os,
      device: e.device,
      ip: e.ip,
      country: e.country,
    }));

    res.json(formattedEvents);
  } catch (error) {
    console.error('Get Session Journey Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// @desc    Get all click positions for a page URL
// @route   GET /api/heatmap
// @access  Public
const getHeatmapData = async (req, res) => {
  try {
    const { pageUrl } = req.query;
    if (!pageUrl) {
      return res.status(400).json({ error: 'pageUrl query parameter is required.' });
    }

    const clicks = await Event.find(
      { event_type: 'click', page_url: pageUrl },
      { x: 1, y: 1, _id: 0 }
    ).sort({ timestamp: -1 });

    res.json(clicks);
  } catch (error) {
    console.error('Get Heatmap Data Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// @desc    Get overall stats for overview dashboard
// @route   GET /api/stats
// @access  Public
const getDashboardStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalClicks = await Event.countDocuments({ event_type: 'click' });
    const totalPageViews = await Event.countDocuments({ event_type: 'page_view' });
    
    // Count unique sessions
    const uniqueSessions = await Event.distinct('session_id');
    const totalSessions = uniqueSessions.length;

    // Unique page URLs
    const uniquePages = await Event.distinct('page_url');
    const pagesTracked = uniquePages.length;

    // Events per day chart data (last 7 days by default)
    const eventsPerDay = await Event.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
          },
          count: { $sum: 1 },
          clicks: {
            $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] }
          },
          page_views: {
            $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 14 }
    ]);

    // Most visited pages chart data
    const mostVisitedPages = await Event.aggregate([
      {
        $group: {
          _id: '$page_url',
          visits: {
            $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] }
          },
          clicks: {
            $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] }
          },
          total: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]);

    // Browser breakdown
    const browserBreakdown = await Event.aggregate([
      {
        $group: {
          _id: '$browser',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Device breakdown
    const deviceBreakdown = await Event.aggregate([
      {
        $group: {
          _id: '$device',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Country breakdown
    const countryBreakdown = await Event.aggregate([
      {
        $group: {
          _id: '$country',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      summary: {
        totalEvents,
        totalClicks,
        totalPageViews,
        totalSessions,
        pagesTracked,
      },
      eventsPerDay: eventsPerDay.map(d => ({
        date: d._id,
        events: d.count,
        clicks: d.clicks,
        pageViews: d.page_views
      })),
      mostVisitedPages: mostVisitedPages.map(p => ({
        url: p._id,
        visits: p.visits,
        clicks: p.clicks,
        total: p.total
      })),
      browsers: browserBreakdown.map(b => ({ name: b._id, count: b.count })),
      devices: deviceBreakdown.map(d => ({ name: d._id, count: d.count })),
      countries: countryBreakdown.map(c => ({ name: c._id, count: c.count })),
      allPageUrls: uniquePages
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  ingestEvent,
  getSessions,
  getSessionJourney,
  getHeatmapData,
  getDashboardStats,
};
