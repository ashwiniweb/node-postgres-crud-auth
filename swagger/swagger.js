const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'Node.js PostgreSQL CRUD API',
            version: '1.0.0',
            description: 'Node.js + Express + PostgreSQL API with JWT AuthenticationL'
        },

        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Local development server'
            }
        ],

        components: {

            securitySchemes: {

                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }

            }

        }
    },

    apis: [
        './routes/*.js'
    ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;