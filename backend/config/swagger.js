const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'eMunicipality API',
      version: '1.0.0',
      description: 'API documentation for eMunicipality system'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ]
      
      
    
    // Do NOT apply security globally - only endpoints that explicitly need it will require auth
    // security: [] would make all endpoints require auth, so we omit it
  },
  apis: [
    path.join(__dirname, '../routes/*.js')
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerUi, swaggerSpec };
