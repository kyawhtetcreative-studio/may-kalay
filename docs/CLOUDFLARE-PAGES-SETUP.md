# Cloudflare Pages setup for May Kalay

This setup adds Cloudflare Pages as a second hosting target. GitHub Pages remains enabled and unchanged until the Cloudflare deployment and public URL have been verified.

## Intended result

- Cloudflare Pages project name: `may-kalay`
- Initial Cloudflare URL: `https://may-kalay.pages.dev`
- Production branch: `main`
- Deployment is manual at first: GitHub Actions → Deploy May Kalay to Cloudflare Pages → Run workflow.
- The workflow stages only the public static website files (HTML, CSS, JavaScript, manifest, sitemap/robots files, and `assets/`) into `dist/`; it does not upload `node_modules`, Git metadata, tests, or project documentation.
- The existing GitHub Pages workflow, domain/DNS configuration, service-worker cache strategy, and application data are not changed by this integration.

## One-time Cloudflare setup

1. Sign in to the Cloudflare dashboard.
2. Open **Workers & Pages** → **Create application** → **Pages**.
3. Choose **Direct Upload** and create a project named exactly `may-kalay`. Set the production branch to `main` if prompted.
4. In Cloudflare **My Profile → API Tokens**, create a custom token limited to the relevant Cloudflare account with **Account → Cloudflare Pages → Edit** permission. Do not use the Global API Key.
5. Copy the Account ID from the Cloudflare account overview.

## Add GitHub Actions secrets

In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret** and add:

- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare Account ID.
- `CLOUDFLARE_API_TOKEN`: the scoped Pages API token.

Never commit these values into the repository or paste them into issues, pull requests, or source files.

## First deployment

After the two secrets and the Pages project exist:

1. Open **Actions → Deploy May Kalay to Cloudflare Pages**.
2. Because GitHub only enables `workflow_dispatch` after the workflow file exists on the repository's default branch, first review and merge this PR, then select **Run workflow** from the `main` branch. Do not expect the workflow to be dispatchable while it exists only on this PR branch.
3. Check the deployment result and open `https://may-kalay.pages.dev`.
4. Verify Burmese fonts, internal navigation, images, audio controls, PWA installability, offline reading after the first successful online load, and service-worker updates on desktop and a real Android device.

## Custom domain

Do not change nameservers or existing DNS records as part of this initial setup. If a May Kalay domain/subdomain is selected later, add it under the Cloudflare Pages project's **Custom domains** first and follow the exact DNS records Cloudflare provides. Keep the GitHub Pages URL available as a fallback until the custom hostname is verified.

## Notes

- Cloudflare Pages is static hosting/CDN here; it does not automatically create a database, user accounts, or cloud sync.
- Personal health notes currently stored in browser local storage remain on the user's device; this deployment does not upload them.
- Keep the existing GitHub Pages deployment active during the trial. Do not describe Cloudflare as live until a successful deployment and browser/device checks are complete.
