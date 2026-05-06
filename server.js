const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Load data
const loadJSON = (file) => {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', file), 'utf-8'));
};

// ==================== API ROUTES ====================

// GET all projects
app.get('/api/projects', (req, res) => {
    try {
        let projects = loadJSON('projects.json');
        const { type, location, minPrice, maxPrice, bedrooms, status } = req.query;

        if (type && type !== 'all') {
            projects = projects.filter(p => p.type === type);
        }
        if (location && location !== 'all') {
            projects = projects.filter(p => p.location.includes(location));
        }
        if (minPrice) {
            projects = projects.filter(p => p.priceValue >= parseInt(minPrice));
        }
        if (maxPrice) {
            projects = projects.filter(p => p.priceValue <= parseInt(maxPrice));
        }
        if (bedrooms && bedrooms !== 'all') {
            projects = projects.filter(p => p.bedrooms.includes(bedrooms));
        }
        if (status && status !== 'all') {
            projects = projects.filter(p => p.status === status);
        }

        res.json({ success: true, count: projects.length, data: projects });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single project
app.get('/api/projects/:id', (req, res) => {
    try {
        const projects = loadJSON('projects.json');
        const project = projects.find(p => p.id === req.params.id);
        if (!project) return res.status(404).json({ success: false, error: 'ไม่พบโครงการ' });
        res.json({ success: true, data: project });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET categories
app.get('/api/categories', (req, res) => {
    try {
        const categories = loadJSON('categories.json');
        res.json({ success: true, data: categories });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET locations
app.get('/api/locations', (req, res) => {
    try {
        const locations = loadJSON('locations.json');
        res.json({ success: true, data: locations });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET blog posts
app.get('/api/blog', (req, res) => {
    try {
        const posts = loadJSON('blog.json');
        res.json({ success: true, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST contact form
app.post('/api/contact', (req, res) => {
    try {
        const { firstName, lastName, email, phone, projectType, budget, message } = req.body;

        // Validation
        if (!firstName || !lastName || !email) {
            return res.status(400).json({ success: false, error: 'กรุณากรอกข้อมูลที่จำเป็น' });
        }

        // In production: save to DB, send email, etc.
        const inquiry = {
            id: Date.now().toString(),
            firstName,
            lastName,
            email,
            phone: phone || '',
            projectType: projectType || '',
            budget: budget || '',
            message: message || '',
            createdAt: new Date().toISOString()
        };

        // Save to local file (demo)
        const inquiriesFile = path.join(__dirname, 'data', 'inquiries.json');
        let inquiries = [];
        if (fs.existsSync(inquiriesFile)) {
            inquiries = JSON.parse(fs.readFileSync(inquiriesFile, 'utf-8'));
        }
        inquiries.push(inquiry);
        fs.writeFileSync(inquiriesFile, JSON.stringify(inquiries, null, 2));

        res.json({ success: true, message: 'ส่งข้อมูลเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็ว', data: inquiry });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST newsletter
app.post('/api/newsletter', (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ success: false, error: 'กรุณากรอกอีเมล' });

        // In production: save to mailing list service
        res.json({ success: true, message: 'สมัครรับข่าวสารเรียบร้อยแล้ว' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Catch all → serve index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`\n  🏛️  AURA Development Server`);
    console.log(`  ➜  Local:   http://localhost:${PORT}`);
    console.log(`  ➜  API:     http://localhost:${PORT}/api/projects\n`);
});
