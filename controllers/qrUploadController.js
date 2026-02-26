const crypto = require('crypto');
const { Tunnel, bin, install } = require('cloudflared');
const fs = require('fs');
const Profile = require('../models/Profile');
const { cloudinary } = require('../config/cloudinary');

const FRONTEND_PORT = parseInt(process.env.FRONTEND_PORT || '5173', 10);

// In-memory store for QR sessions
const sessions = new Map();

// Shared tunnel state
let activeTunnel = null;
let tunnelUrl = null;
let tunnelReady = null; // Promise that resolves to URL

/**
 * Opens a Cloudflare Quick Tunnel to the Vite frontend.
 * Reuses existing tunnel if still alive.
 * No account / no password page — just a free trycloudflare.com URL.
 */
const getCloudflaredUrl = async () => {
    // Reuse existing tunnel
    if (tunnelUrl && activeTunnel) return tunnelUrl;

    // Wait if already opening
    if (tunnelReady) return tunnelReady;

    tunnelReady = new Promise(async (resolve, reject) => {
        try {
            // Auto-install cloudflared binary if not present
            if (!fs.existsSync(bin)) {
                console.log('⬇️  Installing cloudflared binary…');
                await install(bin);
            }

            const tunnel = new Tunnel([
                'tunnel', '--url', `http://localhost:${FRONTEND_PORT}`,
            ]);

            tunnel.once('url', (url) => {
                activeTunnel = tunnel;
                tunnelUrl = url;
                tunnelReady = null;
                console.log('🌍 Cloudflare tunnel:', url);
                resolve(url);
            });

            tunnel.once('exit', () => {
                console.log('🔒 Cloudflare tunnel closed');
                activeTunnel = null;
                tunnelUrl = null;
                tunnelReady = null;
            });

            tunnel.start();

            // Timeout after 30 s
            setTimeout(() => {
                if (!tunnelUrl) {
                    tunnelReady = null;
                    reject(new Error('Tunnel start timed out'));
                }
            }, 30000);
        } catch (err) {
            tunnelReady = null;
            reject(err);
        }
    });

    return tunnelReady;
};

// @desc  Create a QR upload session — opens Cloudflare tunnel, returns public URL
// @route POST /api/photo/qr-session
const createQrSession = async (req, res) => {
    try {
        const url = await getCloudflaredUrl();
        const token = crypto.randomBytes(16).toString('hex');

        sessions.set(token, {
            userId: req.user._id.toString(),
            photoUrl: null,
            createdAt: Date.now(),
        });

        setTimeout(() => sessions.delete(token), 10 * 60 * 1000);

        const mobileUrl = `${url}/mobile-upload/${token}`;
        console.log('📱 QR URL:', mobileUrl);

        res.json({ token, mobileUrl });
    } catch (err) {
        console.error('Tunnel error:', err.message);
        res.status(500).json({ message: 'Could not open tunnel. Try again.' });
    }
};

// @desc  Poll: has the mobile upload completed?
// @route GET /api/photo/qr-session/:token
const pollQrSession = (req, res) => {
    const session = sessions.get(req.params.token);
    if (!session)
        return res.status(404).json({ message: 'Session expired or not found' });
    if (session.photoUrl)
        return res.json({ done: true, photoUrl: session.photoUrl });
    res.json({ done: false });
};

// @desc  Mobile uploads photo using token (no JWT — token IS the auth)
// @route POST /api/photo/qr-upload/:token
const qrUploadPhoto = async (req, res, next) => {
    try {
        const session = sessions.get(req.params.token);
        if (!session)
            return res.status(404).json({ message: 'Session expired or not found' });
        if (!req.file)
            return res.status(400).json({ message: 'No file uploaded' });

        const existing = await Profile.findOne({ user: session.userId });
        if (existing?.photoPublicId) {
            await cloudinary.uploader.destroy(existing.photoPublicId);
        }

        const profile = await Profile.findOneAndUpdate(
            { user: session.userId },
            { photoUrl: req.file.path, photoPublicId: req.file.filename },
            { new: true, upsert: true }
        );

        session.photoUrl = profile.photoUrl;
        sessions.set(req.params.token, session);

        res.json({ success: true, photoUrl: profile.photoUrl });
    } catch (error) {
        next(error);
    }
};

module.exports = { createQrSession, pollQrSession, qrUploadPhoto };