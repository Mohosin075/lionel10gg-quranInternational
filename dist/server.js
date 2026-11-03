"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.onlineUsers = void 0;
const colors_1 = __importDefault(require("colors"));
const mongoose_1 = __importDefault(require("mongoose"));
const app_1 = __importStar(require("./app"));
const config_1 = __importDefault(require("./config"));
const socket_io_1 = require("socket.io");
const user_service_1 = require("./app/modules/user/user.service");
const socketHelper_1 = require("./helpers/socketHelper");
require("./task/duaSyncCron");
require("./task/offlinePackCron");
const subscription_seed_1 = require("./app/modules/subscription/subscription.seed");
// Uncaught exceptions
process.on('uncaughtException', error => {
    console.error('🔥 UncaughtException Detected:', error);
    process.exit(1);
});
exports.onlineUsers = new Map();
let server;
async function main() {
    try {
        await mongoose_1.default.connect(config_1.default.database_url);
        console.log(colors_1.default.green('🚀 Database connected successfully'));
        // Check and Create Super Admin
        await user_service_1.UserServices.createAdmin();
        // Stripe plans (€4.99+), retire cheap tiers, seed 14 premium benefits
        try {
            await (0, subscription_seed_1.seedSubscriptionPlans)();
        }
        catch (seedErr) {
            console.error('Subscription seed warning:', seedErr);
        }
        const port = typeof config_1.default.port === 'number' ? config_1.default.port : Number(config_1.default.port);
        server = app_1.default.listen(port, '0.0.0.0', () => {
            console.log(colors_1.default.blue(`💨 Server is running on port: ${port}`));
        });
        // Initialize Socket.io
        exports.io = new socket_io_1.Server(server, {
            cors: app_1.corsOptions,
        });
        // Socket helper
        socketHelper_1.socketHelper.socket(exports.io);
        // @ts-expect-error global io
        global.io = exports.io;
    }
    catch (error) {
        console.error(colors_1.default.red('🤢 Failed to start the server or connect to DB'), error);
    }
    // Handle unhandled promise rejections
    process.on('unhandledRejection', error => {
        if (server) {
            server.close(() => {
                console.error('🔥 UnhandledRejection Detected:', error);
                process.exit(1);
            });
        }
        else {
            console.error('🔥 UnhandledRejection Detected:', error);
            process.exit(1);
        }
    });
}
// Start main
if (process.env.NODE_ENV !== 'test') {
    main();
}
// Graceful shutdown on SIGTERM
process.on('SIGTERM', async () => {
    console.log('👋 SIGTERM received, shutting down server...');
    if (server) {
        server.close();
    }
});
