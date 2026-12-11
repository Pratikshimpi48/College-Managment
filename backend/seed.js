const bcrypt = require('bcrypt');
const pool = require('./config/db');
require('dotenv').config();

/**
 * Seeds the default admin user into the users table if not already present.
 */
async function seedAdmin() {
  const adminName = process.env.ADMIN_NAME || 'System Admin';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@college.edu').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  try {
    const [existing] = await pool.query('SELECT id, email FROM users WHERE LOWER(email) = ?', [
      adminEmail,
    ]);

    if (existing.length > 0) {
      console.log(`Admin account already exists for ${adminEmail}.`);
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [adminName, adminEmail, hashedPassword, 'admin']
    );

    console.log('Default admin account created successfully.');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
  } catch (error) {
    console.error('Failed to seed default admin account:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedAdmin();
