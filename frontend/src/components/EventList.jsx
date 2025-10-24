function EventList({ events, selectedEvents, onEventSelect }) {
  const isSelected = (event) => {
    return selectedEvents.some(e => e.url === event.url);
  };

  if (events.length === 0) {
    return (
      <div className="info">
        No events found. Try searching for a different event name.
      </div>
    );
  }

  return (
    <div className="event-list">
      {events.map((event, index) => (
        <div
          key={index}
          className={`event-card ${isSelected(event) ? 'selected' : ''}`}
        >
          <div className="event-header">
            <input
              type="checkbox"
              className="event-checkbox"
              checked={isSelected(event)}
              onChange={(e) => onEventSelect(event, e.target.checked)}
            />
            <div className="event-info">
              <div className="event-title">{event.title}</div>

              {event.date && (
                <div className="event-detail">
                  <strong>Date:</strong> {event.date}
                </div>
              )}

              {event.location && (
                <div className="event-detail">
                  <strong>Location:</strong> {event.location}
                </div>
              )}

              <div className="event-detail">
                <strong>Registration:</strong>{' '}
                {event.hasRegistrationForm ? (
                  <span style={{ color: '#4caf50' }}>Available</span>
                ) : (
                  <span style={{ color: '#ff9800' }}>May require manual steps</span>
                )}
              </div>

              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="event-link"
              >
                View Registration Page
              </a>

              {event.formFields && event.formFields.length > 0 && (
                <div style={{ marginTop: 10, fontSize: '0.85em', color: '#666' }}>
                  Detected {event.formFields.length} form field{event.formFields.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default EventList;
