import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { db } from './src/db/index.js';
import * as schema from './src/db/schema.js';
import { eq } from 'drizzle-orm';

let useMock = false;

// Try to load real DB; if it fails we'll use mocks.
try {
  // Test DB connection
  if (!db) {
    throw new Error('Database not available');
  }
} catch (e) {
  console.warn('DB not available, using in-memory mock stores:', e && e.message);
  useMock = true;
}

import {
  rescueReportsNew,
  pets,
  teamMembersNew,
  adoptionApplicationsNew,
  whatsappMessages,
  ngos,
  animalShelters,
  user,
  session
} from './src/db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const app = express();
const port = process.env.PORT || 3001;

// In-memory mock stores (used when DB not available)
const mockState: any = {
  users: [], // appUsers
  sessions: [],
  ngos: [
    { id: 1, name: 'City Shelter', description: 'Local city shelter', address: '1 Main St', city: 'Delhi', state: 'DL', phone: '9999999999', email: 'info@cityshelter.org', website: '', servicesOffered: 'Rescue,Adoption', createdAt: new Date(), updatedAt: new Date() }
  ],
  pets: [
    { id: 'demo-1', name: 'Buddy', species: 'Dog', breed: 'Labrador', age: '2 years', size: 'medium', adoptionStatus: 'Available', imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=600', description: 'Friendly, good with kids', shelterName: 'City Shelter' }
  ],
  shelters: [
    { id: 1, name: 'Downtown Shelter', description: 'Downtown animal shelter', address: '2 Center Rd', city: 'Delhi', state: 'DL', phone: '8888888888', email: 'hello@downtown.org', website: '', capacity: 100, currentAnimals: 42 }
  ],
  rescueReports: [],
  notificationSettings: {},
};

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// ===== RESCUE REPORTS ROUTES =====

// Auth middleware
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  try {
    if (!useMock) {
      const sessionRecord = await db.select()
        .from(session)
        .where(eq(session.token, token))
        .limit(1);

      if (sessionRecord.length === 0 || new Date(sessionRecord[0].expiresAt) < new Date()) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const userRecord = await db.select()
        .from(user)
        .where(eq(user.id, sessionRecord[0].userId))
        .limit(1);

      if (userRecord.length === 0) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      req.user = userRecord[0];
      next();
    } else {
      const sess = mockState.sessions.find((s: any) => s.token === token && new Date(s.expiresAt) > new Date());
      if (!sess) return res.status(401).json({ error: 'Unauthorized' });
      const usr = mockState.users.find((u: any) => u.id === sess.userId);
      if (!usr) return res.status(401).json({ error: 'Unauthorized' });
      req.user = usr;
      next();
    }
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

// ----- Local auth endpoints (simple app_users + session flow) -----
import crypto from 'crypto';

app.post('/api/auth/local/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    // Check existing
    if (!useMock) {
      const existing = await db.select().from((await import('./src/db/schema.js')).appUsers).where((await import('drizzle-orm')).eq((await import('./src/db/schema.js')).appUsers.email, email)).limit(1);
      if (existing.length > 0) return res.status(400).json({ error: 'User already exists' });

      const passwordHash = await bcrypt.hash(password, 10);
      const inserted = await db.insert((await import('./src/db/schema.js')).appUsers).values({ name: name || '', email, passwordHash, createdAt: new Date(), updatedAt: new Date() }).returning();
      const user = inserted[0];

      // Create session
      const token = crypto.randomBytes(32).toString('hex');
      const sessionId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await db.insert((await import('./src/db/schema.js')).session).values({ id: sessionId, token, expiresAt, createdAt: new Date(), updatedAt: new Date(), userId: String(user.id) });

      res.json({ user: { id: user.id, name: user.name, email: user.email }, session: { token } });
    } else {
      // Mock: add user to in-memory store
      const id = mockState.users.length + 1;
      const passwordHash = await bcrypt.hash(password, 10);
      const user = { id, name: name || '', email, passwordHash };
      mockState.users.push(user);
      const token = crypto.randomBytes(32).toString('hex');
      mockState.sessions.push({ id: crypto.randomUUID(), token, userId: id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });
      res.json({ user: { id: user.id, name: user.name, email: user.email }, session: { token } });
    }
  } catch (error) {
    console.error('register error', error);
    res.status(500).json({ error: 'Register failed' });
  }
});

app.post('/api/auth/local/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    if (!useMock) {
      const users = await db.select().from((await import('./src/db/schema.js')).appUsers).where((await import('drizzle-orm')).eq((await import('./src/db/schema.js')).appUsers.email, email)).limit(1);
      if (users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
      const user = users[0];

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

      const token = crypto.randomBytes(32).toString('hex');
      const sessionId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await db.insert((await import('./src/db/schema.js')).session).values({ id: sessionId, token, expiresAt, createdAt: new Date(), updatedAt: new Date(), userId: String(user.id) });

      res.json({ user: { id: user.id, name: user.name, email: user.email }, session: { token } });
    } else {
      const user = mockState.users.find((u: any) => u.email === email);
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
      const token = crypto.randomBytes(32).toString('hex');
      mockState.sessions.push({ id: crypto.randomUUID(), token, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });
      res.json({ user: { id: user.id, name: user.name, email: user.email }, session: { token } });
    }
  } catch (error) {
    console.error('login error', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/local/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
    if (!token) return res.status(400).json({ error: 'No token' });
    if (!useMock) {
      await db.delete((await import('./src/db/schema.js')).session).where((await import('drizzle-orm')).eq((await import('./src/db/schema.js')).session.token, token));
      res.json({ success: true });
    } else {
      mockState.sessions = mockState.sessions.filter((s: any) => s.token !== token);
      res.json({ success: true });
    }
  } catch (error) {
    console.error('logout error', error);
    res.status(500).json({ error: 'Logout failed' });
  }
});

app.get('/api/auth/local/session', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
    if (!token) return res.json({ user: null });
    if (!useMock) {
      const sessions = await db.select().from((await import('./src/db/schema.js')).session).where((await import('drizzle-orm')).eq((await import('./src/db/schema.js')).session.token, token)).limit(1);
      if (sessions.length === 0) return res.json({ user: null });
      const sess = sessions[0];
      const users = await db.select().from((await import('./src/db/schema.js')).appUsers).where((await import('drizzle-orm')).eq((await import('./src/db/schema.js')).appUsers.id, parseInt(sess.userId))).limit(1);
      if (users.length === 0) return res.json({ user: null });
      const user = users[0];
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } else {
      const sess = mockState.sessions.find((s: any) => s.token === token);
      if (!sess) return res.json({ user: null });
      const user = mockState.users.find((u: any) => u.id === sess.userId);
      if (!user) return res.json({ user: null });
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    }
  } catch (error) {
    console.error('session error', error);
    res.status(500).json({ error: 'Session lookup failed' });
  }
});


// ===== RESCUE REPORTS ROUTES =====
app.get('/api/rescue-reports-new', authenticate, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10'), 100);
    const offset = parseInt(req.query.offset || '0');

    if (!useMock) {
      const results = await db.select()
        .from(rescueReportsNew)
        .orderBy(desc(rescueReportsNew.createdAt))
        .limit(limit)
        .offset(offset);

      res.json(results);
    } else {
      res.json(mockState.rescueReports.slice(offset, offset + limit));
    }
  } catch (error) {
    console.error('GET rescue reports error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/rescue-reports-new', authenticate, async (req, res) => {
  try {
    const { animalType, description, location, urgency, phone, email, status } = req.body;

    if (!animalType || !description || !location || !phone || !email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!useMock) {
      const newRecord = await db.insert(rescueReportsNew)
        .values({
          userId: null,
          animalType,
          description,
          location,
          urgency: urgency || 'medium',
          phone,
          email,
          status: status || 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      res.status(201).json(newRecord[0]);
    } else {
      const id = mockState.rescueReports.length + 1;
      const rec = { id, userId: null, animalType, description, location, urgency: urgency || 'medium', phone, email, status: status || 'pending', createdAt: new Date(), updatedAt: new Date() };
      mockState.rescueReports.push(rec);
      res.status(201).json(rec);
    }
  } catch (error) {
    console.error('POST rescue report error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/rescue-reports-new', authenticate, async (req, res) => {
  try {
    const id = req.query.id;
    if (!id) {
      return res.status(400).json({ error: 'ID is required' });
    }

    const updateData = { ...req.body, updatedAt: new Date() };
    delete updateData.id;

    const updated = await db.update(rescueReportsNew)
      .set(updateData)
      .where(eq(rescueReportsNew.id, parseInt(id)))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json(updated[0]);
  } catch (error) {
    console.error('PUT rescue report error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== PETS/ANIMALS ROUTES =====
app.get('/api/pets', authenticate, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10'), 100);
    const offset = parseInt(req.query.offset || '0');

    if (!useMock) {
      const results = await db.select()
        .from(pets)
        .orderBy(desc(pets.createdAt))
        .limit(limit)
        .offset(offset);

      res.json(results);
    } else {
      res.json(mockState.pets.slice(offset, offset + limit));
    }
  } catch (error) {
    console.error('GET pets error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/pets', authenticate, async (req, res) => {
  try {
    if (!useMock) {
      const newRecord = await db.insert(pets)
        .values({
          ...req.body,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      res.status(201).json(newRecord[0]);
    } else {
      const id = `pet-${mockState.pets.length + 1}`;
      const rec = { id, ...req.body, createdAt: new Date(), updatedAt: new Date() };
      mockState.pets.push(rec);
      res.status(201).json(rec);
    }
  } catch (error) {
    console.error('POST pet error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== TEAM MEMBERS ROUTES =====
app.get('/api/team-members-new', authenticate, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10'), 100);
    const offset = parseInt(req.query.offset || '0');

    const results = await db.select()
      .from(teamMembersNew)
      .orderBy(desc(teamMembersNew.createdAt))
      .limit(limit)
      .offset(offset);

    res.json(results);
  } catch (error) {
    console.error('GET team members error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== ADOPTION APPLICATIONS ROUTES =====
app.get('/api/adoption-applications-new', authenticate, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10'), 100);
    const offset = parseInt(req.query.offset || '0');

    const results = await db.select()
      .from(adoptionApplicationsNew)
      .orderBy(desc(adoptionApplicationsNew.createdAt))
      .limit(limit)
      .offset(offset);

    res.json(results);
  } catch (error) {
    console.error('GET adoption applications error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== WHATSAPP MESSAGES ROUTES =====
app.get('/api/whatsapp-messages', authenticate, async (req, res) => {
  try {
    const chatRoomId = req.query.chatRoomId;
    
    let query = db.select().from(whatsappMessages);
    
    if (chatRoomId) {
      query = query.where(eq(whatsappMessages.chatRoomId, chatRoomId));
    }
    
    const results = await query.orderBy(whatsappMessages.timestamp).limit(100);
    
    res.json(results);
  } catch (error) {
    console.error('GET messages error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/whatsapp-messages', authenticate, async (req, res) => {
  try {
    const { senderPhone, receiverPhone, senderName, receiverName, messageText, chatRoomId, messageType } = req.body;

    if (!senderPhone || !receiverPhone || !messageText || !chatRoomId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newMessage = await db.insert(whatsappMessages)
      .values({
        senderPhone,
        receiverPhone,
        senderName,
        receiverName,
        messageText,
        chatRoomId,
        messageType: messageType || 'text',
        timestamp: new Date(),
        read: false,
        userId: req.user.id,
        createdAt: new Date(),
      })
      .returning();

    res.status(201).json(newMessage[0]);
  } catch (error) {
    console.error('POST message error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== NGOs ROUTES =====
app.get('/api/ngos', authenticate, async (req, res) => {
  try {
    if (!useMock) {
      const results = await db.select()
        .from(ngos)
        .orderBy(ngos.name)
        .limit(100);

      res.json(results);
    } else {
      res.json(mockState.ngos);
    }
  } catch (error) {
    console.error('GET NGOs error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ngos', authenticate, async (req, res) => {
  try {
    const body = req.body || {};

    // Ensure required fields are present (or default to empty strings)
    const record = {
      name: body.name || '',
      description: body.description || '',
      address: body.address || '',
      city: body.city || '',
      state: body.state || '',
      phone: body.phone || '',
      email: body.email || '',
      website: body.website || '',
      workingHours: body.workingHours || '',
      specialization: body.specialization ? JSON.stringify(body.specialization) : null,
      operatingHours: body.operatingHours || '',
      servicesOffered: body.servicesOffered || body.services || '',
      latitude: body.latitude || null,
      longitude: body.longitude || null,
      verified: typeof body.verified === 'boolean' ? body.verified : true,
      rating: typeof body.rating === 'number' ? body.rating : 0.0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (!useMock) {
      const inserted = await db.insert(ngos).values(record).returning();
      res.status(201).json(inserted[0]);
    } else {
      const id = mockState.ngos.length + 1;
      const created = { id, ...record };
      mockState.ngos.unshift(created);
      res.status(201).json(created);
    }
  } catch (error) {
    console.error('POST NGO error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/ngos', authenticate, async (req, res) => {
  try {
    const id = req.query.id;
    if (!id) return res.status(400).json({ error: 'ID is required' });

    const updateData = { ...req.body };
    updateData.updatedAt = new Date();

    // Prevent updating id
    delete updateData.id;

    if (!useMock) {
      const updated = await db.update(ngos).set(updateData).where(eq(ngos.id, parseInt(id))).returning();
      if (updated.length === 0) return res.status(404).json({ error: 'NGO not found' });
      res.json(updated[0]);
    } else {
      const idx = mockState.ngos.findIndex((n: any) => n.id === parseInt(id));
      if (idx === -1) return res.status(404).json({ error: 'NGO not found' });
      mockState.ngos[idx] = { ...mockState.ngos[idx], ...updateData };
      res.json(mockState.ngos[idx]);
    }
  } catch (error) {
    console.error('PUT NGO error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/ngos', authenticate, async (req, res) => {
  try {
    const id = req.query.id;
    if (!id) return res.status(400).json({ error: 'ID is required' });

    if (!useMock) {
      const deleted = await db.delete(ngos).where(eq(ngos.id, parseInt(id))).returning();
      if (deleted.length === 0) return res.status(404).json({ error: 'NGO not found' });
      res.json({ success: true });
    } else {
      const idx = mockState.ngos.findIndex((n: any) => n.id === parseInt(id));
      if (idx === -1) return res.status(404).json({ error: 'NGO not found' });
      mockState.ngos.splice(idx, 1);
      res.json({ success: true });
    }
  } catch (error) {
    console.error('DELETE NGO error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== ANIMAL SHELTERS ROUTES =====
app.get('/api/animal-shelters', authenticate, async (req, res) => {
  try {
    if (!useMock) {
      const results = await db.select()
        .from(animalShelters)
        .orderBy(animalShelters.name)
        .limit(100);

      res.json(results);
    } else {
      res.json(mockState.shelters);
    }
  } catch (error) {
    console.error('GET shelters error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Notification settings endpoints (simple GET/PUT)
app.get('/api/notification-settings', authenticate, async (req, res) => {
  try {
    if (!useMock) {
      // If a DB is present, return a placeholder object (DB-backed implementation omitted)
      res.json({ emailUpdates: true, pushNotifications: true, smsAlerts: false, adoptionMatches: true, rescueUpdates: true });
    } else {
      const userId = req.user?.id;
      const settings = mockState.notificationSettings[userId] || { emailUpdates: true, pushNotifications: true, smsAlerts: false, adoptionMatches: true, rescueUpdates: true };
      res.json(settings);
    }
  } catch (e) {
    console.error('notification settings get error', e);
    res.status(500).json({ error: 'Failed to get settings' });
  }
});

app.put('/api/notification-settings', authenticate, async (req, res) => {
  try {
    const body = req.body || {};
    if (!useMock) {
      // DB-backed update omitted; return success
      res.json(body);
    } else {
      const userId = req.user?.id;
      mockState.notificationSettings[userId] = body;
      res.json(body);
    }
  } catch (e) {
    console.error('notification settings put error', e);
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend server is running' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

const server = createServer(app);

server.listen(port, () => {
  console.log(`✅ Backend server running on http://localhost:${port}`);
  console.log(`📡 API endpoints available at http://localhost:${port}/api/*`);
});

export default app;
