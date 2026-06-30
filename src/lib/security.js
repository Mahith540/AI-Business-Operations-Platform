import prisma from './db';

/**
 * Basic XSS sanitization for strings.
 * Replaces HTML special characters.
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate email format.
 */
export function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Validate phone number format (simple check).
 */
export function isValidPhone(phone) {
  // Allow + symbol and numbers, minimum 7 digits
  const re = /^\+?[0-9\s\-()]{7,20}$/;
  return re.test(phone);
}

/**
 * Record an audit log entry in the database.
 */
export async function logAudit({ tenantId, userId, action, details, req }) {
  try {
    let ipAddress = '127.0.0.1';
    if (req) {
      const forwarded = req.headers.get('x-forwarded-for');
      ipAddress = forwarded ? forwarded.split(',')[0] : '127.0.0.1';
    }

    const log = await prisma.auditLog.create({
      data: {
        tenantId,
        userId: userId || null,
        action: sanitizeString(action),
        details: sanitizeString(details),
        ipAddress
      }
    });
    return log;
  } catch (error) {
    console.error('Failed to log audit action:', error);
    return null;
  }
}
