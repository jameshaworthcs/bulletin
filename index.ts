#!/usr/bin/env node
// Bulletin by James Haworth //

const express = require('express');
const session = require('express-session');
const passport = require('passport');
const bodyParser = require('body-parser');
const GoogleStrategy = require('passport-google-oauth2').Strategy;
const path = require('path');
const moment = require('moment');
const db = require('./databases/database');

const app = express();

// ------------------------
// Development Mock Auth Config
// ------------------------
/**
 * Set to true to enable DEV MOCK AUTH middleware.
 * When enabled, it automatically simulates an authenticated user
 * with the specified role (Teacher, Student or Personal). This bypasses
 * Google authentication.
 */
const DEV_MOCK_AUTH_ENABLED = true; // Toggle to false to disable mock auth
/**
 * Define the role to simulate: 'Teacher', 'Student' or 'Personal'.
 */
let DEV_MOCK_USER_ROLE: 'Teacher' | 'Student' | 'Personal' = 'Teacher';

// ------------------------
// Body Parser Middlewares
// ------------------------
const jsonParser = bodyParser.json();
const urlencodedParser = bodyParser.urlencoded({ extended: false });


// Configure session middleware (use environment variable for secret in production)
app.use(
  session({
    secret: process.env.SECRET || 'secret',
    resave: false,
    saveUninitialized: true,
  })
);

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Passport for authentication handling
app.use(passport.initialize());
app.use(passport.session());

/**
 * DEV MOCK AUTH middleware.
 *
 * When DEV_MOCK_AUTH_ENABLED is true, this middleware simulates an authenticated
 * user by attaching a mock user to the request. Choose the user role by setting
 * DEV_MOCK_USER_ROLE. This will override the need to use Google OAuth for local development.
 */
if (DEV_MOCK_AUTH_ENABLED) {
  app.use((req, res, next) => {
    let mockUser;
    switch (DEV_MOCK_USER_ROLE) {
      case 'Teacher':
        mockUser = {
          id: 'dev-teacher-001',
          email: 'teacher@richardhale.co.uk',
          displayName: 'Dev Teacher',
          picture: 'https://via.placeholder.com/150',
        };
        break;
      case 'Student':
        mockUser = {
          id: 'dev-student-001',
          email: 'student@rhsstudents.co.uk',
          displayName: 'Dev Student',
          picture: 'https://via.placeholder.com/150',
        };
        break;
      case 'Personal':
        mockUser = {
          id: 'dev-personal-001',
          email: 'personal@example.com',
          displayName: 'Dev Personal',
          picture: 'https://via.placeholder.com/150',
        };
        break;
      default:
        return next();
    }
    req.user = mockUser;
    // Override req.isAuthenticated to always return true in development mode.
    req.isAuthenticated = () => true;
    next();
  });
}

// Set Google OAuth API Keys (environment variables in production)
const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  'REDACTED';
const GOOGLE_CLIENT_SECRET =
  process.env.GOOGLE_CLIENT_SECRET || 'REDACTED';

/**
 * Authenticates a user using Google OAuth2 profile.
 * @param {object} req - Request object.
 * @param {string} accessToken - Access token.
 * @param {string} refreshToken - Refresh token.
 * @param {object} profile - User profile.
 * @param {function} done - Callback to be invoked.
 */
const authUser = (req, accessToken, refreshToken, profile, done) => {
  return done(null, profile);
};

passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      callbackURL: 'https://bulletin.richardhale.co.uk/auth/google/callback',
      passReqToCallback: true,
    },
    authUser
  )
);

/**
 * Serializes user information into session.
 * @param {object} user - Authenticated user.
 * @param {function} done - Callback function.
 */
passport.serializeUser((user, done) => {
  done(null, user);
});

/**
 * Deserializes user information from session.
 * @param {object} user - User object stored in session.
 * @param {function} done - Callback function.
 */
passport.deserializeUser((user, done) => {
  done(null, user);
});

// Start the NODE JS Bulletin App
const port = process.env.PORT || 3000;
app.listen(port, () =>
  console.log(
    `RHSBulletin started on port ${port} with web address REDACTED`
  )
);

/**
 * Initiates Google OAuth authentication.
 */
app.get(
  '/auth/google',
  passport.authenticate('google', { scope: ['email', 'profile'] })
);

/**
 * Handles the OAuth callback and authenticates the user.
 */
app.get(
  '/auth/google/callback',
  passport.authenticate('google', {
    successRedirect: '/',
    failureRedirect: '/',
  })
);

/**
 * Logs user actions to the database.
 * @param {object} req - Request object.
 * @param {object} res - Response object.
 * @param {string} action - Action key to log.
 */
function log(req, res, action) {
  // try {
  //   const timestamp = moment(Date.now())
  //     .add(1, 'hours')
  //     .format('YYYY-MM-DD HH:mm:ss');
  //   const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  //   const email = req.user?.email || 'unknown';
  //   const displayName = req.user?.displayName || 'unknown';

  //   // Conceal personal email and IP if needed
  //   const concealedEmail =
  //     email === 'REDACTED@rhsstudents.co.uk'
  //       ? 'REDACTED@rhsstudents.co.uk'
  //       : email;
  //   const concealedIP = ip === 'REDACTED' ? 'REDACTED' : ip;

  //   const sql = `INSERT INTO LOG (timestamp, email, name, ip, actionkey) VALUES (?, ?, ?, ?, ?)`;
  //   db.query(sql, [timestamp, concealedEmail, displayName, concealedIP, action], (err) => {
  //     if (err) {
  //       console.error('Logging error:', err);
  //       return res.render('root.ejs');
  //     }
  //   });
  // } catch (error) {
  //   console.error('Logging exception:', error);
  //   return res.render('root.ejs');
  // }
}

/**
 * Renders the appropriate dashboard based on the user's role.
 * @param {object} req - Request object.
 * @param {object} res - Response object.
 * @param {string} page - Template page to render.
 */
function selectR(req, res, page) {
  const role = checkRole(req.user.email);
  if (role === 'Student') {
    fetchBulletin((bulletin) => {
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      console.log(`${req.user.displayName} (${req.user.email}) log view w/ IP ${ip}`);
      log(req, res, 'A');
      fetchWeekNumber((weeknumber) => {
        res.render('student-dashboard.ejs', {
          noticedata: bulletin,
          weeknumber,
          name: req.user.displayName,
          email: req.user.email,
          avatar: req.user.picture,
        });
      });
    });
  } else if (role === 'Teacher') {
    log(req, res, 'B');
    fetchBulletin((bulletin) => {
      console.log(`User ${req.user.email} has viewed the bulletin`);
      res.render(page, {
        previousBulletin: bulletin,
        name: req.user.displayName,
        email: req.user.email,
      });
    });
  } else {
    console.log('Personal email used:', req.user.email);
    res.render('personal-email.ejs', { name: req.user.displayName, email: req.user.email });
    log(req, res, 'Z');
  }
}

// Root page route
app.get('/', (req, res) => {
  console.log(new Date().getSeconds());
  const page = 'teacher-dashboard.ejs';
  if (req.isAuthenticated()) {
    return selectR(req, res, page);
  }
  res.render('root.ejs');
});

// App page route
app.get('/app', (req, res) => {
  console.log(new Date().getSeconds());
  const page = 'teacher-dashboard.ejs';
  if (req.isAuthenticated()) {
    return selectR(req, res, page);
  }
  res.render('app.ejs');
});

// Teacher analytics page route
app.get('/teacher/analytics', (req, res) => {
  console.log(new Date().getSeconds());
  const page = 'teacher/analytics.ejs';
  log(req, res, 'S');
  if (req.isAuthenticated()) {
    return selectR(req, res, page);
  }
  res.render('root.ejs');
});

// Teacher student lookup page route
app.get('/teacher/student-lookup', (req, res) => {
  console.log(new Date().getSeconds());
  const page = 'teacher/student-lookup.ejs';
  log(req, res, 'V');
  if (req.isAuthenticated()) {
    return selectR(req, res, page);
  }
  res.render('root.ejs');
});

// Teacher publish page route
app.get('/teacher/publish', (req, res) => {
  console.log(new Date().getSeconds());
  const page = 'teacher/publish.ejs';
  if (req.isAuthenticated()) {
    log(req, res, 'P');
    return selectR(req, res, page);
  }
  res.render('teacher/unauth.ejs');
});

// Teacher week number page route
app.get('/teacher/week-number', (req, res) => {
  console.log(new Date().getSeconds());
  const page = 'teacher/week-number.ejs';
  if (req.isAuthenticated()) {
    log(req, res, 'W');
    return selectR(req, res, page);
  }
  res.render('teacher/unauth.ejs');
});

// Logged out success page route
app.get('/logged-out-success', (req, res) => {
  res.render('logged-out-success.ejs');
});

// Contact page route
app.get('/contact', (req, res) => {
  res.render('contact.ejs');
});

// Privacy policy page route
app.get('/privacy-policy', (req, res) => {
  res.render('privacy-policy.ejs');
});

// Student settings page route
app.get('/student/settings', (req, res) => {
  res.render('student/settings.ejs');
});

// App download testers redirect
app.get('/app-download-testers', (req, res) => {
  res.redirect('https://testflight.apple.com/join/1VrO2rcs');
});

/**
 * Middleware to check if the user is authenticated.
 * @param {object} req - Request object.
 * @param {object} res - Response object.
 * @param {function} next - Next middleware function.
 */
const checkAuthenticated = (req, res, next) => {
  console.log(req.isAuthenticated());
  if (req.isAuthenticated()) {
    return next();
  }
  res.render('root.ejs');
};

/**
 * Determines user role based on email domain.
 * @param {string} email - User's email address.
 * @returns {string} - 'Student', 'Teacher', or 'Personal'
 */
function checkRole(email) {
  const parts = email.split('@');
  const domain = parts[1];
  if (domain === 'rhsstudents.co.uk') {
    return 'Student';
  } else if (domain === 'richardhale.co.uk' || domain === 'REDACTED') {
    return 'Teacher';
  } else {
    return 'Personal';
  }
}

/**
 * Fetches the latest bulletin from the database.
 * @param {function} callback - Callback function receiving the bulletin data.
 */
function fetchBulletin(callback) {
  const sql = `SELECT bulletin FROM notices ORDER BY id DESC LIMIT 1;`;
  db.query(sql, (err, result) => {
    if (err) throw err;
    const bulletin =
      result && result.length > 0 && typeof result[0].bulletin !== 'undefined'
        ? String(result[0].bulletin)
        : '';
    return callback(bulletin);
  });
}

/**
 * Fetches the current week number from the database.
 * @param {function} callback - Callback function receiving the week number.
 */
function fetchWeekNumber(callback) {
  const sql = `SELECT WeekNumber FROM WEEK LIMIT 1;`;
  db.query(sql, (err, weekResult) => {
    if (err) throw err;
    const weeknumber =
      weekResult && weekResult.length > 0 && typeof weekResult[0].WeekNumber !== 'undefined'
        ? String(weekResult[0].WeekNumber)
        : '';
    return callback(weeknumber);
  });
}

// Submit bulletin route (Teacher only)
app.post('/submitbulletin', urlencodedParser, (req, res, next) => {
  log(req, res, 'Q');
  if (checkRole(req.user.email) === 'Teacher') {
    console.log(req.body.datanotice);
    const bulletinData = req.body.datanotice;
    const sql = `INSERT INTO notices (bulletin) VALUES (?)`;
    db.query(sql, [bulletinData], (err) => {
      if (err) throw err;
      console.log('Record inserted - teacher');
      res.redirect('/');
    });
  }
});

// Submit week number route (Teacher only)
app.post('/submitweeknumber', urlencodedParser, (req, res, next) => {
  log(req, res, 'X');
  if (checkRole(req.user.email) === 'Teacher') {
    console.log(req.body.weeknumber);
    const weekNumber = req.body.weeknumber;
    const sql = `UPDATE WEEK SET WeekNumber = ?`;
    db.query(sql, [weekNumber], (err) => {
      if (err) throw err;
      console.log('Week number record updated - teacher');
      res.redirect('/');
    });
  }
});

// Logout route
app.post('/logout', (req, res, next) => {
  try {
    log(req, res, 'F');
  } catch (err) {
    console.error('Logout logging error:', err);
  }
  req.logOut(req.user, (err) => {
    if (err) return next(err);
    res.redirect('/logged-out-success');
  });
});

// Log data route (restricted access)
app.get('/logdata', (req, res) => {
  try {
    if (req.user?.email === 'REDACTED@rhsstudents.co.uk') {
      const sql = `SELECT timestamp, email, name, ip, ACTION.action FROM LOG INNER JOIN ACTION ON LOG.actionkey = ACTION.actionkey ORDER BY timestamp DESC;`;
      db.query(sql, (err, result) => {
        if (err) throw err;

        res.json(result);
      });
    } else {
      res.render('teacher/not-allowed.ejs');
    }
  } catch (err) {
    console.error('Unauthorized access to logdata:', err);
    res.render('denied.ejs');
    console.log('Unauthorized user tried to access logdata, was rejected');
  }
});

// Admin log view route (restricted access)
app.get('/admin/log', (req, res) => {
  try {
    if (req.user?.email === 'REDACTED@rhsstudents.co.uk') {
      try {
        log(req, res, 'R');
        res.render('admin/log.ejs', { name: req.user.displayName, email: req.user.email });
      } catch (err) {
        res.render('denied.ejs');
      }
    } else {
      log(req, res, 'G');
      res.render('teacher/not-allowed.ejs', { name: req.user.displayName, email: req.user.email });
    }
  } catch (err) {
    res.render('denied.ejs');
  }
});

// 404 error handler
app.use((req, res) => {
  res.status(404).render('404.ejs', { url: req.url });
});

// Archived Code (if needed):
// app.get("/dashboard", checkAuthenticated, (req, res) => {
//   const domain = readDomain(req.user.email);
//   res.render("dashboard.ejs", { name: req.user.displayName, email: req.user.email, domain: domain });
// });

// Uncomment below to log session and user data for debugging purposes
// let count = 1;
// const showLogs = (req, res, next) => {
//   console.log("\n==============================");
//   console.log(`------------>  ${count++}`);
//   console.log("\n req.session.passport -------> ", req.session.passport);
//   console.log("\n req.user -------> ", req.user);
//   console.log("\n Session and Cookie:", req.session.id, req.session.cookie);
//   console.log("===========================================\n");
//   next();
// };
// app.use(showLogs);
