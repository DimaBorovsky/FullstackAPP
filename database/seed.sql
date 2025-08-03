-- Database Seed Data
-- Default user for testing

USE fullstack_app;

-- Insert default admin user (password: admin123)
-- Password hash generated with bcrypt (12 rounds)
INSERT INTO users (username, email, password_hash) VALUES 
('admin', 'admin@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i')
ON DUPLICATE KEY UPDATE 
    email = VALUES(email),
    password_hash = VALUES(password_hash);

-- Insert sample activity log for admin user
INSERT INTO activity_logs (user_id, action, ip_address, user_agent) VALUES 
(1, 'ACCOUNT_CREATED', '127.0.0.1', 'System/Seed Data')
ON DUPLICATE KEY UPDATE 
    action = VALUES(action),
    ip_address = VALUES(ip_address),
    user_agent = VALUES(user_agent); 