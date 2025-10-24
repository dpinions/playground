function RegistrationResults({ results, onStartOver }) {
  const { total, successful, failed, results: registrationResults } = results;

  return (
    <div>
      <h2>Registration Complete</h2>

      <div className="results-summary">
        <h3>Summary</h3>
        <p style={{ fontSize: '1.1em', marginBottom: 15 }}>
          <strong>{successful}</strong> out of <strong>{total}</strong> registrations completed
        </p>

        {failed > 0 && (
          <p style={{ color: '#f44336', marginBottom: 15 }}>
            {failed} registration{failed !== 1 ? 's' : ''} could not be completed automatically.
            You may need to register manually for these events.
          </p>
        )}

        <div style={{ marginTop: 20 }}>
          {registrationResults.map((result, index) => (
            <div
              key={index}
              className={`result-item ${result.success ? 'success' : 'failed'}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 5 }}>
                    {result.eventTitle}
                  </div>
                  <div style={{ fontSize: '0.9em', color: '#666' }}>
                    {result.message}
                  </div>
                  {result.url && (
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="event-link"
                      style={{ fontSize: '0.85em', marginTop: 5, display: 'inline-block' }}
                    >
                      View Event Page
                    </a>
                  )}
                </div>
                <div style={{ marginLeft: 15 }}>
                  {result.success ? (
                    <span style={{ color: '#4caf50', fontSize: '1.5em' }}>✓</span>
                  ) : (
                    <span style={{ color: '#f44336', fontSize: '1.5em' }}>✗</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="info" style={{ marginTop: 20 }}>
        <strong>Important:</strong> Please check your email for confirmation messages.
        Some events may require you to verify your email address or complete additional steps.
      </div>

      <button
        onClick={onStartOver}
        className="btn btn-primary"
        style={{ marginTop: 20 }}
      >
        Search for More Events
      </button>
    </div>
  );
}

export default RegistrationResults;
