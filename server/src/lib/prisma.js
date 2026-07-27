const { PrismaClient } = require('@prisma/client');

// PrismaClient singleton instance to prevent multiple client instances in development
const prisma = new PrismaClient();

module.exports = prisma;
