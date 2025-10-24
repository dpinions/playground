import { useState } from 'react';
import axios from 'axios';

function UserInfoForm({ onSubmit, selectedEventsCount, selectedEvents, onRegistrationComplete }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    fullName: '',
    email: '',
    phone: '',
    company: '',
    jobTitle: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Auto-generate fullName when firstName or lastName changes
      ...(name === 'firstName' || name === 'lastName' ? {
        fullName: name === 'firstName'
          ? `${value} ${prev.lastName}`.trim()
          : `${prev.firstName} ${value}`.trim()
      } : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email) {
      setError('Email is required');
      return;
    }

    if (selectedEvents.length === 0) {
      setError('Please select at least one event');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      onSubmit(formData);

      // Call the registration API
      const response = await axios.post('/api/events/register', {
        events: selectedEvents,
        userData: formData
      });

      if (response.data.success) {
        onRegistrationComplete(response.data);
      } else {
        setError('Registration failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register for events. Please try again.');
      console.error('Error registering for events:', err);
    } finally {
      setLoading(false);
    }
  };

  if (selectedEventsCount === 0) {
    return (
      <div className="info">
        Please select at least one event to continue.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <div className="two-column">
        <div className="form-group">
          <label htmlFor="firstName">First Name *</label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="John"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="lastName">Last Name *</label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Doe"
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="email">Email Address *</label>
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="john.doe@example.com"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="phone">Phone Number</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+1 (555) 123-4567"
        />
      </div>

      <div className="two-column">
        <div className="form-group">
          <label htmlFor="company">Company</label>
          <input
            id="company"
            name="company"
            type="text"
            value={formData.company}
            onChange={handleChange}
            placeholder="Acme Inc."
          />
        </div>

        <div className="form-group">
          <label htmlFor="jobTitle">Job Title</label>
          <input
            id="jobTitle"
            name="jobTitle"
            type="text"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder="Software Engineer"
          />
        </div>
      </div>

      <div style={{ marginTop: 30 }}>
        <button
          type="submit"
          className="btn btn-success"
          disabled={loading}
          style={{ fontSize: '1.1em', padding: '15px 40px' }}
        >
          {loading
            ? 'Registering...'
            : `Register for ${selectedEventsCount} Event${selectedEventsCount !== 1 ? 's' : ''}`
          }
        </button>

        <p style={{ marginTop: 15, fontSize: '0.9em', color: '#666' }}>
          Note: Forms will be auto-filled. You may need to manually complete CAPTCHA or additional verification steps.
        </p>
      </div>
    </form>
  );
}

export default UserInfoForm;
