const express = require('express');
const jwt = require('jsonwebtoken');
const log4js = require('log4js');
const { getConnection, logDatabaseChange } = require('../config/database');
const { sendMessage } = require('../config/kafka');

const router = express.Router();
const logger = log4js.getLogger('users');

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const connection = getConnection();

    // Check if token exists in database and is not expired
    const [tokens] = await connection.execute(
      'SELECT * FROM user_tokens WHERE token = ? AND expires_at > NOW()',
      [token]
    );

    if (tokens.length === 0) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Get user information
    const [users] = await connection.execute(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { username, email } = req.body;
    const connection = getConnection();

    // Check if username or email already exists (excluding current user)
    if (username || email) {
      const [existingUsers] = await connection.execute(
        'SELECT id FROM users WHERE (username = ? OR email = ?) AND id != ?',
        [username || req.user.username, email || req.user.email, req.user.id]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({ error: 'Username or email already exists' });
      }
    }

    // Update user
    const updateFields = [];
    const updateValues = [];

    if (username) {
      updateFields.push('username = ?');
      updateValues.push(username);
    }

    if (email) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updateValues.push(req.user.id);

    await connection.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Log database change
    await logDatabaseChange('users', 'UPDATE', { 
      id: req.user.id, 
      username: username || req.user.username, 
      email: email || req.user.email 
    });

    // Get updated user
    const [updatedUsers] = await connection.execute(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({
      message: 'Profile updated successfully',
      user: updatedUsers[0]
    });

  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user activity logs
router.get('/activity', authenticateToken, async (req, res) => {
  try {
    const connection = getConnection();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get user activity logs
    const [logs] = await connection.execute(
      `SELECT id, action, ip_address, user_agent, created_at 
       FROM activity_logs 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [req.user.id, limit, offset]
    );

    // Get total count
    const [countResult] = await connection.execute(
      'SELECT COUNT(*) as total FROM activity_logs WHERE user_id = ?',
      [req.user.id]
    );

    const total = countResult[0].total;

    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    logger.error('Get activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user account
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const connection = getConnection();

    // Delete user (cascade will handle related records)
    await connection.execute(
      'DELETE FROM users WHERE id = ?',
      [req.user.id]
    );

    // Log database change
    await logDatabaseChange('users', 'DELETE', { id: req.user.id });

    // Log activity
    const activityLog = {
      timestamp: new Date().toISOString(),
      userId: req.user.id,
      action: 'ACCOUNT_DELETED',
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    };

    logger.info('Account Deleted:', JSON.stringify(activityLog));
    await sendMessage('user-activity', activityLog);

    res.json({ message: 'Account deleted successfully' });

  } catch (error) {
    logger.error('Delete account error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only - for demonstration)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const connection = getConnection();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get users (excluding password hash)
    const [users] = await connection.execute(
      `SELECT id, username, email, created_at, updated_at 
       FROM users 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // Get total count
    const [countResult] = await connection.execute('SELECT COUNT(*) as total FROM users');
    const total = countResult[0].total;

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 