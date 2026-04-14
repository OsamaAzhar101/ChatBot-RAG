# End-to-End Deployment: GuavaGPT on DigitalOcean

This guide walks through deploying **GuavaGPT** (React frontend + Spring Boot API + H2 in-memory database) to **DigitalOcean App Platform**, using the same split layout as `.do/app.yaml`: a **Docker** service for the API and a **static site** for the React build, with a single **ingress** so the browser uses one hostname and relative `/api` URLs.

---

## What you are deploying

| Component | App Platform type | How it is built |
|-----------|-------------------|-----------------|
| Spring Boot API | **Service** (Dockerfile) | Root `Dockerfile`; listens on **8080** |
| React SPA | **Static site** | `frontend/` → `npm ci` + `npm run build` → `build/` |
| Routing | **Ingress** | `/api` → API service; `/` → static site |

The running container uses profile **`aws`** (set in the Dockerfile) for H2 in-memory DB—no Managed Database is required for a default demo.

---

## Prerequisites

- A [DigitalOcean account](https://www.digitalocean.com/) with a payment method.
- The app source in **GitHub** or **GitLab** (App Platform deploys from git). You may fork [the repo](https://github.com/OsamaAzhar101/guava) or use your own.
- Optional: [DigitalOcean CLI (`doctl`)](https://docs.digitalocean.com/reference/doctl/how-to/install/) for spec-based workflows from your laptop.

---

## Part A — Deploy using the repo app spec (recommended)

The repository already contains [`.do/app.yaml`](.do/app.yaml). Treat it as the source of truth after you adjust names and repo.

### Step 1: Fork or clone and push your copy

If you do not own `OsamaAzhar101/guava`, fork it or push the code to a repo you control. You will reference that repo in the app spec.

### Step 2: Edit `.do/app.yaml` for your Git remote

Update every `github.repo` (and `branch` if needed) to match your repository:

```yaml
github:
  repo: YOUR_GITHUB_USER/YOUR_REPO
  branch: master
```

Do this for both the `services.api` block and the `static_sites.web` block.

Optional: change `name: guavagpt`, `region: nyc` (`nyc`, `ams`, `fra`, `blr`, etc.), `instance_size_slug`, or `instance_count` per [App Platform pricing and regions](https://docs.digitalocean.com/products/app-platform/).

### Step 3: Create the app in DigitalOcean

**Option A — Control Panel**

1. Log in to [DigitalOcean](https://cloud.digitalocean.com/).
2. Go to **Apps** → **Create App**.
3. Choose **GitHub** (or GitLab), authorize, and select your repository and branch.
4. When asked how to configure the app, choose **Edit your app spec** (or import from repo if DigitalOcean detects `.do/app.yaml`).
5. Paste or confirm the contents of `.do/app.yaml`.
6. Continue to **Resources** and review the two components (**api** + **web**).

**Option B — `doctl`**

```bash
doctl apps create --spec .do/app.yaml
```

Use a [Personal Access Token](https://docs.digitalocean.com/reference/api/create-personal-access-token/) and `doctl auth init` first.

### Step 4: Configure environment variables (required for AI features)

In **App Platform → your app → Settings** (or the component’s **Settings**):

1. Open the **api** (Docker) service.
2. Under **Environment Variables**, add at least:
   - **`GROQ_API_KEY`** — your Groq API key (mark as **SECRET**).
   - **`HUGGINGFACE_TOKEN`** — your Hugging Face token if you use HF features (**SECRET**).
   - **`JWT_SECRET_KEY`** — Base64-encoded signing secret for JWT (mark as **SECRET**).
   - **`SEED_SUPERADMIN_PASSWORD`** — optional; if set on first boot, creates `superadmin@guavagpt.local` (mark as **SECRET**).

Do not rely on committed defaults; set these in the dashboard for every environment.

Optional API vars (if you move off H2 later): `DB_URL`, `DB_USER`, `DB_PASSWORD`, `DB_DRIVER`, `DB_DIALECT`, `DB_PLATFORM` per `application.yml`.

The **web** static site already sets `REACT_APP_API_BASE_URL` to an empty string in the sample spec so the browser calls `/api/...` on the **same** App Platform hostname (ingress).

### Step 5: Deploy and wait

Trigger a deploy (first create or **Actions → Deploy**). Watch **Runtime Logs** for the **api** component until the service is healthy. The static site build publishes after `npm run build` succeeds.

### Step 6: Get the URL and smoke-test

1. Open the app’s **Overview**; copy the default URL (e.g. `https://your-app-name-xxxxx.ondigitalocean.app`).
2. Load the root URL in a browser; you should see the login UI.
3. Sign in with an account you created (e.g. after setting `SEED_SUPERADMIN_PASSWORD` on first deploy, or via **Sign up**).
4. Confirm network calls go to **`/api/...`** on the same host (DevTools → Network).

### Step 7: Continuous deployment

With `deploy_on_push: true` in the spec, pushes to the configured branch rebuild and redeploy. Protect `master` and use secrets only through the dashboard (not committed in the repo).

---

## Part B — Mental model: why two components?

- **Static site** serves HTML/JS/CSS from `frontend/build`. Those assets use **relative** API paths when `REACT_APP_API_BASE_URL` is empty, so the browser talks to the same origin.
- **Ingress** sends path `/api` to the Spring Boot container so the API is not exposed on a different subdomain unless you change the design.
- The **Dockerfile** still embeds a built frontend into the JAR for other platforms; on App Platform, the traffic to `/` is handled by the static site component, not by those static files inside the JAR.

---

## Part C — Alternative: Docker-only service (single component)

If you prefer **one** Docker service only (no separate static site):

1. Deploy one **Service** from the root `Dockerfile` with `http_port: 8080`.
2. Do **not** use the dual-component ingress in `.do/app.yaml`; use a single component so Spring serves both the SPA (from the JAR) and `/api`.

This simplifies the spec but changes how you scale and cache the frontend. The provided `.do/app.yaml` is optimized for split static + API.

---

## Part D — Resource and cost notes

- `basic-xxs` is the smallest tier; increase if you see OOM or slow JVM startup.
- Build minutes and bandwidth count toward [App Platform limits and pricing](https://docs.digitalocean.com/products/app-platform/details/pricing/).

---

## Part E — Troubleshooting

| Symptom | What to check |
|--------|----------------|
| Build fails on **web** | Node version: spec uses default build environment; if `react-router` requires Node ≥ 20, set **`environment_slug`** / buildpack or adjust Dockerfile for static-only builds—see App Platform [Node docs](https://docs.digitalocean.com/products/app-platform/how-to/manage-build-environment/). |
| Build fails on **api** | Docker build logs: Maven or `npm ci` in Docker stages; ensure repo includes `frontend/` and `pom.xml`. |
| 502 / API down | **api** logs: JVM heap (`JAVA_OPTS` in Dockerfile), crash loop, or wrong `http_port` (must be **8080**). |
| API 401 / CORS in browser | Same-domain ingress should avoid CORS for `/api`. If you use a **custom domain** or call the API from another origin, extend `SecurityConfiguration` allowed origins (e.g. `https://*.ondigitalocean.app` or your domain). |
| Empty or wrong API host in UI | Redeploy **web** after changing **`REACT_APP_API_BASE_URL`** (build-time var). |

---

## Part F — Checklist (E2E summary)

- [ ] Repo matches `github.repo` / `branch` in `.do/app.yaml`.
- [ ] App created on App Platform from that spec.
- [ ] `GROQ_API_KEY` and `HUGGINGFACE_TOKEN` set as secrets on the **api** service (recommended).
- [ ] `REACT_APP_API_BASE_URL` empty for same-host `/api` routing (default in spec).
- [ ] First deploy green; default URL loads the app.
- [ ] Login and at least one API flow verified in the browser.

---

## References

- [App Platform app spec reference](https://docs.digitalocean.com/products/app-platform/reference/app-spec/)
- [Deploy from GitHub](https://docs.digitalocean.com/products/app-platform/how-to/deploy-from-github/)
- [`doctl` apps](https://docs.digitalocean.com/reference/doctl/reference/apps/)
