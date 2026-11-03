"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = void 0;
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_1 = __importDefault(require("express"));
const http_status_codes_1 = require("http-status-codes");
const path_1 = __importDefault(require("path"));
const express_session_1 = __importDefault(require("express-session"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const morgan_1 = __importDefault(require("morgan"));
const passport_1 = __importDefault(require("./app/modules/auth/passport.auth/config/passport"));
const routes_1 = __importDefault(require("./routes"));
const globalErrorHandler_1 = __importDefault(require("./app/middleware/globalErrorHandler"));
const config_1 = __importDefault(require("./config"));
const subscription_controller_1 = require("./app/modules/subscription/subscription.controller");
const payment_controller_1 = require("./app/modules/payment/payment.controller");
const public_service_1 = require("./app/modules/public/public.service");
const public_view_1 = require("./app/modules/public/public.view");
const app = (0, express_1.default)();
// -------------------- CORS --------------------
exports.corsOptions = {
    origin: (origin, callback) => {
        // Allow non-browser requests (mobile apps, Postman, curl, server-to-server)
        if (!origin)
            return callback(null, true);
        const isExplicitlyAllowed = config_1.default.cors_origins.some(allowed => allowed === '*' ||
            allowed.replace(/\/$/, '').toLowerCase() ===
                origin.replace(/\/$/, '').toLowerCase());
        if (isExplicitlyAllowed ||
            config_1.default.node_env === 'development' ||
            origin.includes('localhost') ||
            origin.includes('127.0.0.1') ||
            origin.includes('92.205.234.176')) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers',
    ],
    optionsSuccessStatus: 200,
};
app.use((0, cors_1.default)(exports.corsOptions));
app.options('*', (0, cors_1.default)(exports.corsOptions));
// -------------------- Security Middleware --------------------
// Set security HTTP headers
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
// Rate limiting stays off for the offline-first content APIs.
// To enable later: import rateLimit from 'express-rate-limit' and app.use('/api', limiter)
// Stripe webhooks need the raw body for signature verification
app.post('/api/v1/subscription/webhook', express_1.default.raw({ type: 'application/json' }), subscription_controller_1.SubscriptionController.handleWebhook);
app.post('/api/v1/payment/webhook', express_1.default.raw({ type: 'application/json' }), payment_controller_1.PaymentController.handleWebhook);
// -------------------- Middleware --------------------
// Body parsers
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
const sessionSecret = config_1.default.session_secret || config_1.default.jwt.jwt_secret;
if (!sessionSecret) {
    throw new Error('SESSION_SECRET or JWT_SECRET is required');
}
// Session must come before passport
app.use((0, express_session_1.default)({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: config_1.default.node_env === 'production',
        sameSite: 'lax',
    },
}));
// Initialize Passport
app.use(passport_1.default.initialize());
app.use(passport_1.default.session());
// Cookie parser
app.use((0, cookie_parser_1.default)());
// Logging enabled for troubleshooting
app.use((0, morgan_1.default)('dev'));
// Public profile images only. Documents and media stay off the public web root.
app.use('/images', express_1.default.static(path_1.default.join(process.cwd(), 'uploads/images')));
app.use('/lang-packs', express_1.default.static(path_1.default.join(process.cwd(), 'uploads/lang-packs')));
// -------------------- API Routes --------------------
app.get('/', (req, res) => {
    res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: 'Welcome to the API! The server is running smoothly.',
        timestamp: new Date().toISOString(),
    });
});
app.use('/api/v1', routes_1.default);
// -------------------- Public Compliance Policy HTML Pages --------------------
const handlePolicyPage = async (req, res, defaultType) => {
    try {
        const rawType = defaultType ||
            req.params.type ||
            req.path.replace(/^\//, '').replace(/\/$/, '');
        const resolvedType = rawType === 'privacy' || rawType === 'privacy-policy'
            ? 'privacy-policy'
            : rawType === 'terms' ||
                rawType === 'terms-and-condition' ||
                rawType === 'terms-and-conditions'
                ? 'terms-and-conditions'
                : rawType === 'deletion' ||
                    rawType === 'account-deletion' ||
                    rawType === 'data-deletion'
                    ? 'data-deletion'
                    : rawType;
        const policy = await public_service_1.PublicServices.getAllPublics(resolvedType);
        if (policy) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send((0, public_view_1.renderPolicyHtml)({
                title: policy.title || resolvedType,
                content: policy.content,
                type: resolvedType,
                lastUpdated: policy.lastUpdated || policy.updatedAt,
            }));
            return;
        }
        // Fallback to static privacy-policy.html if exists
        res.sendFile(path_1.default.join(__dirname, 'privacy-policy.html'));
        return;
    }
    catch (error) {
        res.status(http_status_codes_1.StatusCodes.INTERNAL_SERVER_ERROR).send('<h1>Unable to load policy</h1>');
        return;
    }
};
app.get('/privacy-policy', (req, res) => {
    void handlePolicyPage(req, res, 'privacy-policy');
});
app.get('/terms-and-conditions', (req, res) => {
    void handlePolicyPage(req, res, 'terms-and-conditions');
});
app.get('/terms-and-condition', (req, res) => {
    void handlePolicyPage(req, res, 'terms-and-conditions');
});
app.get('/data-deletion', (req, res) => {
    void handlePolicyPage(req, res, 'data-deletion');
});
app.get('/account-deletion', (req, res) => {
    void handlePolicyPage(req, res, 'data-deletion');
});
app.get('/disclaimer', (req, res) => {
    void handlePolicyPage(req, res, 'disclaimer');
});
app.get('/refund-policy', (req, res) => {
    void handlePolicyPage(req, res, 'refund-policy');
});
app.get('/policies/:type', (req, res) => {
    void handlePolicyPage(req, res);
});
app.get('/policy/:type', (req, res) => {
    void handlePolicyPage(req, res);
});
// -------------------- Error Handling --------------------
app.use(globalErrorHandler_1.default);
// Handle not found routes
app.use((req, res) => {
    res.status(http_status_codes_1.StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'API route not found!',
        errorMessages: [
            {
                path: req.originalUrl,
                message: 'API route not found!',
            },
        ],
    });
});
exports.default = app;
