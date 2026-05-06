"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.requireAuth = void 0;
const jwt_1 = require("../utils/jwt");
const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Yetkisiz erişim. Token bulunamadı.' });
        return;
    }
    const token = authHeader.slice('Bearer '.length);
    try {
        const payload = (0, jwt_1.verifyAccessToken)(token);
        req.user = { id: payload.userId, role: payload.role };
        next();
    }
    catch {
        res.status(401).json({ error: 'Geçersiz veya süresi dolmuş token.' });
    }
};
exports.requireAuth = requireAuth;
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            res.status(403).json({ error: 'Bu işlem için yetkiniz yok.' });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
