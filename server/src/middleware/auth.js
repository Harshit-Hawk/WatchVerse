import { getSupabaseClient } from '../config/supabase.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized - No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // Development Mock Bypass
    if (process.env.NODE_ENV !== 'production' && token === 'mock-token') {
      req.user = { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', email: 'test@example.com' };
      // Even in bypass, construct a client using getSupabaseClient if we want mock mode support
      req.supabase = getSupabaseClient();
      return next();
    }

    const client = getSupabaseClient(token);
    if (!client) {
      return res.status(500).json({ message: 'Supabase client not configured' });
    }

    const { data: { user }, error } = await client.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: 'Unauthorized - Invalid token' });
    }

    // Attach user and authenticated client to request object
    req.user = user;
    req.supabase = client;
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    res.status(500).json({ message: 'Internal server error during authentication' });
  }
};

