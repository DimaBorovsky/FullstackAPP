import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Activity() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchLogs(1);
  }, []);

  const fetchLogs = async (page) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/users/activity?page=${page}&limit=${pagination.limit}`);
      setLogs(response.data.logs);
      setPagination(response.data.pagination);
    } catch (error) {
      setError('Failed to fetch activity logs');
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    fetchLogs(newPage);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="dashboard">
          <h2>Loading activity logs...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard">
        <h1>Activity Logs</h1>
        
        {error && (
          <div className="error" style={{ marginBottom: '20px' }}>
            {error}
          </div>
        )}

        <div className="card">
          <h3>Your Activity History</h3>
          
          {logs.length > 0 ? (
            <div>
              {logs.map((log) => (
                <div key={log.id} className="log-item">
                  <div className="log-timestamp">
                    {new Date(log.created_at).toLocaleString()}
                  </div>
                  <div className="log-action">{log.action}</div>
                  <div className="log-details">
                    <strong>IP Address:</strong> {log.ip_address || 'N/A'}
                    {log.user_agent && (
                      <>
                        <br />
                        <strong>User Agent:</strong> {log.user_agent.substring(0, 100)}...
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No activity logs found.</p>
          )}

          {pagination.pages > 1 && (
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <div style={{ marginBottom: '10px' }}>
                Page {pagination.page} of {pagination.pages} 
                ({pagination.total} total records)
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                <button
                  className="btn"
                  style={{ width: 'auto', padding: '8px 16px' }}
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </button>
                <button
                  className="btn"
                  style={{ width: 'auto', padding: '8px 16px' }}
                  disabled={pagination.page === pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Activity Summary</h3>
          <p><strong>Total Activities:</strong> {pagination.total}</p>
          <p><strong>Current Page:</strong> {pagination.page} of {pagination.pages}</p>
          <p><strong>Records per page:</strong> {pagination.limit}</p>
        </div>
      </div>
    </div>
  );
}

export default Activity; 