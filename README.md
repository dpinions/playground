# Industry Event Companion

A full-stack web application that helps you discover and register for secondary/tertiary events (parties, meetups, networking events) surrounding major industry conferences.

## Features

- **Event Discovery**: Enter a major industry event name and automatically discover related parties, meetups, and networking events
- **Smart Registration Analysis**: Automatically analyzes event pages to identify registration forms and required fields
- **One-Click Registration**: Fill out your information once and register for multiple events with a single click
- **Form Auto-Fill**: Intelligent form filling that maps your information to various registration form fields
- **Results Dashboard**: View registration status for all selected events

## Architecture

### Backend (Node.js + Express)
- RESTful API for event discovery and registration
- Puppeteer for web scraping and browser automation
- Cheerio for HTML parsing
- Smart event detection using keyword analysis

### Frontend (React + Vite)
- Modern, responsive UI
- Real-time event search and discovery
- Interactive event selection
- User information form with validation
- Registration results display

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

## Running the Application

### Start the Backend Server

```bash
cd backend
npm start
```

The backend API will run on `http://localhost:3001`

For development mode with auto-reload:
```bash
npm run dev
```

### Start the Frontend Development Server

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Search for an Event**
   - Enter the name of a major industry event (e.g., "AWS re:Invent", "TechCrunch Disrupt", "CES")
   - Click "Discover Related Events"
   - Wait 30-60 seconds while the app searches for related events

2. **Select Events**
   - Browse the discovered events
   - Check the boxes next to events you want to attend
   - Review event details including dates, locations, and registration availability

3. **Enter Your Information**
   - Fill out your personal information once
   - Required fields: First Name, Last Name, Email
   - Optional fields: Phone, Company, Job Title

4. **Register**
   - Click "Register for X Events"
   - The app will automatically fill out registration forms
   - View results showing which registrations completed successfully

## Configuration

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=3001
AUTO_SUBMIT_FORMS=false
NODE_ENV=development
```

#### Configuration Options

- `PORT`: Backend server port (default: 3001)
- `AUTO_SUBMIT_FORMS`: Set to `true` to automatically submit forms (default: false for safety)
- `NODE_ENV`: Environment mode (development/production)

## How It Works

### Event Discovery Process

1. **Search Query Generation**: Creates multiple search queries based on the event name (e.g., "Event Name parties", "Event Name meetups")

2. **Web Searching**: Uses DuckDuckGo to find relevant event pages

3. **Page Analysis**: For each result:
   - Checks for event-related keywords
   - Identifies registration forms
   - Extracts event details (date, location, title)
   - Analyzes form fields

4. **Result Filtering**: Returns only pages that appear to be legitimate event registration pages

### Registration Automation

1. **Form Field Mapping**: Maps user data to common form field names (email, name, company, etc.)

2. **Smart Field Detection**: Tries multiple selectors to find the right input fields:
   - By name attribute
   - By id attribute
   - By placeholder text
   - By input type

3. **Form Filling**: Automatically fills detected fields with user information

4. **Safety First**: By default, forms are filled but not submitted (requires manual confirmation)

## Important Notes

### Legal and Ethical Considerations

- **Terms of Service**: Automated form submission may violate some websites' Terms of Service
- **Default Behavior**: Forms are filled but NOT automatically submitted by default
- **Manual Verification**: Users should verify information before final submission
- **CAPTCHA**: The app cannot bypass CAPTCHA or other anti-bot measures
- **Use Responsibly**: Only use this tool for legitimate event registrations

### Limitations

- **Success Rate**: Not all event pages can be automatically processed
- **Form Complexity**: Complex forms or those requiring CAPTCHA may need manual completion
- **Dynamic Content**: Some event platforms use complex JavaScript that may not be fully compatible
- **Rate Limiting**: Excessive use may trigger rate limiting on search engines

## Development

### Project Structure

```
event-companion-app/
├── backend/
│   ├── src/
│   │   ├── services/
│   │   │   ├── eventDiscovery.js        # Event search and discovery
│   │   │   └── registrationAutomation.js # Form filling automation
│   │   ├── routes/
│   │   │   └── events.js                # API routes
│   │   └── server.js                    # Express server
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EventSearch.jsx          # Event search form
│   │   │   ├── EventList.jsx            # Event list display
│   │   │   ├── UserInfoForm.jsx         # User information form
│   │   │   └── RegistrationResults.jsx  # Results display
│   │   ├── App.jsx                      # Main app component
│   │   ├── main.jsx                     # React entry point
│   │   └── index.css                    # Global styles
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

### API Endpoints

#### POST `/api/events/discover`
Discover related events for a given industry event.

**Request Body:**
```json
{
  "eventName": "AWS re:Invent"
}
```

**Response:**
```json
{
  "success": true,
  "eventName": "AWS re:Invent",
  "count": 5,
  "events": [...]
}
```

#### POST `/api/events/analyze`
Analyze a registration page to extract form fields.

**Request Body:**
```json
{
  "url": "https://example.com/register"
}
```

#### POST `/api/events/register`
Register user for selected events.

**Request Body:**
```json
{
  "events": [...],
  "userData": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    ...
  }
}
```

## Building for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## Troubleshooting

### Puppeteer Installation Issues
If Puppeteer fails to install:
```bash
npm install puppeteer --legacy-peer-deps
```

### No Events Found
- Try a more specific or well-known event name
- Check your internet connection
- The event may not have associated side events online

### Registration Failures
- Some sites have CAPTCHA or anti-bot measures
- Forms may have custom validation that can't be automated
- Try completing registration manually by clicking the event links

## Future Enhancements

- [ ] Add support for more search engines
- [ ] Implement event calendar integration
- [ ] Add email notifications for new events
- [ ] Support for multi-step registration forms
- [ ] Integration with popular event platforms (Eventbrite, Meetup, etc.)
- [ ] Machine learning for better event relevance scoring
- [ ] User accounts to save preferences and event history

## Contributing

Contributions are welcome! Please ensure all automated features respect website Terms of Service and ethical web scraping practices.

## License

MIT License - See LICENSE file for details

## Disclaimer

This tool is for educational and personal use only. Users are responsible for ensuring their use complies with all applicable laws and website Terms of Service. Automated form submission should only be used with explicit permission from event organizers.
