"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Faq = exports.Public = void 0;
const mongoose_1 = require("mongoose");
const publicSchema = new mongoose_1.Schema({
    content: { type: String, required: true },
    type: {
        type: String,
        required: true,
        index: true,
    },
    title: { type: String },
    lastUpdated: { type: Date, default: Date.now },
}, {
    timestamps: true,
});
exports.Public = (0, mongoose_1.model)('Public', publicSchema);
const faqSchema = new mongoose_1.Schema({
    question: { type: String },
    answer: { type: String },
    createdAt: { type: Date },
    updatedAt: { type: Date },
}, {
    timestamps: true,
});
exports.Faq = (0, mongoose_1.model)('Faq', faqSchema);
