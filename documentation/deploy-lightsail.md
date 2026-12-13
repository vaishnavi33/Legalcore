# Putting Legal Core online on AWS Lightsail (Mumbai)

This guide takes you from nothing to a live site at `https://yourdomain` with a padlock. You do not need to be a programmer: you will mostly click in the AWS and GoDaddy websites and paste a few commands. Plan for about one hour.

**What you get:** one small server in Mumbai running the database, the API, the website and Caddy (which gets and renews the free HTTPS certificate by itself). Fixed price, about **US$12 a month** for the 2 GB plan (check the current price on the [Lightsail pricing page](https://aws.amazon.com/lightsail/pricing/)).

Throughout this guide, replace `legalcore.in` with your own domain.

---

## Step 1. Create the AWS account

1. Go to <https://aws.amazon.com> and choose **Create an AWS account**. You need an email address, a phone number and a debit or credit card (international payments enabled).
2. Choose the **Basic (free) support plan**.
3. Sign in to the **AWS Console** as the root user.
4. Recommended: turn on two-step sign-in. Top right, click your account name, **Security credentials**, **Assign MFA device**, and follow the steps with an authenticator app.

## Step 2. Create the server

1. Open <https://lightsail.aws.amazon.com>.
2. Click **Create instance**.
3. **Instance location:** click **Change AWS Region and Availability Zone** and pick **Mumbai (ap-south-1)**.
4. **Platform:** Linux/Unix. **Blueprint:** click **OS Only**, then **Ubuntu 24.04 LTS**.
5. **Plan:** choose the **$12 USD** plan (2 GB memory, 2 vCPUs). Pick the plan with a public IPv4 address (not "IPv6-only").
6. **Name:** `legalcore`.
7. Click **Create instance**. Wait until it says **Running** (one or two minutes).

## Step 3. Give it a fixed address (static IP)

The server's address changes after a restart unless you attach a static IP. It is free while attached.

1. In Lightsail, open the **Networking** tab, click **Create static IP**.
2. Region **Mumbai**, attach to instance **legalcore**, name `legalcore-ip`, click **Create**.
3. **Write down the IP address** it shows (for example `13.233.45.67`). You need it for GoDaddy.

## Step 4. Open the HTTPS port

1. Click your instance **legalcore**, then the **Networking** tab.
2. Under **IPv4 Firewall** you will see SSH (22) and HTTP (80). Click **Add rule**, choose **HTTPS**, click **Create**.
3. The list should now show **SSH 22, HTTP 80, HTTPS 443**. Do not open any other port.

## Step 5. Point your GoDaddy domain at the server

Do this now, because it can take anything from a few minutes to a few hours to spread.

1. Sign in at <https://dcc.godaddy.com/control/portfolio>, click your domain, then **DNS** (or **Manage DNS**).
2. Find the record of **Type A** with **Name @** (it usually points to "Parked"). Click the pencil, set **Value** to your static IP from step 3, **TTL** 600 seconds (or 1/2 hour), and **Save**.
   - If there is more than one A record for `@`, delete the extra ones. Delete any **AAAA** record for `@` too.
3. For **www**: if there is already a **CNAME** with **Name www** and **Value @**, leave it. If not, add one (Type CNAME, Name `www`, Value `@`).
4. If GoDaddy shows **Forwarding** set up for the domain, remove it (Forwarding overrides the A record).
5. **Own a second domain too** (for example both `.in` and `.com`)? Repeat 2 to 4 for it, pointing at the same static IP. The server sends visitors from the second domain to the main one.

Check it from your own computer after some minutes: open <https://dnschecker.org>, type your domain, choose **A**. When most places show your static IP, it is ready.

## Step 6. Connect to the server

In Lightsail, on your instance, click **Connect using SSH**. A black terminal window opens in the browser. Everything below is typed (or pasted) there. To paste, use the clipboard icon at the bottom right of that window, or Ctrl+Shift+V.

## Step 7. Download the site and prepare the server

Paste these, one line at a time, pressing Enter after each:

```bash
git clone --branch final_UI https://github.com/vaishnavi33/legalcore.git
cd legalcore
sudo bash deploy/setup-server.sh
```

This installs Docker, adds extra memory (swap) so the website can be built on a 2 GB server, and turns on automatic security updates. It takes 2 to 3 minutes and ends with **Done**.

Then **close the SSH window and click Connect using SSH again** (so the new Docker permission takes effect), and run:

```bash
cd legalcore
```

## Step 8. Fill in the settings

```bash
bash deploy/configure.sh
```

It asks four questions:

1. **Your domain**: type it without `www` or `https`, for example `legalcore.in`.
2. **Other domains you own**: for example `legalcore.com`, or press Enter for none. They redirect to the main domain.
3. **Email for the first admin sign-in**: press Enter to use `legalcoresolutions8@gmail.com`, or type another.
4. **Use a Neon hosted database?** Press Enter for **No** (recommended, see "Database choice" below).

It creates a file called `.env` with secure random keys and passwords, and **shows the admin password once. Write it down now.**

Sign-up, customer sign-in and Track Request stay hidden on the public site for now (staff still sign in at `/login`). To show them later, add `NEXT_PUBLIC_ENABLE_ACCOUNTS=true` to `.env` and run `bash deploy/start.sh`.

Optional extras (Gmail sending, office hours, grievance officer name) can be added later with `nano .env` (save with Ctrl+O, Enter, exit with Ctrl+X), then `bash deploy/start.sh` again.

## Step 9. Start the site

```bash
bash deploy/start.sh
```

The first run builds everything and takes **5 to 10 minutes**. It finishes with a table where `api` says **healthy**, and the line **Running. Open https://legalcore.in**.

## Step 10. Check it works

1. Open `https://legalcore.in` in your browser. You should see the site with a **padlock** in the address bar.
2. Open `https://www.legalcore.in`: it should move you to `https://legalcore.in`.
3. Open `https://legalcore.in/login` and sign in with the admin email and password from step 8. Then change the password.
4. Send a test request from one of the forms and check it arrives in the Google Sheet / email as before.

**No padlock or "site can't be reached"?** Usually DNS has not spread yet. Wait 15 minutes and try again. To see what is happening:

```bash
docker compose logs --tail=50 caddy
```

Lines with `certificate obtained successfully` mean HTTPS is ready. Errors that mention DNS or "timeout" mean GoDaddy is not pointing at the server yet (recheck step 5) or port 443 is not open (recheck step 4). Caddy retries by itself, so you do not need to restart anything.

---

## Everyday tasks

All of these are run in the SSH window, inside the `legalcore` folder (`cd legalcore` first).

| Task | Command |
| --- | --- |
| Put the latest code from GitHub online | `bash deploy/update.sh` |
| See if everything is running | `docker compose ps` |
| See the API's messages | `docker compose logs --tail=100 api` |
| Restart everything | `docker compose restart` |
| Back up the database and documents now | `bash deploy/backup.sh` |

### Automatic backups

Turn on daily backups at 02:30 server time (UTC), kept for 14 days in `~/backups`:

```bash
mkdir -p ~/backups && (crontab -l 2>/dev/null; echo "30 2 * * * bash $HOME/legalcore/deploy/backup.sh >> $HOME/backups/backup.log 2>&1") | crontab -
```

Also turn on **Lightsail automatic snapshots** (instance page, **Snapshots** tab, **Enable automatic snapshots**). They cost a little extra per GB but save the whole server every day, so you can get it back even if the server itself breaks.

To restore a database backup (this replaces the current data):

```bash
gunzip -c ~/backups/db-YYYY-MM-DD-HHMM.sql.gz | docker compose exec -T db psql -U legalcore -d legalcore
```

(For a clean restore, first run `docker compose exec -T db psql -U legalcore -d postgres -c "DROP DATABASE legalcore WITH (FORCE)" -c "CREATE DATABASE legalcore OWNER legalcore"`.)

---

## Database choice: on the server (default) or Neon

| | On the server (default) | Neon (free plan) |
| --- | --- | --- |
| Cost | Included in the $12 server | Free within Neon's free-plan limits |
| Speed | Fastest: database sits next to the site in Mumbai | Slower: Neon has no Mumbai region, the nearest is Singapore, so every page that reads data waits a little longer, and a free database that has been idle takes a moment to wake up |
| Backups | `deploy/backup.sh` + Lightsail snapshots | Neon keeps a short history you can restore from |
| Size limit | The server's disk (60 GB on the $12 plan) | Small storage limit on the free plan |

Recommendation: keep the default. Neon makes sense later if you want the database separate from the server.

**To use Neon:**

1. Sign up at <https://neon.tech>, create a project, region **AWS Asia Pacific (Singapore)**, Postgres 16 or newer.
2. On the project dashboard click **Connect** and copy the connection string (it starts with `postgresql://` and ends with `?sslmode=require`).
3. On the server: `bash deploy/configure.sh`, answer **y** to the Neon question and paste the string. Then `bash deploy/start.sh`.

The tables are created in Neon automatically on start. Data already in the server's database is not copied across; to move it, ask for help with a one-off `pg_dump`/`psql` copy.

---

## What the deployment files are

| File | What it does |
| --- | --- |
| `docker-compose.yml` | The database, API and website (also used for local runs) |
| `docker-compose.prod.yml` | Adds Caddy on ports 80 and 443 with automatic HTTPS, and stops publishing the website on port 3000 |
| `docker-compose.neon.yml` | Only with Neon: skips the local database and uses `DATABASE_URL` from `.env` |
| `deploy/Caddyfile` | HTTPS for `DOMAIN`, compression, and `www` redirect |
| `deploy/setup-server.sh` | One-time server preparation: Docker, swap, security updates, log size limits |
| `deploy/configure.sh` | Writes `.env` with your domain and generated secrets (`SECRET_KEY`, database and admin passwords) |
| `deploy/start.sh` | Builds and starts everything, waits until the API is healthy |
| `deploy/update.sh` | `git pull` and `start.sh` |
| `deploy/backup.sh` | Database dump and uploaded documents into `~/backups`, keeps 14 days |

`.env` holds the secrets. It stays on the server only, is never committed to GitHub, and is readable only by the `ubuntu` user. `configure.sh` keeps the existing `SECRET_KEY` and passwords when you run it again, so signed-in users and the database keep working.
