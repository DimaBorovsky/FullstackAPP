import React, { useState, useEffect } from 'react';
import { useAuth } from '../services/AuthContext';
import axios from 'axios';

function Profile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (formData.username.length > 50) {
      newErrors.username = 'Username must be less than 50 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await axios.put('/api/users/profile', {
        username: formData.username,
        email: formData.email
      });

      setMessage('Profile updated successfully!');
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        await axios.delete('/api/users/account');
        // The AuthContext will handle the logout
        window.location.href = '/login';
      } catch (error) {
        setMessage(error.response?.data?.error || 'Failed to delete account');
      }
    }
  };

  return (
    <div className="container">
      <div className="dashboard">
        <h1>Profile Settings</h1>
        
        {message && (
          <div className={message.includes('successfully') ? 'success' : 'error'}>
            {message}
          </div>
        )}

        <div className="card">
          <h3>Update Profile Information</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
              />
              {errors.username && <div className="error">{errors.username}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
              {errors.email && <div className="error">{errors.email}</div>}
            </div>

            <button 
              type="submit" 
              className="btn" 
              disabled={loading}
              style={{ marginBottom: '20px' }}
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Account Information</h3>
          <p><strong>User ID:</strong> {user?.id}</p>
          <p><strong>Created:</strong> {new Date(user?.created_at).toLocaleString()}</p>
          <p><strong>Last Updated:</strong> {new Date(user?.updated_at || user?.created_at).toLocaleString()}</p>
        </div>

        <div className="card">
          <h3>Danger Zone</h3>
          <p style={{ color: '#dc3545', marginBottom: '15px' }}>
            Warning: Deleting your account will permanently remove all your data and cannot be undone.
          </p>
          <button 
            onClick={handleDeleteAccount}
            style={{
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile; 