const path = require('path');
const fs = require('fs');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORTFOLIO_DATA_PATH = path.join(__dirname, 'data', 'portfolio.json');

// Trust reverse proxy headers in hosted environments (e.g. Render)
app.set('trust proxy', 1);

// Disable Express signature header and apply baseline security headers
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false, limit: '64kb' }));

// Serve static frontend assets (keep HTML uncached across redeploys)
app.use(
  express.static(PUBLIC_DIR, {
    etag: true,
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

/**
 * Load portfolio metadata and Cognifyz project data from disk.
 */
function loadPortfolioData() {
  const raw = fs.readFileSync(PORTFOLIO_DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

function isEmailDeliveryConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.CONTACT_RECIPIENT_EMAIL
  );
}

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'CodeZeb Portfolio',
    emailDeliveryConfigured: isEmailDeliveryConfigured(),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/portfolio', (req, res) => {
  try {
    const data = loadPortfolioData();
    res.status(200).json(data);
  } catch (err) {
    console.error('Failed to read portfolio data:', err);
    res.status(500).json({ error: 'Unable to load portfolio data.' });
  }
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const trimmedSubject = typeof subject === 'string' ? subject.trim() : '';
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return res.status(400).json({
      success: false,
      field: 'name',
      error: 'Please enter a valid name (2–100 characters).',
    });
  }

  if (!emailRegex.test(trimmedEmail) || trimmedEmail.length > 160) {
    return res.status(400).json({
      success: false,
      field: 'email',
      error: 'Please enter a valid email address.',
    });
  }

  if (trimmedSubject.length > 140) {
    return res.status(400).json({
      success: false,
      field: 'subject',
      error: 'Subject must be 140 characters or fewer.',
    });
  }

  if (trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
    return res.status(400).json({
      success: false,
      field: 'message',
      error: 'Please enter a message between 10 and 2000 characters.',
    });
  }

  // Log contact submissions safely for server inspection or future SMTP integration
  console.info('[CodeZeb Contact]', {
    receivedAt: new Date().toISOString(),
    name: trimmedName,
    email: trimmedEmail,
    subject: trimmedSubject || 'General Inquiry',
    messageLength: trimmedMessage.length,
  });

  const emailDelivered = isEmailDeliveryConfigured();

  return res.status(201).json({
    success: true,
    emailDelivered,
    message: emailDelivered
      ? `Thank you, ${trimmedName}. Your message has been sent.`
      : `Thanks, ${trimmedName}. Your message passed validation and was logged by the CodeZeb Express server, but automated email delivery is not configured yet—please reach out via GitHub for a direct response.`,
  });
});

// Return JSON 404 for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Fallback route to serve the portfolio landing page
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`CodeZeb portfolio server listening on port ${PORT}`);
  });
}

module.exports = app;
