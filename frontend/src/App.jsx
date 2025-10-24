import { useState } from 'react';
import EventSearch from './components/EventSearch';
import EventList from './components/EventList';
import UserInfoForm from './components/UserInfoForm';
import RegistrationResults from './components/RegistrationResults';

function App() {
  const [events, setEvents] = useState([]);
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [userData, setUserData] = useState(null);
  const [registrationResults, setRegistrationResults] = useState(null);
  const [currentStep, setCurrentStep] = useState(1); // 1: Search, 2: Select, 3: Register

  const handleEventsDiscovered = (discoveredEvents) => {
    setEvents(discoveredEvents);
    setSelectedEvents([]);
    setCurrentStep(2);
  };

  const handleEventSelection = (event, isSelected) => {
    if (isSelected) {
      setSelectedEvents([...selectedEvents, event]);
    } else {
      setSelectedEvents(selectedEvents.filter(e => e.url !== event.url));
    }
  };

  const handleUserDataSubmit = (data) => {
    setUserData(data);
  };

  const handleRegistrationComplete = (results) => {
    setRegistrationResults(results);
    setCurrentStep(3);
  };

  const handleStartOver = () => {
    setEvents([]);
    setSelectedEvents([]);
    setUserData(null);
    setRegistrationResults(null);
    setCurrentStep(1);
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Industry Event Companion</h1>
        <p>Discover and register for related industry events in one click</p>
      </div>

      <div className="content">
        {currentStep === 1 && (
          <EventSearch onEventsDiscovered={handleEventsDiscovered} />
        )}

        {currentStep === 2 && (
          <>
            <div className="section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2>Discovered Events ({events.length})</h2>
                <button onClick={handleStartOver} className="btn" style={{ background: '#999' }}>
                  Search Again
                </button>
              </div>

              <EventList
                events={events}
                selectedEvents={selectedEvents}
                onEventSelect={handleEventSelection}
              />
            </div>

            {events.length > 0 && (
              <div className="section">
                <h2>Your Information</h2>
                <p style={{ marginBottom: 20, color: '#666' }}>
                  Selected {selectedEvents.length} event{selectedEvents.length !== 1 ? 's' : ''}
                </p>
                <UserInfoForm
                  onSubmit={handleUserDataSubmit}
                  selectedEventsCount={selectedEvents.length}
                  selectedEvents={selectedEvents}
                  onRegistrationComplete={handleRegistrationComplete}
                />
              </div>
            )}
          </>
        )}

        {currentStep === 3 && registrationResults && (
          <div className="section">
            <RegistrationResults
              results={registrationResults}
              onStartOver={handleStartOver}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
