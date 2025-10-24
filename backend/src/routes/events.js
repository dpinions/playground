import express from 'express';

const router = express.Router();

// Mock event data for demo purposes
const getMockEvents = (eventName) => {
  return [
    {
      title: `${eventName} - Opening Night Party @ Rooftop Lounge`,
      url: 'https://example.com/event1',
      registrationUrl: 'https://example.com/event1/register',
      date: 'November 28, 2024 - 7:00 PM',
      location: 'Sky Bar, Downtown Hotel',
      hasRegistrationForm: true,
      formFields: [
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'name', type: 'text', label: 'Full Name', required: true }
      ],
      discoveredAt: new Date().toISOString()
    },
    {
      title: `${eventName} Startup Networking Mixer`,
      url: 'https://example.com/event2',
      registrationUrl: 'https://example.com/event2/register',
      date: 'November 29, 2024 - 6:30 PM',
      location: 'Innovation Hub, Tech District',
      hasRegistrationForm: true,
      formFields: [
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'firstname', type: 'text', label: 'First Name', required: true },
        { name: 'company', type: 'text', label: 'Company', required: false }
      ],
      discoveredAt: new Date().toISOString()
    },
    {
      title: `Women in Tech ${eventName} Meetup`,
      url: 'https://example.com/event3',
      registrationUrl: 'https://example.com/event3/register',
      date: 'November 29, 2024 - 5:00 PM',
      location: 'Convention Center - Room 204',
      hasRegistrationForm: true,
      formFields: [
        { name: 'email', type: 'email', label: 'Email Address', required: true }
      ],
      discoveredAt: new Date().toISOString()
    },
    {
      title: `${eventName} After Hours - Sponsor Reception`,
      url: 'https://example.com/event4',
      registrationUrl: 'https://example.com/event4/register',
      date: 'November 30, 2024 - 8:00 PM',
      location: 'Grand Ballroom, Marriott',
      hasRegistrationForm: true,
      formFields: [
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'phone', type: 'tel', label: 'Phone', required: false }
      ],
      discoveredAt: new Date().toISOString()
    },
    {
      title: `Developer Community ${eventName} Happy Hour`,
      url: 'https://example.com/event5',
      registrationUrl: 'https://example.com/event5/register',
      date: 'December 1, 2024 - 6:00 PM',
      location: 'The Tech Pub, Main Street',
      hasRegistrationForm: true,
      formFields: [
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'name', type: 'text', label: 'Name', required: true },
        { name: 'title', type: 'text', label: 'Job Title', required: false }
      ],
      discoveredAt: new Date().toISOString()
    }
  ];
};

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

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));

    const events = getMockEvents(eventName);

    res.json({
      success: true,
      eventName: eventName,
      count: events.length,
      events: events,
      demoMode: true,
      message: 'Demo mode: Showing mock events. In production, this would search the web for real events.'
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

    res.json({
      success: true,
      url: url,
      formCount: 1,
      fields: [
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'name', type: 'text', label: 'Full Name', required: true }
      ],
      demoMode: true
    });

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
    console.log(`User: ${userData.firstName} ${userData.lastName} (${userData.email})`);

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock successful registrations
    const results = events.map(event => ({
      eventTitle: event.title,
      success: true,
      message: 'Demo mode: In production, this would auto-fill and submit the registration form',
      url: event.registrationUrl
    }));

    const successCount = results.filter(r => r.success).length;

    res.json({
      success: true,
      total: results.length,
      successful: successCount,
      failed: results.length - successCount,
      results: results,
      demoMode: true,
      note: 'This is a demo. In production, the app would use browser automation to fill and submit forms.'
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
