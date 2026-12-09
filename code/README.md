# Facebook Pages Manager (starter)

A small Next.js starter for users to sign in with Meta and view Facebook Pages they are authorized to manage. It uses Meta OAuth and the Graph API; it does not create accounts, automate registration, or store Page access tokens in browser-visible data.

## Requirements

- Node.js 20.9 or newer
- A Meta developer app with Facebook Login configured
- A Facebook user who has authorized the app and has access to at least one Page

## Configure Meta

1. In the Meta for Developers dashboard, create/configure an app and add Facebook Login.
2. Add the exact OAuth redirect URI `http://localhost:3000/api/auth/callback` to the app's Valid OAuth Redirect URIs.
3. Request only the permissions your use case needs. This starter requests `pages_show_list` and `pages_read_engagement`; Meta app review or business verification may be required before use by people outside app roles.
4. Copy `.env.example` to `.env.local` and fill in the values. Keep `.env.local` private and never commit real credentials.

`META_GRAPH_API_VERSION` must be a Graph API version currently supported by Meta for your app. `SESSION_ENCRYPTION_KEY` must be 64 hexadecimal characters (32 random bytes); generate one with `openssl rand -hex 32`.

## Run locally

```bash
cd code
cp .env.example .env.local
# Edit .env.local with your Meta app credentials and a generated encryption key.
npm install
npm run dev
```

Open <http://localhost:3000>. The app redirects to Meta for authorization, then displays the Pages returned for the signed-in user. Log out to clear the encrypted, HttpOnly session cookie.

## Security and production notes

- Never expose `META_APP_SECRET` or Page/user access tokens to client-side code.
- Use HTTPS and set the exact production callback URI in both Meta and `META_REDIRECT_URI`.
- This starter keeps a short-lived access token in an AES-256-GCM-encrypted, HttpOnly, SameSite=Lax cookie. Use a server-side session store for production deployments, especially if tokens or sessions grow; configure key rotation, retention, and revocation as appropriate.
- Add your own privacy policy, data-deletion process, monitoring, and Meta app review before serving real users.
- The starter is read-only. Add publishing or ads capabilities only with the appropriate Meta permissions, user authorization, and safeguards.
