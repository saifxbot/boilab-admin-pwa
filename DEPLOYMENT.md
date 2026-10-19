# Deployment

The admin PWA is a **Next.js (App Router) app with server-rendered and
partially-prerendered routes** — notably the dynamic `/books/[bookId]` and
`/books/[bookId]/edit` routes. It is **not** a pure static site, so it cannot be
served from S3 + CloudFront alone without rearchitecting those routes.

## Hosting options

| Option | Fit | Notes |
| --- | --- | --- |
| **AWS Amplify Hosting** | ✅ Recommended | Native Next.js SSR/ISR support, CI from the repo, custom domain + TLS. Least effort for this app. |
| **OpenNext → CloudFront + Lambda + S3** | ✅ Keeps "S3 + CloudFront" | Builds the Next server to Lambda\@Edge/Lambda with static assets on S3 behind CloudFront. More setup, full control. |
| **Static export to S3 + CloudFront** | ⚠️ Needs rework | `output: 'export'` requires `generateStaticParams` for every dynamic route — impossible for arbitrary book ids. Would require converting book detail/edit to client-only routes (no server component boundary). |
| **Vercel** | ✅ Simplest | Not AWS, but zero-config for Next. |

**Recommendation:** AWS Amplify Hosting (or OpenNext if you want to stay on
CloudFront + Lambda + S3). Decide before provisioning.

## Build-time environment (`NEXT_PUBLIC_*`)

These are inlined at build time, so set them in the hosting platform's build env:

| Var | Example |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.boilab.example` |
| `NEXT_PUBLIC_COGNITO_AUTHORITY` | `https://cognito-idp.ap-south-1.amazonaws.com/<poolId>` |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID` | `<app client id>` |
| `NEXT_PUBLIC_COGNITO_HOSTED_UI` | `https://<domain>.auth.ap-south-1.amazoncognito.com` |
| `NEXT_PUBLIC_REDIRECT_URI` | `https://admin.boilab.example/auth/callback` |
| `NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI` | `https://admin.boilab.example` |
| `NEXT_PUBLIC_COGNITO_SCOPE` | `openid email profile` (optional) |

Register the redirect + logout URIs in the Cognito app client for the deployed
origin.

## Backend prerequisites (not this repo)

- **Object storage** must be provisioned for EPUB/cover uploads. The backend
  returns `503 "Object storage is not configured."` until `S3_PRIVATE_BUCKET`
  (+ AWS credentials, and `CLOUDFRONT_*` for signed delivery) are set.
- The upload **S3 bucket** needs CORS allowing `PUT` from the admin origin and
  exposing the `ETag` header:
  ```json
  [
    {
      "AllowedOrigins": ["https://admin.boilab.example"],
      "AllowedMethods": ["PUT"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag"]
    }
  ]
  ```

## PWA

The app is installable (web manifest + icons + a network-first service worker
with an offline fallback). The service worker registers only in production
(`NODE_ENV === 'production'`), so test install/offline against a production
build (`npm run build && npm start`), not the dev server.
