const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import Swagger
const { swaggerUi, swaggerSpec } = require('./config/swagger');



// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const docTypeRoutes = require('./routes/docTypeRoutes');
const documentRoutes = require('./routes/documentRoutes');
const roleRoutes = require('./routes/roleRoutes');
const userRoleRoutes = require('./routes/userRoleRoutes');
const documentStatusHistoryRoutes = require('./routes/documentStatusHistoryRoutes');
const documentAttachmentRoutes = require('./routes/documentAttachmentRoutes');
const serviceTypeRoutes = require('./routes/serviceTypeRoutes');
const serviceRequestRoutes = require('./routes/serviceRequestRoutes');
const serviceRequestDocumentRoutes = require('./routes/serviceRequestDocumentRoutes');
const verificationCodeRoutes = require('./routes/verificationCodeRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const activityLogRoutes = require('./routes/activityLogRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger JSON endpoint (for debugging)
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Swagger UI setup
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'eMunicipality API Documentation'
  })
);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'eMunicipality API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/doctypes', docTypeRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/user-roles', userRoleRoutes);
app.use('/api/document-status-history', documentStatusHistoryRoutes);
app.use('/api/document-attachments', documentAttachmentRoutes);
app.use('/api/service-types', serviceTypeRoutes);
app.use('/api/service-requests', serviceRequestRoutes);
app.use('/api/service-request-documents', serviceRequestDocumentRoutes);
app.use('/api/verification-codes', verificationCodeRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activity-logs', activityLogRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to eMunicipality API',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      doctypes: '/api/doctypes',
      documents: '/api/documents',
      roles: '/api/roles',
      userRoles: '/api/user-roles',
      documentStatusHistory: '/api/document-status-history',
      documentAttachments: '/api/document-attachments',
      serviceTypes: '/api/service-types',
      serviceRequests: '/api/service-requests',
      verificationCodes: '/api/verification-codes',
      sessions: '/api/sessions',
      notifications: '/api/notifications',
      activityLogs: '/api/activity-logs',
      health: '/health'
    },
    documentation: 'See README.md for API documentation'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/users',
      'GET /api/doctypes',
      'GET /api/documents'
    ]
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 eMunicipality API server is running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API documentation: http://localhost:${PORT}/api-docs`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});



module.exports = app;
