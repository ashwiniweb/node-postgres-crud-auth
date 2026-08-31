const express = require('express');
const swaggerUi = require('swagger-ui-express');

require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');

const swaggerSpec = require('./swagger/swagger');

const app = express();


// JSON middleware
app.use(express.json());


// Swagger
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);


// Home
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Node.js + Express + PostgreSQL API is running'
    });
});

app.use('/api/auth', authRoutes);


// Users API
app.use('/api/users', userRoutes);


// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});