Yes. If you want a structure closer to **Laravel**, I recommend using **`node-pg-migrate`** for database migrations and **Swagger UI** for API documentation/testing.

The final project will look like this:

```text
node-postgres-crud/
│
├── config/
│   └── database.js
│
├── controllers/
│   └── userController.js
│
├── migrations/
│   └── 001_create_users.js
│
├── routes/
│   └── userRoutes.js
│
├── swagger/
│   └── swagger.js
│
├── .env
├── .gitignore
├── app.js
├── package.json
└── package-lock.json
```

This gives you:

* PostgreSQL
* Express
* Laravel-like migrations
* CRUD
* Swagger UI
* Environment configuration
* Parameterized SQL
* Proper project separation

---

# 1. Install packages

From your existing project:

```bash
npm install express pg dotenv swagger-ui-express
npm install --save-dev nodemon node-pg-migrate
```

---

# 2. `package.json`

Add migration commands:

```json
{
    "name": "node-postgres-crud",
    "version": "1.0.0",
    "main": "app.js",
    "scripts": {
        "start": "node app.js",
        "dev": "nodemon app.js",
        "migrate": "node-pg-migrate up",
        "migrate:down": "node-pg-migrate down",
        "migrate:create": "node-pg-migrate create"
    },
    "dependencies": {
        "dotenv": "^17.0.0",
        "express": "^5.1.0",
        "pg": "^8.16.0",
        "swagger-ui-express": "^5.0.1"
    },
    "devDependencies": {
        "node-pg-migrate": "^8.0.3",
        "nodemon": "^3.1.10"
    }
}
```

You don't have to manually copy the versions above if `npm install` has already generated your `package.json`.

---

# 3. `.env`

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=node_demo
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD
```

---

# 4. Database connection

`config/database.js`

```javascript
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

pool.on('connect', () => {
    console.log('PostgreSQL connected');
});

pool.on('error', (error) => {
    console.error('PostgreSQL error:', error);
});

module.exports = pool;
```

---

# 5. Migration configuration

Create:

```text
.migrationrc
```

```json
{
    "database-url-var": "DATABASE_URL",
    "migration-file-language": "js",
    "dir": "migrations"
}
```

But I recommend using a `DATABASE_URL` in `.env` because `node-pg-migrate` works nicely with it.

Add this to `.env`:

```env
DATABASE_URL=postgres://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/node_demo
```

So your `.env` becomes:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=node_demo
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD

DATABASE_URL=postgres://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/node_demo
```

---

# 6. Create migration

Instead of manually creating the `users` table in pgAdmin, use:

```bash
npm run migrate:create create-users
```

It will generate something similar to:

```text
migrations/
└── 001_create-users.js
```

Rename it if you want:

```text
migrations/
└── 001_create_users.js
```

Put this inside:

```javascript
exports.up = (pgm) => {
    pgm.createTable('users', {
        id: {
            type: 'serial',
            primaryKey: true
        },

        name: {
            type: 'varchar(100)',
            notNull: true
        },

        email: {
            type: 'varchar(150)',
            notNull: true,
            unique: true
        },

        password: {
            type: 'varchar(255)',
            notNull: true
        },

        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP')
        },

        updated_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP')
        }
    });
};


exports.down = (pgm) => {
    pgm.dropTable('users');
};
```

This is conceptually similar to Laravel:

```php
Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email')->unique();
    $table->string('password');
    $table->timestamps();
});
```

---

# 7. Run migration

Now run:

```bash
npm run migrate
```

You should see something similar to:

```text
> node-pg-migrate up

> Migrating files:
> - 001_create_users.js

Migrations complete
```

Now go to:

**pgAdmin → node_demo → Schemas → public → Tables**

You should see:

```text
users
pgmigrations
```

`pgmigrations` keeps track of which migrations have already been executed.

---

# 8. Rollback migration

This is similar to Laravel's rollback.

```bash
npm run migrate:down
```

It will execute the `down()` method:

```javascript
exports.down = (pgm) => {
    pgm.dropTable('users');
};
```

So:

```text
npm run migrate
```

= migrate

```text
npm run migrate:down
```

= rollback

---

# 9. Creating another migration

Suppose later you want to add a `phone` column.

Run:

```bash
npm run migrate:create add-phone-to-users
```

Then:

```javascript
exports.up = (pgm) => {
    pgm.addColumn('users', {
        phone: {
            type: 'varchar(20)',
            notNull: false
        }
    });
};

exports.down = (pgm) => {
    pgm.dropColumn('users', 'phone');
};
```

Then:

```bash
npm run migrate
```

This is much cleaner than manually modifying your production database.

---

# 10. Swagger

Now let's add Swagger UI.

Create:

```text
swagger/swagger.js
```

```javascript
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'Node.js PostgreSQL CRUD API',
            version: '1.0.0',
            description: 'Users CRUD API using Express and PostgreSQL'
        },

        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Local development server'
            }
        ]
    },

    apis: [
        './routes/*.js'
    ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
```

We need one more package:

```bash
npm install swagger-jsdoc
```

---

# 11. Swagger documentation in routes

Update `routes/userRoutes.js`:

```javascript
const express = require('express');

const router = express.Router();

const {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
} = require('../controllers/userController');


/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Ashwini Kumar
 *         email:
 *           type: string
 *           example: ashwini@example.com
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 */


/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/', getUsers);


/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get a single user
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
router.get('/:id', getUser);


/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a user
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ashwini Kumar
 *               email:
 *                 type: string
 *                 example: ashwini@example.com
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       201:
 *         description: User created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already exists
 */
router.post('/', createUser);


/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update a user
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *                 example: Updated Name
 *               email:
 *                 type: string
 *                 example: updated@example.com
 *               password:
 *                 type: string
 *                 example: newpassword
 *     responses:
 *       200:
 *         description: User updated
 *       404:
 *         description: User not found
 */
router.put('/:id', updateUser);


/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: User deleted
 *       404:
 *         description: User not found
 */
router.delete('/:id', deleteUser);


module.exports = router;
```

---

# 12. Update `app.js`

```javascript
const express = require('express');
const swaggerUi = require('swagger-ui-express');

require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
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
```

---

# 13. Start the application

Run:

```bash
npm run dev
```

You should see:

```text
PostgreSQL connected
Server running on http://localhost:3000
Swagger UI: http://localhost:3000/api-docs
```

Open:

**[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

You'll get Swagger UI with:

```text
Node.js PostgreSQL CRUD API

Users

GET     /api/users
GET     /api/users/{id}
POST    /api/users
PUT     /api/users/{id}
DELETE  /api/users/{id}
```

You can click **Try it out** and test the APIs directly from your browser.

---

## 14. Your development workflow now becomes

This is quite similar to the Laravel workflow you're used to:

```text
Create migration
       ↓
npm run migrate
       ↓
PostgreSQL
       ↓
Express Controller
       ↓
Routes
       ↓
Swagger
       ↓
API testing
```

For example, when you add a new field:

```bash
npm run migrate:create add-phone-to-users
```

Edit the migration:

```javascript
exports.up = (pgm) => {
    pgm.addColumn('users', {
        phone: {
            type: 'varchar(20)'
        }
    });
};

exports.down = (pgm) => {
    pgm.dropColumn('users', 'phone');
};
```

Then:

```bash
npm run migrate
```

---

### One improvement I strongly recommend

Since you're coming from **Laravel**, I wouldn't stop at this basic CRUD structure. For a proper production-style Node.js API, I would make the next version:

```text
node-postgres-api/
│
├── config/
│   └── database.js
│
├── controllers/
│   └── userController.js
│
├── services/
│   └── userService.js
│
├── repositories/
│   └── userRepository.js
│
├── routes/
│   └── userRoutes.js
│
├── middleware/
│   ├── auth.js
│   ├── validation.js
│   └── errorHandler.js
│
├── migrations/
│
├── swagger/
│
├── utils/
│
├── .env
├── app.js
└── package.json
```

Then add **bcrypt + JWT authentication + login/register + roles & permissions + request validation + centralized error handling + Swagger security (Bearer JWT)**.

That would give you a Node.js architecture much closer to what you'd expect from a **Laravel production API**.
