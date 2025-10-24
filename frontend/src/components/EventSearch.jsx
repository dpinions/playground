import { useState } from 'react';
import axios from 'axios';

function EventSearch({ onEventsDiscovered }) {
  const [eventName, setEventName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!eventName.trim()) {
      setError('Please enter an event name');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/events/discover', {
        eventName: eventName.trim()
      });

      if (response.data.success) {
        onEventsDiscovered(response.data.events);
      } else {
        setError('Failed to discover events');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to discover events. Please try again.');
      console.error('Error discovering events:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <h2>Search for Industry Event</h2>
      <p style={{ marginBottom: 20, color: '#666' }}>
        Enter the name of a major industry event to discover related parties, meetups, and networking events.
      </p>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="eventName">Industry Event Name</label>
          <input
            id="eventName"
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            placeholder="e.g., AWS re:Invent, TechCrunch Disrupt, CES"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Discovering Events...' : 'Discover Related Events'}
        </button>
      </form>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Searching for related events...</p>
          <p style={{ fontSize: '0.9em', color: '#666' }}>
            This may take 30-60 seconds
          </p>
        </div>
      )}
    </div>
  );
}

export default EventSearch;
