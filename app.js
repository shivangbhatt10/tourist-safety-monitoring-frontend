// app.js

const express = require('express');
const { ethers } = require('ethers');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve static files (HTML, CSS, JS) from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Simulate logged-in user (for a hackathon demo, this is fine)
let currentUser = null;

// ===== BLOCKCHAIN SETUP =====
const provider = new ethers.JsonRpcProvider('http://127.0.0.1:7545');
console.log("🔌 Connected to Ganache");

// 👇 YOUR CONTRACT ABI (from Remix)
const contractABI = [
    {
        "inputs": [
            { "internalType": "string", "name": "_passport", "type": "string" },
            { "internalType": "string", "name": "_itinerary", "type": "string" },
            { "internalType": "string", "name": "_contact", "type": "string" }
        ],
        "name": "registerTourist",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getTouristDetails",
        "outputs": [
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "string", "name": "", "type": "string" }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

// 👇 REPLACE WITH YOUR ACTUAL CONTRACT ADDRESS
const contractAddress = "0x1D3596a744bac835ec65Cd5747b41593152bd26B";

// Create contract instance (read-only)
const contract = new ethers.Contract(contractAddress, contractABI, provider);
console.log(`📜 Contract loaded at: ${contractAddress}`);

// ===== AUTHENTICATION ROUTES =====

// Login Page (using the login.html file)
app.get('/login-options', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login-options.html'));
});

// Simulate Sign Up (redirects to dashboard)
app.post('/signup', (req, res) => {
    currentUser = { name: "New User", role: "user" };
    // After signup, redirect to the registration form
    res.redirect('/register');
});

// Simulate Sign In as a regular user
app.post('/signin', (req, res) => {
    currentUser = { name: "John Doe", role: "user" };
    res.redirect('/dashboard');
});

// Simulate Sign In as Admin
// Handle normal user login
app.post('/signin', (req, res) => {
    const { username, password } = req.body;

    // For demo, we hardcode a user
    if (username === "user@example.com" && password === "password123") {
        currentUser = { name: username, role: "user" };
        res.redirect('/dashboard');
    } else {
        res.send("Invalid username or password. <a href='/login-options'>Try again</a>");
    }
});

// Handle admin login
app.post('/signin-admin', (req, res) => {
    // For now, no validation
    currentUser = { name: "Admin User", role: "admin" };
    res.redirect('/admin-dashboard');
});


// Logout
app.get('/logout', (req, res) => {
    currentUser = null;
    res.redirect('/login');
});


// ===== PROTECTED ROUTES =====

// Dashboard Page (protected)
app.get('/dashboard', (req, res) => {
    if (!currentUser) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Admin Dashboard Page (protected)
app.get('/admin-dashboard', (req, res) => {
    if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).send('<h1>Forbidden: Admins Only</h1>');
    }
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});


// ===== BLOCKCHAIN API ROUTES =====

// API: Get tourist details
app.get('/api/tourist/:address', async (req, res) => {
    const { address } = req.params;
    try {
        const [passport, itinerary, contact] = await contract.getTouristDetails.staticCall({ from: address });
        res.json({
            exists: true,
            passportNumber: passport,
            itinerary: itinerary,
            emergencyContact: contact
        });
    } catch (err) {
        console.error("❌ Error fetching tourist:", err.message);
        res.status(500).json({ error: "Unable to fetch data" });
    }
});


// ===== START SERVER =====
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`📘 Visit http://localhost:${PORT}/login to start`);
});