import express from 'express';
import { discoverRelatedEvents } from '../services/eventDiscovery.js';
import { registerForEvents, analyzeRegistrationPage } from '../services/registrationAutomation.js';

const router = express.Router();

/**
 * POST /api/events/discover
 * Discover related events for a given industry event
 */
router.post('/discover', async (req, res) => {
  try {
    const { eventName } = req.body;

    if (!eventName) {
      return res.status(400).json({ error: 'Event name is required' });
    }

    console.log(`Discovering events for: ${eventName}`);

    const events = await discoverRelatedEvents(eventName);

    res.json({
      success: true,
      eventName: eventName,
      count: events.length,
      events: events
    });

  } catch (error) {
    console.error('Error discovering events:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/events/analyze
 * Analyze a registration page to extract form fields
 */
router.post('/analyze', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    console.log(`Analyzing registration page: ${url}`);

    const analysis = await analyzeRegistrationPage(url);

    res.json(analysis);

  } catch (error) {
    console.error('Error analyzing page:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/events/register
 * Register user for selected events
 */
router.post('/register', async (req, res) => {
  try {
    const { events, userData } = req.body;

    if (!events || !Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ error: 'Events array is required' });
    }

    if (!userData) {
      return res.status(400).json({ error: 'User data is required' });
    }

    // Validate required user data fields
    const requiredFields = ['email'];
    const missingFields = requiredFields.filter(field => !userData[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    console.log(`Registering user for ${events.length} events`);

    const results = await registerForEvents(events, userData);

    const successCount = results.filter(r => r.success).length;

    res.json({
      success: true,
      total: results.length,
      successful: successCount,
      failed: results.length - successCount,
      results: results
    });

  } catch (error) {
    console.error('Error registering for events:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
