require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const errorMiddleware = require('./core/middlewares/error.middleware');
const registerRoutes = require('./routes');

const app = express();

/* ================= VIEW ================= */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

/* ================= SECURITY ================= */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "img-src": ["'self'", "data:", "blob:", "https:"], // Thêm blob: nếu cần
        "script-src": ["'self'", "'unsafe-inline'"], // Cho phép script inline nếu EJS cần
        "style-src": ["'self'", "'unsafe-inline'"], // Cho phép CSS inline
      },
    },
    crossOriginEmbedderPolicy: false, // Tắt cái này nếu bạn load ảnh từ domain khác
    crossOriginResourcePolicy: { policy: "cross-origin" } 
  })
);

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.set('trust proxy', 1);

/* ================= RATE LIMIT ================= */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

app.use(globalLimiter);
app.use('/api/auth', authLimiter);

/* ================= PARSER ================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ================= Debug ================= */
app.use((req, res, next) => {
  console.log("➡️", req.method, req.originalUrl);
  next();
});

/* ================= ROUTES ================= */
registerRoutes(app);

/* ================= EJS PAGE ================= */
app.get('/', (req, res) => {
  res.render('customer/home', { title: 'home', error: null });
});

/* ================= ERROR ================= */
app.use(errorMiddleware);

module.exports = app;