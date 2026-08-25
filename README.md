# The Stackroom — Library Tracker

A simple React + MongoDB library app: add books, search, mark them
available or checked out, and delete them. Deploys straight to Vercel.

## 1. Set up MongoDB Atlas (free)

1. Go to https://mongodb.com/cloud/atlas and create a free account.
2. Create a free **M0** cluster.
3. Under **Database Access**, create a database user with a username/password.
4. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere) so Vercel can connect.
5. Click **Connect > Drivers**, copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## 2. Run it locally

```bash
npm install
npm install -g vercel     # only needed once, gives you `vercel` command
cp .env.example .env
```

Open `.env` and paste your MongoDB connection string into `MONGODB_URI`.

Then run everything (frontend + API functions together) with:

```bash
vercel dev
```

Open the URL it gives you (usually http://localhost:3000). You should
see the app and be able to add/search/delete books.

> Why `vercel dev` instead of `npm run dev`? The `/api` folder only
> works through Vercel's dev server, since that's what simulates the
> serverless functions Vercel will run in production. Plain `vite`
> only serves the frontend.

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: library app with MongoDB"
```

Then on https://github.com, click **New repository**, name it (e.g.
`library-app`), don't initialize with a README (you already have one),
and create it. GitHub will show you commands like:

```bash
git remote add origin https://github.com/YOUR-USERNAME/library-app.git
git branch -M main
git push -u origin main
```

Run those in your project folder.

## 4. Deploy to Vercel

1. Go to https://vercel.com and sign in with your GitHub account.
2. Click **Add New > Project**, select your `library-app` repo.
3. Vercel auto-detects it's a Vite project — leave build settings as default.
4. Before deploying, expand **Environment Variables** and add:
   - `MONGODB_URI` = your connection string from step 1
   - `MONGODB_DB` = `library`
5. Click **Deploy**.

After a minute or two you'll get a live URL like
`https://library-app-yourname.vercel.app` — that's it, live on the internet.

## Notes

- Every push to your `main` branch on GitHub will automatically
  redeploy on Vercel.
- If the app loads but books won't save, double check your
  environment variables are set correctly in the Vercel dashboard
  (Project > Settings > Environment Variables), then redeploy.
