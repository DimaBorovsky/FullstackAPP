import React, { useState, useEffect } from 'react';
import { useAuth } from '../services/AuthContext';
import axios from 'axios';

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/users/activity?limit=5');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="dashboard">
          <h2>Loading dashboard...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard">
        <h1>Welcome to Your Dashboard</h1>
        
        <div style={{ marginTop: '30px' }}>
          <div className="card">
            <h3>User Information</h3>
            <p><strong>Username:</strong> {user?.username}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Member since:</strong> {new Date(user?.created_at).toLocaleDateString()}</p>
          </div>

          <div className="card">
            <h3>Recent Activity</h3>
            {stats?.logs && stats.logs.length > 0 ? (
              <div>
                {stats.logs.map((log) => (
                  <div key={log.id} className="log-item">
                    <div className="log-timestamp">
                      {new Date(log.created_at).toLocaleString()}
                    </div>
                    <div className="log-action">{log.action}</div>
                    <div className="log-details">
                      IP: {log.ip_address}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No recent activity found.</p>
            )}
          </div>

          <div className="card">
            <h3>Quick Actions</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button 
                className="btn" 
                style={{ width: 'auto', padding: '10px 20px' }}
                onClick={() => window.location.href = '/profile'}
              >
                Edit Profile
              </button>
              <button 
                className="btn" 
                style={{ width: 'auto', padding: '10px 20px', backgroundColor: '#28a745' }}
                onClick={() => window.location.href = '/activity'}
              >
                View Activity
              </button>
            </div>
          </div>

          <div className="card">
            <h3>System Status</h3>
            <p>✅ Backend API: Connected</p>
            <p>✅ Database: Connected</p>
            <p>✅ Authentication: Active</p>
            <p>✅ Logging: Enabled</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard; 