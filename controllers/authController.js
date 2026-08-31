const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


// ==========================================
// REGISTER
// POST /api/auth/register
// ==========================================
const register = async (req, res) => {

    try {

        const {
            name,
            email,
            phone,
            password
        } = req.body;


        // Validation
        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Name, email ,phone and password are required'
            });

        }

        // Check existing email
        const existingUser = await pool.query(
            `SELECT id
             FROM users
             WHERE email = $1`,
            [email]
        );


        if (existingUser.rows.length > 0) {

            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });

        }


        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);


        // Insert user
        const result = await pool.query(
            `INSERT INTO users
                (name, email, phone, password)
             VALUES
                ($1, $2, $3, $4)
             RETURNING
                id,
                name,
                email,
                phone,
                created_at,
                updated_at`,
            [
                name,
                email,
                phone || null,
                hashedPassword
            ]
        );


        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: result.rows[0]
        });


    } catch (error) {

        console.error('Register Error:', error);

        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });

    }

};


// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================
const login = async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        // Validation
        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });

        }


        // Find user
        const result = await pool.query(
            `SELECT
                id,
                name,
                email,
                phone,
                password
             FROM users
             WHERE email = $1`,
            [email]
        );


        if (result.rows.length === 0) {

            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });

        }


        const user = result.rows[0];


        // Compare password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );


        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });

        }


        // Generate JWT
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );


        // Remove password
        delete user.password;


        res.status(200).json({
            success: true,
            message: 'Login successful',
            token: token,
            data: user
        });


    } catch (error) {

        console.error('Login Error:', error);

        res.status(500).json({
            success: false,
            message: 'Login failed'
        });

    }

};


module.exports = {
    register,
    login
};