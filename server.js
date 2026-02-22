const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.render('admin');
});

app.get('/overlay', (req, res) => {
    res.render('overlay');
});

app.get('/viewers', (req, res) => {
    res.render('viewers');
});

app.get('/progress', (req, res) => {
    res.render('progress');
});

// API endpoint for donations
app.post('/donate', (req, res) => {
    const { name, amount, message } = req.body;
    
    // Emit donation event to all connected clients
    io.emit('donation', {
        name: name || 'Anonymous',
        amount: parseFloat(amount) || 0,
        message: message || '',
        timestamp: new Date().toISOString()
    });
    
    res.json({ success: true, message: 'Donation sent!' });
});

// Socket.io connection
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🚀 Donate-OBS Server running on http://localhost:${PORT}`);
    console.log(`📊 Admin Panel: http://localhost:${PORT}/`);
    console.log(`📺 OBS Overlay: http://localhost:${PORT}/overlay`);
});
