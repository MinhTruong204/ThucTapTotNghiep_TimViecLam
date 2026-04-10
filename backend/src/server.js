const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const routes = require('./routes/index');
app.use('/api', routes);

app.get('/api', (req, res) => {
    res.json({ message: 'Chào mừng đến với API Hệ thống Tìm người giúp việc!' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});
