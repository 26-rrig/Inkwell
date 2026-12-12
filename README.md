# Inkwell

Inkwell is a collaborative writing app built with React, Vite, and Convex. It includes rich-text editing, real-time collaboration, document sharing, account authentication, and optional PIN protection.

See [CHANGELOG.md](CHANGELOG.md) for the full list of app features and project changes.

## Project structure

- `src/` — React application and UI components
- `convex/` — backend functions, schema, authentication, and HTTP routes
- `public/` — static assets

## Requirements

- Node.js and npm
- A Convex account for local development and production

## Local development

Install dependencies:

```sh
npm install
```

Start the Vite frontend and Convex development backend together:

```sh
npm run dev
```

On first run, the Convex CLI prompts you to sign in and select or create a development deployment. Vite opens the app at [http://localhost:5174](http://localhost:5174). The local Convex configuration is stored in `.env.local`; do not commit that file.

Create a production frontend build locally with:

```sh
npm run build
```

## Deploy to Vercel with Convex

The frontend is a static Vite site and the backend runs on Convex. Vercel can deploy both when connected to this Git repository.

1. Push the project to a GitHub repository and import it into Vercel.
2. In Convex, create or select a **production deployment** for this project and generate a **production deploy key**.
3. In the Vercel project settings, add `CONVEX_DEPLOY_KEY` as an environment variable for **Production**. Treat this as a secret; do not put it in source code or commit it.
4. Set the Vercel **Build Command** to:

   ```sh
   npx convex deploy --cmd-url-env-var-name VITE_CONVEX_URL --cmd 'npm run build'
   ```

   The command deploys the Convex functions and builds the frontend with `VITE_CONVEX_URL` pointing to the production deployment. The Vite output directory is `dist`.
5. Deploy from Vercel, then open the deployment URL shown in the Vercel project.

For Vercel Preview deployments, configure a separate Convex preview deploy key for Vercel's **Preview** environment. Do not expose the production deploy key to preview builds.

Convex development and production deployments have separate databases. Development data is not automatically copied to production.

### Public document owner

Public document creation, public-document edit access, and account-level visibility controls require the production Convex environment variable `INKWELL_OWNER_USER_ID`. After the owner account has signed up on the production deployment, get its Convex user ID and set the variable on production:

```sh
npx convex env set --prod INKWELL_OWNER_USER_ID
```

The CLI will prompt for the value. Enter the Convex user ID, not the account email. The backend checks that this ID belongs to the configured owner account.

## Authentication

The app currently enables email/password authentication and anonymous sign-in. Review whether anonymous access and public sign-up are appropriate before sharing the production site.

Convex Auth also needs signing keys on each Convex deployment. Configure the development deployment with `npx @convex-dev/auth` and the production deployment with `npx @convex-dev/auth --prod`. When prompted, use `http://localhost:5174` for local development and your public Vercel URL for production. The CLI generates and stores `JWT_PRIVATE_KEY` and `JWKS` in Convex; these are not Vercel environment variables and do not require a paid Vercel plan. Never commit or share the private key.

## Useful documentation

- [Convex production deployment](https://docs.convex.dev/production/)
- [Deploying a Convex app with Vercel](https://docs.convex.dev/production/hosting/vercel)
- [Convex CLI deploy command](https://docs.convex.dev/cli/reference/deploy)
- [Convex environment variables](https://docs.convex.dev/production/environment-variables)

User-defined HTTP routes are in `convex/router.ts`; authentication HTTP routes are registered from `convex/http.ts`.
