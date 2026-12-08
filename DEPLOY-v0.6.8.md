# Deploy CASPER v0.6.8

## Render
1. Push the contents of this archive to the existing GitHub repository.
2. Keep the existing `DERIV_CLIENT_ID`, `SESSION_ENCRYPTION_KEY`, and callback URL settings.
3. Redeploy the existing Render service.
4. Open `/healthz` and confirm `version` is `0.6.8`.

## Cloudflare Pages
1. Use `npm run build` as the build command.
2. Use `dist` as the output directory.
3. Keep the existing Deriv client ID and session encryption key settings.
4. Confirm the app reports v0.6.8 after deployment.

## Verification
- Run `npm test` with Node 20.6+.
- Test login, market feed, all eight cards and transaction settlement on a Deriv Demo account first.
- Matches accuracy and payout-reference gates are intentionally strict. A card may wait if the market has not established sufficient out-of-sample evidence or a live Matches quote.
