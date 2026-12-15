import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

interface MediaItem {
  id: number;
  activityId: number;
  mediaType: 'image' | 'video';
  url: string;
  captionBn: string | null;
  captionEn: string | null;
  sortOrder: number;
  createdAt: string;
}

interface Activity {
  id: number;
  titleBn: string;
  titleEn: string;
  slug: string;
  category: string;
  summaryBn: string;
  descriptionBn: string;
  summaryEn: string;
  descriptionEn: string;
  activityDate: string;
  location: string;
  videoUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  createdByAdminId: number | null;
  createdAt: string;
  updatedAt: string;
  media: MediaItem[];
}

interface Member {
  id: number;
  name: string;
  designation: string;
  location: string;
  bio: string | null;
  photoUrl: string | null;
  phone: string | null;
}

interface BloodDonor {
  id: number;
  name: string;
  bloodGroup: string;
  phone: string;
  location: string;
  photoUrl: string | null;
  lastDonationDate: string | null;
  donationCount: number;
  status?: 'approved' | 'pending';
}

interface Transaction {
  id: number;
  type: 'income' | 'expense';
  category: string;
  descriptionBn: string;
  descriptionEn: string;
  contributorLabel: string | null;
  amount: number;
  transactionDate: string;
  receiptUrl: string | null;
}

interface MemberLedgerRow {
  id: number;
  name: string;
  monthlyPledge: number;
  months: Record<string, number>;
  total: number;
}

interface Announcement {
  id: number;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  priority: 'urgent' | 'normal';
  publishedAt: string;
  isPublished: boolean;
  createdAt: string;
}

interface DonorRequest {
  id: number;
  donorName: string;
  phone: string;
  requestType: 'remove' | 'update';
  details: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

interface ContactMessage {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface StoreData {
  settings: Record<string, Record<string, unknown>>;
  announcements: Announcement[];
  activities: Activity[];
  members: Member[];
  donors: BloodDonor[];
  transactions: Transaction[];
  memberLedger: MemberLedgerRow[];
  bloodGroupCounts: Record<string, number>;
  donorRequests: DonorRequest[];
  messages: ContactMessage[];
  adminPasscodeHash?: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const SEED_PATH = path.resolve(process.cwd(), 'server/seed.json');

const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const activeTokens = new Set<string>();

function loadStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const raw = fs.readFileSync(SEED_PATH, 'utf8');
    fs.writeFileSync(STORE_PATH, raw, 'utf8');
    return JSON.parse(raw) as StoreData;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as StoreData;
}

function saveStore(store: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPasscode(code: string): string {
  return crypto.createHmac('sha256', 'at-taqwa-admin-salt').update(code).digest('hex');
}

function computeOverview(store: StoreData) {
  const publishedActivities = store.activities
    .filter((a) => a.isPublished !== false)
    .sort((a, b) => b.activityDate.localeCompare(a.activityDate));

  const featuredActivities = publishedActivities.filter((a) => a.isFeatured);
  const approvedDonors = store.donors.filter((d) => d.status !== 'pending');

  const bloodGroupCounts: Record<string, number> = {};
  for (const d of approvedDonors) {
    bloodGroupCounts[d.bloodGroup] = (bloodGroupCounts[d.bloodGroup] || 0) + 1;
  }

  let totalCollected = 0;
  let totalSpent = 0;
  const expenseByCategory: Record<string, number> = {};

  for (const tx of store.transactions) {
    if (tx.type === 'income') {
      totalCollected += Number(tx.amount) || 0;
    } else if (tx.type === 'expense') {
      const amt = Number(tx.amount) || 0;
      totalSpent += amt;
      expenseByCategory[tx.category] = (expenseByCategory[tx.category] || 0) + amt;
    }
  }

  return {
    settings: store.settings,
    stats: {
      totalMembers: store.members.length,
      totalBloodDonors: approvedDonors.length,
      totalProjectsCompleted: publishedActivities.length,
      totalCollected,
      totalSpent,
      remainingFund: totalCollected - totalSpent,
    },
    featuredActivities: featuredActivities.length > 0 ? featuredActivities : publishedActivities,
    recentActivities: publishedActivities,
    announcements: store.announcements
      .filter((a) => a.isPublished !== false)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    bloodGroupCounts,
    expenseByCategory,
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token || !activeTokens.has(token)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const publicAssetsDir = path.resolve(process.cwd(), 'public/assets');
  if (fs.existsSync(publicAssetsDir)) {
    app.use('/assets', express.static(publicAssetsDir));
  }

  // Ensure initial store exists
  loadStore();

  // Public API routes
  app.get('/api/public/overview', (_req, res) => {
    const store = loadStore();
    res.json(computeOverview(store));
  });

  app.get('/api/public/activities', (_req, res) => {
    const store = loadStore();
    const activities = store.activities
      .filter((a) => a.isPublished !== false)
      .sort((a, b) => b.activityDate.localeCompare(a.activityDate));
    res.json({ activities });
  });

  app.get('/api/public/activities/:slug', (req, res) => {
    const store = loadStore();
    const slug = decodeURIComponent(req.params.slug);
    const activity = store.activities.find((a) => a.slug === slug && a.isPublished !== false);
    if (!activity) {
      res.status(404).json({ error: 'Activity not found' });
      return;
    }
    res.json({ activity });
  });

  app.get('/api/public/members', (_req, res) => {
    const store = loadStore();
    res.json({ members: store.members });
  });

  app.get('/api/public/blood-donors', (_req, res) => {
    const store = loadStore();
    const donors = store.donors.filter((d) => d.status !== 'pending');
    res.json({ donors });
  });

  app.post('/api/public/blood-donors/register', (req, res) => {
    const store = loadStore();
    const { name, bloodGroup, phone, location, lastDonationDate, photoUrl, consentToPublish } = req.body ?? {};
    if (!name || !bloodGroup || !phone || !location || !consentToPublish) {
      res.status(400).json({ error: 'Required fields missing' });
      return;
    }
    const nextId = store.donors.reduce((max, d) => Math.max(max, d.id), 0) + 1;
    const newDonor: BloodDonor = {
      id: nextId,
      name: String(name).trim(),
      bloodGroup: String(bloodGroup).trim(),
      phone: String(phone).trim(),
      location: String(location).trim(),
      photoUrl: photoUrl ? String(photoUrl) : null,
      lastDonationDate: lastDonationDate ? String(lastDonationDate).trim() : null,
      donationCount: 0,
      status: 'pending',
    };
    store.donors.push(newDonor);
    saveStore(store);
    res.status(201).json({ ok: true, donor: newDonor });
  });

  app.post('/api/public/blood-donors/request', (req, res) => {
    const store = loadStore();
    const { donorName, phone, requestType, details } = req.body ?? {};
    if (!donorName || !phone || !details) {
      res.status(400).json({ error: 'Required fields missing' });
      return;
    }
    const nextId = store.donorRequests.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    const item: DonorRequest = {
      id: nextId,
      donorName: String(donorName).trim(),
      phone: String(phone).trim(),
      requestType: requestType === 'update' ? 'update' : 'remove',
      details: String(details).trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.donorRequests.unshift(item);
    saveStore(store);
    res.status(201).json({ ok: true, request: item });
  });

  app.get('/api/public/transparency', (_req, res) => {
    const store = loadStore();
    let totalIncome = 0;
    let totalExpense = 0;
    const expenseByCategory: Record<string, number> = {};
    for (const tx of store.transactions) {
      if (tx.type === 'income') {
        totalIncome += Number(tx.amount) || 0;
      } else if (tx.type === 'expense') {
        const amt = Number(tx.amount) || 0;
        totalExpense += amt;
        expenseByCategory[tx.category] = (expenseByCategory[tx.category] || 0) + amt;
      }
    }
    res.json({
      summary: {
        totalIncome,
        totalExpense,
        currentBalance: totalIncome - totalExpense,
        expenseByCategory,
      },
      transactions: [...store.transactions].sort((a, b) =>
        b.transactionDate.localeCompare(a.transactionDate)
      ),
      memberLedger: store.memberLedger,
    });
  });

  app.post('/api/public/contact', (req, res) => {
    const store = loadStore();
    const { name, phone, email, subject, message } = req.body ?? {};
    if (!name || !subject || !message) {
      res.status(400).json({ error: 'Name, subject, and message are required' });
      return;
    }
    const nextId = store.messages.reduce((max, m) => Math.max(max, m.id), 0) + 1;
    const entry: ContactMessage = {
      id: nextId,
      name: String(name).trim(),
      phone: String(phone || '').trim(),
      email: String(email || '').trim(),
      subject: String(subject).trim(),
      message: String(message).trim(),
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    store.messages.unshift(entry);
    saveStore(store);
    res.status(201).json({ ok: true, message: entry });
  });

  // Admin auth status & setup/login
  app.get('/api/admin/auth-status', (_req, res) => {
    const store = loadStore();
    const hasPasscode = Boolean(process.env.ADMIN_PASSCODE || store.adminPasscodeHash);
    res.json({ needsSetup: !hasPasscode });
  });

  app.post('/api/admin/login', (req, res) => {
    const store = loadStore();
    const { passcode } = req.body ?? {};
    const trimmed = String(passcode || '').trim();
    if (trimmed.length < 4) {
      res.status(400).json({ error: 'Passcode must be at least 4 characters' });
      return;
    }

    const envCode = process.env.ADMIN_PASSCODE;
    if (envCode) {
      if (trimmed !== envCode) {
        res.status(401).json({ error: 'Invalid admin passcode' });
        return;
      }
    } else if (!store.adminPasscodeHash) {
      store.adminPasscodeHash = hashPasscode(trimmed);
      saveStore(store);
    } else if (hashPasscode(trimmed) !== store.adminPasscodeHash) {
      res.status(401).json({ error: 'Invalid admin passcode' });
      return;
    }

    const token = crypto.createHmac('sha256', sessionSecret).update(`${Date.now()}-${Math.random()}`).digest('hex');
    activeTokens.add(token);
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const auth = req.headers.authorization;
    const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (token) activeTokens.delete(token);
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const store = loadStore();
    const ov = computeOverview(store);
    res.json({
      financial: {
        totalIncome: ov.stats.totalCollected,
        totalExpense: ov.stats.totalSpent,
        currentBalance: ov.stats.remainingFund,
      },
      counts: {
        pendingDonors: store.donors.filter((d) => d.status === 'pending').length,
        removalRequests: store.donorRequests.filter((r) => r.status === 'pending').length,
        unreadMessages: store.messages.filter((m) => !m.isRead).length,
        totalMembers: store.members.length,
        totalActivities: store.activities.length,
      },
      activities: store.activities,
      donors: store.donors,
      donorRequests: store.donorRequests,
      messages: store.messages,
      announcements: store.announcements,
      transactions: [...store.transactions].sort((a, b) =>
        b.transactionDate.localeCompare(a.transactionDate)
      ),
      memberLedger: store.memberLedger,
      members: store.members,
    });
  });

  app.post('/api/admin/activities', requireAdmin, (req, res) => {
    const store = loadStore();
    const body = req.body ?? {};
    const nextId = store.activities.reduce((max, a) => Math.max(max, a.id), 0) + 1;
    const now = new Date().toISOString();
    const rawSlug = String(body.slug || body.titleEn || `activity-${nextId}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = rawSlug || `activity-${nextId}`;

    const mediaInput = Array.isArray(body.media) ? body.media : [];
    const media: MediaItem[] = mediaInput.map((m: Partial<MediaItem>, idx: number) => ({
      id: Date.now() + idx,
      activityId: nextId,
      mediaType: m.mediaType === 'video' ? 'video' : 'image',
      url: String(m.url || ''),
      captionBn: m.captionBn ? String(m.captionBn) : null,
      captionEn: m.captionEn ? String(m.captionEn) : null,
      sortOrder: idx + 1,
      createdAt: now,
    })).filter((m: MediaItem) => Boolean(m.url));

    const newActivity: Activity = {
      id: nextId,
      titleBn: String(body.titleBn || ''),
      titleEn: String(body.titleEn || body.titleBn || ''),
      slug,
      category: String(body.category || 'Community Development'),
      summaryBn: String(body.summaryBn || ''),
      descriptionBn: String(body.descriptionBn || body.summaryBn || ''),
      summaryEn: String(body.summaryEn || body.summaryBn || ''),
      descriptionEn: String(body.descriptionEn || body.descriptionBn || ''),
      activityDate: String(body.activityDate || now.slice(0, 10)),
      location: String(body.location || 'উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর'),
      videoUrl: body.videoUrl ? String(body.videoUrl) : null,
      isFeatured: Boolean(body.isFeatured),
      isPublished: body.isPublished !== false,
      createdByAdminId: null,
      createdAt: now,
      updatedAt: now,
      media,
    };

    store.activities.unshift(newActivity);
    saveStore(store);
    res.status(201).json({ activity: newActivity });
  });

  app.put('/api/admin/activities/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const idx = store.activities.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Activity not found' });
      return;
    }
    const existing = store.activities[idx];
    const body = req.body ?? {};
    const now = new Date().toISOString();

    const mediaInput = Array.isArray(body.media) ? body.media : existing.media;
    const media: MediaItem[] = mediaInput.map((m: Partial<MediaItem>, i: number) => ({
      id: m.id || Date.now() + i,
      activityId: id,
      mediaType: m.mediaType === 'video' ? 'video' : 'image',
      url: String(m.url || ''),
      captionBn: m.captionBn ? String(m.captionBn) : null,
      captionEn: m.captionEn ? String(m.captionEn) : null,
      sortOrder: i + 1,
      createdAt: m.createdAt || now,
    })).filter((m: MediaItem) => Boolean(m.url));

    store.activities[idx] = {
      ...existing,
      titleBn: body.titleBn ?? existing.titleBn,
      titleEn: body.titleEn ?? existing.titleEn,
      category: body.category ?? existing.category,
      summaryBn: body.summaryBn ?? existing.summaryBn,
      descriptionBn: body.descriptionBn ?? existing.descriptionBn,
      summaryEn: body.summaryEn ?? existing.summaryEn,
      descriptionEn: body.descriptionEn ?? existing.descriptionEn,
      activityDate: body.activityDate ?? existing.activityDate,
      location: body.location ?? existing.location,
      videoUrl: body.videoUrl !== undefined ? body.videoUrl : existing.videoUrl,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
      isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : existing.isPublished,
      updatedAt: now,
      media,
    };

    saveStore(store);
    res.json({ activity: store.activities[idx] });
  });

  app.delete('/api/admin/activities/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    store.activities = store.activities.filter((a) => a.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/blood-donors/:id/approve', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const donor = store.donors.find((d) => d.id === id);
    if (!donor) {
      res.status(404).json({ error: 'Donor not found' });
      return;
    }
    donor.status = 'approved';
    saveStore(store);
    res.json({ donor });
  });

  app.delete('/api/admin/blood-donors/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    store.donors = store.donors.filter((d) => d.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/messages/:id/read', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const msg = store.messages.find((m) => m.id === id);
    if (msg) {
      msg.isRead = true;
      saveStore(store);
    }
    res.json({ ok: true });
  });

  // Financial transactions CRUD (automatically syncs public Home KPIs & Transparency page)
  app.post('/api/admin/transactions', requireAdmin, (req, res) => {
    const store = loadStore();
    const body = req.body ?? {};
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid positive amount is required' });
      return;
    }
    const nextId = store.transactions.reduce((max, t) => Math.max(max, t.id), 0) + 1;
    const tx: Transaction = {
      id: nextId,
      type: body.type === 'income' ? 'income' : 'expense',
      category: String(body.category || (body.type === 'income' ? 'General Donation' : 'Other Humanitarian Activities')),
      descriptionBn: String(body.descriptionBn || '').trim() || 'আর্থিক লেনদেন',
      descriptionEn: String(body.descriptionEn || body.descriptionBn || '').trim() || 'Financial transaction',
      contributorLabel: body.contributorLabel ? String(body.contributorLabel).trim() : null,
      amount: Math.round(amount),
      transactionDate: String(body.transactionDate || new Date().toISOString().slice(0, 10)),
      receiptUrl: body.receiptUrl ? String(body.receiptUrl).trim() : null,
    };
    store.transactions.unshift(tx);
    saveStore(store);
    res.status(201).json({ transaction: tx });
  });

  app.put('/api/admin/transactions/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const idx = store.transactions.findIndex((t) => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Transaction not found' });
      return;
    }
    const existing = store.transactions[idx];
    const body = req.body ?? {};
    const nextAmount = body.amount !== undefined ? Number(body.amount) : existing.amount;
    if (!Number.isFinite(nextAmount) || nextAmount < 0) {
      res.status(400).json({ error: 'Invalid amount' });
      return;
    }
    store.transactions[idx] = {
      ...existing,
      type: body.type === 'income' || body.type === 'expense' ? body.type : existing.type,
      category: body.category ?? existing.category,
      descriptionBn: body.descriptionBn !== undefined ? String(body.descriptionBn) : existing.descriptionBn,
      descriptionEn: body.descriptionEn !== undefined ? String(body.descriptionEn) : existing.descriptionEn,
      contributorLabel:
        body.contributorLabel !== undefined
          ? body.contributorLabel
            ? String(body.contributorLabel).trim()
            : null
          : existing.contributorLabel,
      amount: Math.round(nextAmount),
      transactionDate: body.transactionDate ?? existing.transactionDate,
      receiptUrl:
        body.receiptUrl !== undefined
          ? body.receiptUrl
            ? String(body.receiptUrl).trim()
            : null
          : existing.receiptUrl,
    };
    saveStore(store);
    res.json({ transaction: store.transactions[idx] });
  });

  app.delete('/api/admin/transactions/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    store.transactions = store.transactions.filter((t) => t.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Helper to sync consolidated Member Monthly Savings income with memberLedger total
  function syncConsolidatedSavings(store: StoreData) {
    const totalSavings = store.memberLedger.reduce((sum, r) => sum + (Number(r.total) || 0), 0);
    const consolidated = store.transactions.find(
      (t) => t.type === 'income' && t.category === 'Member Monthly Savings'
    );
    if (consolidated) {
      consolidated.amount = totalSavings;
      consolidated.contributorLabel = `সংগঠনের ${store.memberLedger.length} জন নিবন্ধিত সদস্য`;
    } else if (totalSavings > 0) {
      const nextId = store.transactions.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      store.transactions.unshift({
        id: nextId,
        type: 'income',
        category: 'Member Monthly Savings',
        amount: totalSavings,
        transactionDate: new Date().toISOString().slice(0, 10),
        descriptionBn: 'সদস্যদের মাসিক নির্ধারিত সঞ্চয় তহবিল জমা',
        descriptionEn: 'Consolidated member monthly savings fund collection',
        contributorLabel: `সংগঠনের ${store.memberLedger.length} জন নিবন্ধিত সদস্য`,
        receiptUrl: null,
      });
    }
  }

  // Update member monthly contributions & auto-sync totals
  app.put('/api/admin/member-ledger/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const row = store.memberLedger.find((r) => r.id === id);
    if (!row) {
      res.status(404).json({ error: 'Member ledger entry not found' });
      return;
    }
    const body = req.body ?? {};
    if (body.name !== undefined && String(body.name).trim()) {
      const cleanName = String(body.name).trim();
      row.name = cleanName;
      const member = store.members.find((m) => m.id === id);
      if (member) member.name = cleanName;
    }
    if (body.monthlyPledge !== undefined) {
      row.monthlyPledge = Math.max(0, Math.round(Number(body.monthlyPledge) || 0));
    }
    if (body.months && typeof body.months === 'object') {
      const cleanedMonths: Record<string, number> = {};
      for (let m = 1; m <= 12; m++) {
        const val = Math.max(0, Math.round(Number(body.months[String(m)]) || 0));
        if (val > 0) {
          cleanedMonths[String(m)] = val;
        }
      }
      row.months = cleanedMonths;
    }
    row.total = Object.values(row.months).reduce((sum, val) => sum + (Number(val) || 0), 0);
    syncConsolidatedSavings(store);
    saveStore(store);
    res.json({ row });
  });

  app.post('/api/admin/members', requireAdmin, (req, res) => {
    const store = loadStore();
    const body = req.body ?? {};
    const name = String(body.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Member name is required' });
      return;
    }
    const nextId =
      Math.max(
        store.members.reduce((max, m) => Math.max(max, m.id), 0),
        store.memberLedger.reduce((max, r) => Math.max(max, r.id), 0)
      ) + 1;
    const member: Member = {
      id: nextId,
      name,
      designation: String(body.designation || 'সাধারণ সদস্য').trim(),
      location: String(body.location || 'উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর').trim(),
      bio: null,
      photoUrl: null,
      phone: body.phone ? String(body.phone).trim() : null,
    };
    store.members.push(member);
    const monthlyPledge = Math.max(0, Math.round(Number(body.monthlyPledge) || 100));
    const ledgerRow: MemberLedgerRow = {
      id: nextId,
      name,
      monthlyPledge,
      months: {},
      total: 0,
    };
    store.memberLedger.push(ledgerRow);
    syncConsolidatedSavings(store);
    saveStore(store);
    res.status(201).json({ member, ledgerRow });
  });

  app.delete('/api/admin/members/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    store.members = store.members.filter((m) => m.id !== id);
    store.memberLedger = store.memberLedger.filter((r) => r.id !== id);
    syncConsolidatedSavings(store);
    saveStore(store);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
