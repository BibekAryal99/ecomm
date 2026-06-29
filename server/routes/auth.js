import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '..', 'data', 'users.json');
const JWT_SECRET = process.env.JWT_SECRET || 'electro-store-jwt-secret-dev';
const JWT_EXPIRY = '7d';

const router = Router();

function readUsers() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

function sanitizeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const users = readUsers();

    if (users[email]) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = uuidv4();

    const newUser = {
      id: userId,
      email,
      password: hashedPassword,
      name: [firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0],
      firstName: firstName || '',
      lastName: lastName || '',
      phone: phone || '',
      avatar: null,
      addresses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    users[email] = newUser;
    writeUsers(users);

    const token = generateToken(userId);

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = readUsers();
    const user = users[email];

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user.id);

    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/profile', authMiddleware, (req, res) => {
  try {
    const users = readUsers();
    const user = Object.values(users).find(u => u.id === req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, phone, name } = req.body;
    const users = readUsers();
    const entry = Object.entries(users).find(([, u]) => u.id === req.userId);

    if (!entry) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [email, user] = entry;

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (name !== undefined) user.name = name;
    if (firstName !== undefined || lastName !== undefined) {
      user.name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.name;
    }

    user.updatedAt = new Date().toISOString();
    users[email] = user;
    writeUsers(users);

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }

    const users = readUsers();
    const entry = Object.entries(users).find(([, u]) => u.id === req.userId);

    if (!entry) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [email, user] = entry;
    const valid = await bcrypt.compare(currentPassword, user.password);

    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.updatedAt = new Date().toISOString();
    users[email] = user;
    writeUsers(users);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

router.get('/addresses', authMiddleware, (req, res) => {
  try {
    const users = readUsers();
    const user = Object.values(users).find(u => u.id === req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ addresses: user.addresses || [] });
  } catch (err) {
    console.error('Addresses error:', err);
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

router.post('/addresses', authMiddleware, (req, res) => {
  try {
    const { label, street, city, state, zip, country, isDefault } = req.body;

    if (!street || !city || !zip) {
      return res.status(400).json({ error: 'Street, city, and zip are required' });
    }

    const users = readUsers();
    const entry = Object.entries(users).find(([, u]) => u.id === req.userId);

    if (!entry) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [email, user] = entry;
    const addresses = user.addresses || [];

    const newAddress = {
      id: `addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label: label || 'Home',
      street,
      city,
      state: state || '',
      zip,
      country: country || 'US',
      isDefault: isDefault || addresses.length === 0,
      createdAt: new Date().toISOString(),
    };

    if (newAddress.isDefault) {
      addresses.forEach(a => a.isDefault = false);
    }

    addresses.push(newAddress);
    user.addresses = addresses;
    user.updatedAt = new Date().toISOString();
    users[email] = user;
    writeUsers(users);

    res.status(201).json({ address: newAddress });
  } catch (err) {
    console.error('Add address error:', err);
    res.status(500).json({ error: 'Failed to add address' });
  }
});

router.put('/addresses/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const { label, street, city, state, zip, country, isDefault } = req.body;

    const users = readUsers();
    const entry = Object.entries(users).find(([, u]) => u.id === req.userId);

    if (!entry) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [email, user] = entry;
    const addresses = user.addresses || [];
    const idx = addresses.findIndex(a => a.id === id);

    if (idx === -1) {
      return res.status(404).json({ error: 'Address not found' });
    }

    if (isDefault) {
      addresses.forEach(a => a.isDefault = false);
    }

    addresses[idx] = {
      ...addresses[idx],
      ...(label !== undefined && { label }),
      ...(street !== undefined && { street }),
      ...(city !== undefined && { city }),
      ...(state !== undefined && { state }),
      ...(zip !== undefined && { zip }),
      ...(country !== undefined && { country }),
      ...(isDefault !== undefined && { isDefault }),
      updatedAt: new Date().toISOString(),
    };

    user.addresses = addresses;
    user.updatedAt = new Date().toISOString();
    users[email] = user;
    writeUsers(users);

    res.json({ address: addresses[idx] });
  } catch (err) {
    console.error('Update address error:', err);
    res.status(500).json({ error: 'Failed to update address' });
  }
});

router.delete('/addresses/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;

    const users = readUsers();
    const entry = Object.entries(users).find(([, u]) => u.id === req.userId);

    if (!entry) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [email, user] = entry;
    const addresses = (user.addresses || []).filter(a => a.id !== id);

    user.addresses = addresses;
    user.updatedAt = new Date().toISOString();
    users[email] = user;
    writeUsers(users);

    res.json({ message: 'Address deleted' });
  } catch (err) {
    console.error('Delete address error:', err);
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

export default router;
