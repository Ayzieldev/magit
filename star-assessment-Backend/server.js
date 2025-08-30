import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

dotenv.config();
const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Rate limiter
const limiter = new RateLimiterMemory({ points: 5, duration: 3600 }); // 5 per hour
app.use(async (req, res, next) => {
  try { await limiter.consume(req.ip); next(); }
  catch { return res.status(429).json({ error: 'Too many requests' }); }
});

// In-memory storage demo (replace with real DB/CRM)
const submissions = [];

app.post('/submit', (req, res) => {
  const { name, email, company, role, data, tag } = req.body || {};
  if (!name || !email || !data) return res.status(400).json({ error: 'Missing required fields' });
  submissions.push({ name, email, company, role, data, tag: tag || 'individual', createdAt: new Date() });
  return res.json({ ok: true, id: submissions.length - 1 });
});

app.get('/generate-pdf', async (req, res) => {
  try {
    const { name = 'Anonymous', data = '{}' } = req.query;
    const reportPath = path.resolve(__dirname, '../assets/pdf-template/report.html');
    const reportUrl = `file://${reportPath}?name=${encodeURIComponent(name)}&data=${encodeURIComponent(data)}`;
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox','--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.goto(reportUrl, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="star-report.pdf"');
    return res.send(pdfBuffer);
  } catch (e) {
    return res.status(500).json({ error: 'PDF generation failed' });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));


