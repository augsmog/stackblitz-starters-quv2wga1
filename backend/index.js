// backend/index.js
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const SteamStrategy = require('passport-steam').Strategy;
const fetch = require('node-fetch');
const path = require('path');

const {
  STEAM_API_KEY,
  STEAM_REALM,
  STEAM_RETURN_URI,
  SESSION_SECRET
} = process.env;

const PORT = process.env.PORT || 3000;

if (!STEAM_API_KEY) console.warn('[WARN] STEAM_API_KEY missing');
if (!STEAM_REALM) console.warn('[WARN] STEAM_REALM missing');
if (!STEAM_RETURN_URI) console.warn('[WARN] STEAM_RETURN_URI missing');

const app = express();

// Basic cookie session for your app user
app.use(session({
  secret: SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { sameSite: 'lax' }
}));

// For demo: create a fake user session if not present.
// Replace with your real authentication.
app.use((req, _res, next) => {
  if (!req.session.appUserId) {
    req.session.appUserId = 'demo-user-123'; // replace when you have real login
  }
  next();
});

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(new SteamStrategy(
  {
    returnURL: STEAM_RETURN_URI,
    realm: STEAM_REALM,
    apiKey: STEAM_API_KEY
  },
  (identifier, profile, done) => {
    // profile.id is steamid64
    return done(null, { steamid: profile.id, displayName: profile.displayName, photos: profile.photos });
  }
));

app.use(passport.initialize());
app.use(passport.session());

// In-memory mapping: appUserId -> steamid64
// Replace with your DB persistence.
const links = new Map();

function requireAppUser(req, res, next) {
  if (!req.session.appUserId) return res.status(401).json({ error: 'Login required' });
  next();
}

// --------- Auth routes ----------
app.get('/auth/steam', requireAppUser, passport.authenticate('steam'));

app.get('/auth/steam/return',
  passport.authenticate('steam', { failureRedirect: '/dashboard.html#steam=error' }),
  (req, res) => {
    const uid = req.session.appUserId;
    links.set(uid, { steamid: req.user.steamid, at: Date.now() });
    res.redirect('/dashboard.html#steam=connected');
  }
);

// --------- API routes ----------
app.get('/api/platforms', requireAppUser, (req, res) => {
  const uid = req.session.appUserId;
  const linked = [];
  if (links.get(uid)?.steamid) linked.push('steam');
  // Future: xbox/psn
  res.json({ linked });
});

app.get('/api/steam/sync', requireAppUser, async (req, res) => {
  const uid = req.session.appUserId;
  const link = links.get(uid);
  if (!link?.steamid) return res.status(404).json({ error: 'Steam not linked' });
  if (!STEAM_API_KEY) return res.status(500).json({ error: 'Missing STEAM_API_KEY' });

  const url = new URL('https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/');
  url.searchParams.set('key', STEAM_API_KEY);
  url.searchParams.set('steamid', link.steamid);
  url.searchParams.set('include_appinfo', 'true');
  url.searchParams.set('include_played_free_games', 'true');

  try {
    const r = await fetch(url.href);
    if (!r.ok) return res.status(502).json({ error: 'Steam API error' });
    const data = await r.json();
    const games = (data.response.games || []).map(g => ({
      appid: g.appid,
      name: g.name,
      icon: g.img_icon_url
        ? `https://media.steampowered.com/steamcommunity/public/images/apps/${g.appid}/${g.img_icon_url}.jpg`
        : null,
      playtime_forever_mins: g.playtime_forever || 0,
      playtime_2weeks_mins: g.playtime_2weeks || 0
    }));
    res.json({ steamid: link.steamid, count: games.length, games });
  } catch (e) {
    res.status(500).json({ error: 'Unexpected error contacting Steam' });
  }
});

app.post('/api/steam/disconnect', requireAppUser, (req, res) => {
  const uid = req.session.appUserId;
  links.delete(uid);
  res.json({ ok: true });
});

// --------- Static files ----------
app.use(express.static(path.join(__dirname, '..'))); // serve project root (index.html, dashboard.html, etc.)

app.listen(PORT, () => {
  console.log(`[server] http://localhost:${PORT}`);
  console.log('Realm:', STEAM_REALM, 'Return:', STEAM_RETURN_URI);
});
