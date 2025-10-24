import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';

/**
 * Discovers related events for a given industry event
 * @param {string} eventName - The main industry event name
 * @returns {Promise<Array>} Array of discovered events with registration pages
 */
export async function discoverRelatedEvents(eventName) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();

    // Search queries to find related events
    const searchQueries = [
      `${eventName} parties`,
      `${eventName} networking events`,
      `${eventName} side events`,
      `${eventName} meetups`,
      `${eventName} after party`,
      `${eventName} happy hour`
    ];

    const discoveredEvents = [];

    for (const query of searchQueries) {
      // Use DuckDuckGo for search (no API key needed)
      const searchUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;

      try {
        await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 10000 });
        const content = await page.content();
        const $ = cheerio.load(content);

        // Extract search result links
        const links = [];
        $('a.result__a').each((i, elem) => {
          const href = $(elem).attr('href');
          if (href) {
            // DuckDuckGo wraps URLs, extract the actual URL
            const match = href.match(/uddg=([^&]+)/);
            if (match) {
              const decodedUrl = decodeURIComponent(match[1]);
              links.push(decodedUrl);
            }
          }
        });

        // Analyze each link to see if it's an event registration page
        for (const link of links.slice(0, 5)) { // Limit to first 5 per query
          try {
            const eventData = await analyzeEventPage(page, link);
            if (eventData) {
              discoveredEvents.push(eventData);
            }
          } catch (error) {
            console.error(`Error analyzing ${link}:`, error.message);
          }
        }
      } catch (error) {
        console.error(`Error searching for "${query}":`, error.message);
      }
    }

    // Remove duplicates based on URL
    const uniqueEvents = Array.from(
      new Map(discoveredEvents.map(event => [event.url, event])).values()
    );

    return uniqueEvents;
  } finally {
    await browser.close();
  }
}

/**
 * Analyzes a webpage to determine if it's an event registration page
 * @param {Page} page - Puppeteer page object
 * @param {string} url - URL to analyze
 * @returns {Promise<Object|null>} Event data or null if not an event page
 */
async function analyzeEventPage(page, url) {
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 10000 });
    const content = await page.content();
    const $ = cheerio.load(content);

    // Look for event-related keywords and registration forms
    const title = $('title').text() || $('h1').first().text();
    const hasRegistration = $('form').length > 0 ||
                           $('input[type="email"]').length > 0 ||
                           $('a[href*="register"]').length > 0 ||
                           $('a[href*="rsvp"]').length > 0 ||
                           $('button:contains("Register")').length > 0 ||
                           $('button:contains("RSVP")').length > 0;

    // Look for event indicators
    const hasEventKeywords = /event|party|meetup|networking|conference|summit|gathering/i.test(content);

    // Extract date information
    const dateText = extractDateInfo($, content);

    // Extract location information
    const location = extractLocation($);

    // Check if this looks like an event page
    if (hasEventKeywords && (hasRegistration || dateText)) {
      // Try to find registration URL
      let registrationUrl = url;
      const registerLink = $('a[href*="register"]').first().attr('href') ||
                          $('a[href*="rsvp"]').first().attr('href') ||
                          $('a[href*="eventbrite"]').first().attr('href') ||
                          $('a[href*="ticket"]').first().attr('href');

      if (registerLink) {
        registrationUrl = registerLink.startsWith('http')
          ? registerLink
          : new URL(registerLink, url).href;
      }

      // Extract form fields if available
      const formFields = extractFormFields($);

      return {
        title: title.trim().substring(0, 200),
        url: url,
        registrationUrl: registrationUrl,
        date: dateText,
        location: location,
        hasRegistrationForm: hasRegistration,
        formFields: formFields,
        discoveredAt: new Date().toISOString()
      };
    }

    return null;
  } catch (error) {
    console.error(`Error analyzing page ${url}:`, error.message);
    return null;
  }
}

/**
 * Extract date information from page
 */
function extractDateInfo($, content) {
  // Look for common date patterns
  const datePatterns = [
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2},? \d{4}/gi,
    /\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g,
    /\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}/gi
  ];

  for (const pattern of datePatterns) {
    const matches = content.match(pattern);
    if (matches && matches.length > 0) {
      return matches[0];
    }
  }

  // Try to find in common date containers
  const dateSelectors = [
    '.date', '.event-date', '[class*="date"]',
    '.time', '.event-time', '[class*="time"]'
  ];

  for (const selector of dateSelectors) {
    const dateText = $(selector).first().text().trim();
    if (dateText && dateText.length < 100) {
      return dateText;
    }
  }

  return null;
}

/**
 * Extract location information from page
 */
function extractLocation($) {
  const locationSelectors = [
    '.location', '.event-location', '[class*="location"]',
    '.venue', '.event-venue', '[class*="venue"]',
    '[itemprop="location"]'
  ];

  for (const selector of locationSelectors) {
    const locationText = $(selector).first().text().trim();
    if (locationText && locationText.length < 200) {
      return locationText;
    }
  }

  return null;
}

/**
 * Extract form field information from registration forms
 */
function extractFormFields($) {
  const fields = [];

  $('input, select, textarea').each((i, elem) => {
    const $elem = $(elem);
    const type = $elem.attr('type') || $elem.prop('tagName').toLowerCase();
    const name = $elem.attr('name') || $elem.attr('id') || `field_${i}`;
    const label = $(`label[for="${$elem.attr('id')}"]`).text() ||
                  $elem.closest('label').text() ||
                  $elem.attr('placeholder') ||
                  $elem.attr('aria-label');
    const required = $elem.attr('required') !== undefined ||
                    $elem.attr('aria-required') === 'true';

    if (type !== 'hidden' && type !== 'submit' && name) {
      fields.push({
        name: name,
        type: type,
        label: label.trim(),
        required: required,
        selector: `[name="${name}"]`
      });
    }
  });

  return fields;
}
