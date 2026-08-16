// If Auth0 environment variables are not provided, redirect users to the app's
// built-in admin login flow instead of returning a 501 error.

import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  const authConfigured = Boolean(
    process.env.AUTH0_ISSUER_BASE_URL &&
    process.env.AUTH0_CLIENT_ID &&
    process.env.AUTH0_CLIENT_SECRET
  );

  if (!authConfigured) {
    res.redirect(302, '/admin/login');
    return;
  }

  res.status(501).json({ error: 'Auth not configured on this deployment' });
}
