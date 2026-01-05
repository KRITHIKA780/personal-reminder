require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { setupDb } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

let db;

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// Start Server & Init DB
async function start() {
    db = await setupDb();
    console.log('Connected to SQLite database.');

    // --- AUTH ROUTES ---

    app.post('/api/signup', async (req, res) => {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const result = await db.run(
                'INSERT INTO users (username, password) VALUES (?, ?)',
                [username, hashedPassword]
            );
            res.status(201).json({ message: 'User created' });
        } catch (error) {
            res.status(500).json({ error: 'Username already exists' });
        }
    });

    app.post('/api/login', async (req, res) => {
        const { username, password } = req.body;
        const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);

        if (user && await bcrypt.compare(password, user.password)) {
            const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ token, user: { id: user.id, username: user.username } });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    });

    // --- DIARY ROUTES ---

    // Get all entries for logged-in user
    app.get('/api/entries', authenticateToken, async (req, res) => {
        const { search } = req.query;
        let query = 'SELECT * FROM entries WHERE user_id = ?';
        let params = [req.user.id];

        if (search) {
            query += ' AND (title LIKE ? OR content LIKE ? OR date LIKE ?)';
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern, searchPattern);
        }

        query += ' ORDER BY date DESC';
        const entries = await db.all(query, params);
        res.json(entries);
    });

    // Create entry
    app.post('/api/entries', authenticateToken, async (req, res) => {
        const { title, content, mood, date, is_favorite } = req.body;
        const result = await db.run(
            'INSERT INTO entries (user_id, title, content, mood, date, is_favorite) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.id, title, content, mood || 'calm', date || new Date().toISOString(), is_favorite ? 1 : 0]
        );
        res.status(201).json({ id: result.lastID });
    });

    // Update entry
    app.put('/api/entries/:id', authenticateToken, async (req, res) => {
        const { title, content, mood, date, is_favorite } = req.body;
        const { id } = req.params;

        await db.run(
            `UPDATE entries SET 
                title = ?, 
                content = ?, 
                mood = ?, 
                date = ?, 
                is_favorite = ?,
                updated_at = CURRENT_TIMESTAMP 
             WHERE id = ? AND user_id = ?`,
            [title, content, mood, date, is_favorite ? 1 : 0, id, req.user.id]
        );
        res.json({ message: 'Updated successfully' });
    });

    // Delete entry
    app.delete('/api/entries/:id', authenticateToken, async (req, res) => {
        await db.run('DELETE FROM entries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        res.json({ message: 'Deleted' });
    });

    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start();
