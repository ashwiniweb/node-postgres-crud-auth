const pool = require('../config/database');


// ==========================================
// GET ALL USERS
// GET /api/users
// ==========================================
const getUsers = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT id, name, email, phone,password,created_at, updated_at
             FROM users
             ORDER BY id DESC`
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {

        console.error('Get Users Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });

    }

};


// ==========================================
// GET SINGLE USER
// GET /api/users/:id
// ==========================================
const getUser = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            `SELECT id, name, email, phone,password,created_at, updated_at
             FROM users
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                success: false,
                message: 'User not found'
            });

        }

        res.status(200).json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {

        console.error('Get User Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch user'
        });

    }

};


// ==========================================
// CREATE USER
// POST /api/users
// ==========================================
const createUser = async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            phone,
        } = req.body;


        // Validation
        if (!name || !email || !password || !phone) {

            return res.status(400).json({
                success: false,
                message: 'Name, email ,phone and password are required'
            });

        }


        const result = await pool.query(
            `INSERT INTO users
                (name, email, password, phone)
             VALUES
                ($1, $2, $3, $4)
             RETURNING id, name, email, phone, password,created_at, updated_at`,
            [
                name,
                email,
                password,
                phone
            ]
        );


        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: result.rows[0]
        });


    } catch (error) {

        console.error('Create User Error:', error);


        // PostgreSQL duplicate key
        if (error.code === '23505') {

            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });

        }


        res.status(500).json({
            success: false,
            message: 'Failed to create user'
        });

    }

};


// ==========================================
// UPDATE USER
// PUT /api/users/:id
// ==========================================
const updateUser = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            name,
            email,
            password,
            phone
        } = req.body;


        // Validation
        if (!name || !email || !phone) {

            return res.status(400).json({
                success: false,
                message: 'Name, email, phone and password are required'
            });

        }


        let result;


        // Password supplied
        if (password) {

            result = await pool.query(
                `UPDATE users
                 SET
                    name = $1,
                    email = $2,
                    password = $3,
                    phone = $4,
                    updated_at = CURRENT_TIMESTAMP
                 WHERE id = $5
                 RETURNING id, name, email, phone, password, created_at, updated_at`,
                [
                    name,
                    email,
                    password,
                    phone,
                    id
                ]
            );

        }

        // Password not supplied
        else {

            result = await pool.query(
                `UPDATE users
                 SET
                    name = $1,
                    email = $2,
                    phone = $3, 
                    updated_at = CURRENT_TIMESTAMP
                 WHERE id = $4
                 RETURNING id, name, email, phone, password, created_at, updated_at`,
                [
                    name,
                    email,
                    phone,
                    id
                ]
            );

        }


        if (result.rows.length === 0) {

            return res.status(404).json({
                success: false,
                message: 'User not found'
            });

        }


        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: result.rows[0]
        });


    } catch (error) {

        console.error('Update User Error:', error);


        if (error.code === '23505') {

            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });

        }


        res.status(500).json({
            success: false,
            message: 'Failed to update user'
        });

    }

};


// ==========================================
// DELETE USER
// DELETE /api/users/:id
// ==========================================
const deleteUser = async (req, res) => {

    try {

        const { id } = req.params;


        const result = await pool.query(
            `DELETE FROM users
             WHERE id = $1
             RETURNING id, name, email, phone, password, created_at, updated_at`,
            [id]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                success: false,
                message: 'User not found'
            });

        }


        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: result.rows[0]
        });


    } catch (error) {

        console.error('Delete User Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete user'
        });

    }

};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
};