# Vedoy Publisher: TikTok setup

This initial integration uses TikTok's official Login Kit and Content Posting API (inbox video upload). It does not post videos publicly or use browser automation. The publisher is at /studio/marketing and restricted to Studio administrators.

## TikTok developer setup
1. Register an app at https://developers.tiktok.com/ and enable Login Kit and Content Posting API.
2. Request permission for `user.info.basic` and `video.upload`. TikTok must approve upload scope.
3. Register exactly `https://vedoystudio.no/api/studio/marketing/tiktok/callback` (or your actual HTTPS production origin and same path) as redirect URI.
4. Verify the media domain or URL prefix in TikTok's developer console. Videos need public HTTPS MP4 URLs on this verified host.
5. Configure server-only Vercel environment variables (production):
   - `TIKTOK_CLIENT_KEY`
   - `TIKTOK_CLIENT_SECRET`
   - `TIKTOK_REDIRECT_URI` = exact registered callback URI
   - `TIKTOK_TOKEN_ENCRYPTION_KEY` = cryptographically random 32-byte key encoded as 64 hexadecimal characters (back this up securely; rotation requires reconnecting)
   - `TIKTOK_VERIFIED_MEDIA_HOST` = verified hostname (e.g. media.example.com)
   - `DATABASE_URL` = accessible PostgreSQL database (Neon is supported)
6. Deploy, sign in with a Studio admin account, navigate to /studio/marketing and choose Connect TikTok. After authorization, provide a publicly accessible `.mp4` URL on your verified domain.

TikTok notifies the user to continue editing and complete the post in the TikTok app. Automatic direct posting requires separate `video.publish` authorization and platform review and is intentionally not enabled.

## Security
Token encryption is AES-256-GCM, with per-encryption random IVs. OAuth state is an HttpOnly Secure SameSite=Lax cookie expiring after ten minutes. Tokens never reach the browser. Queries are scoped by session organization ID. Only administrator sessions can authorize and initiate uploads.

## Limitations
Only MP4 video URLs on one verified hostname, without query strings, are accepted. No media upload management, full social calendar, automated posting, post status polling, or disconnect/revoke UI yet. The code creates two tables on first use, and database write access is required.

Do not declare the integration live until production environment variables, TikTok authorization, successful staging tests, and a real draft upload have been verified.
