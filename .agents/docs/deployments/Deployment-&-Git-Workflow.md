# Deployment & Git workflow

How the Selegrid website goes from `main` to production, and how to set the server up. A VPS with CloudPanel and pm2, and releases started by a tag. The site has no database, sign-in or server secrets, so nothing is backed up yet; the folders for it are set up in advance ([4.5](#45-site-and-data-folders)).

The owner does every server and GitHub-settings step. Agent sessions never connect to the VPS; they change the code, the scripts and this guide, and release (push a tag) through the `release` skill when asked.

| Fact | Value |
| --- | --- |
| Live site | https://selegrid.ultrafast.work. The deploy takes the domain from the GitHub repository variable `SITE_DOMAIN` ([4.6](#46-github-variable-and-secrets)) |
| Repository | https://github.com/ultrafastwork/selegrid-website (public) |
| `<site-user>`, `<vps>` | Placeholders: the CloudPanel site user and the server's address. Kept out of this public repository |

None of this has run yet: the first deploy is its first real test. CI has no deploy rehearsal.

1. [At a glance](#1-at-a-glance)
2. [Release a new version](#2-release-a-new-version)
3. [Roll back](#3-roll-back)
4. [First-time setup](#4-first-time-setup)
5. [Reference](#5-reference)
6. [Checks on the real domain](#6-checks-on-the-real-domain)
7. [Safety checklist](#7-safety-checklist)

## 1. At a glance

| Topic | How it works |
| --- | --- |
| Trigger | Push a tag `vX.Y.Z`. Pushing `main` alone only runs CI |
| Guard | The tagged commit must be on `origin/main` |
| Checks | The whole CI workflow runs on the tag first |
| Build | On the VPS, in a new release folder. The running release is untouched until it works |
| Switch | The `current` symlink moves, pm2 restarts, and `/api/health` must answer, or `current` moves back |
| Login | A dedicated Ed25519 key (`SSH_KEY`) as the CloudPanel site user |
| Reading the repo | The job's temporary read-only `GITHUB_TOKEN`. Nothing is stored on the server |
| Environments | Production only |

```
HTTPS -> CloudPanel nginx -> 127.0.0.1:7812 -> pm2 "selegrid-website" -> ~/htdocs/selegrid.ultrafast.work/current/server.js
```

```
~/htdocs/selegrid.ultrafast.work/
  .env                               server settings, mode 600; linked into every release
  repo.git/                          bare repository; each deploy fetches the tag into it
  releases/<UTC time>-<commit>/      code, node_modules, dist, REVISION
  current -> releases/...            what pm2 runs

~/selegrid-website-data/             mode 700, outside the site folder; empty for now
  backups/
```

The server's `.env` ([4.5](#45-site-and-data-folders)) only names the data and backup folders, which nothing reads yet. `VITE_SITE_URL` is not in it: it is baked in when building, and the release script sets it to `https://selegrid.ultrafast.work`. The server makes one outgoing request: GitHub's public API, for Selegrid's latest release (cached 15 minutes, with a built-in fallback).

## 2. Release a new version

1. `pnpm format`, then `pnpm check`.
2. Bump `version` in `package.json`, committed alone: `vbump: X.Y.Z`. The first release needs no bump.
3. `git tag -a vX.Y.Z -m "vX.Y.Z"`
4. Push `main` first, then the tag:

   ```powershell
   git push origin main
   git push origin vX.Y.Z
   ```

5. Watch **Actions → Deploy**, or `gh run list --workflow deploy.yml --limit 1` and `gh run watch <id> --exit-status`.

Never move or re-push a tag that is on origin: fix forward with a new patch version.

A new release of **Selegrid itself** needs no website release: the version, size and download link update within 15 minutes.

## 3. Roll back

**Preferred:** `git revert <commit>` on `main`, bump the patch version, tag, push.

**Fast:** switch to the previous release, which is still on disk. As the site user:

```bash
site=~/htdocs/selegrid.ultrafast.work
cd "$site"
ls -1 releases           # newest last
readlink current         # the bad one
ln -sfn "$site/releases/<previous>" current.next && mv -Tf current.next current
source ~/.nvm/nvm.sh && nvm use 26.15.1
SELEGRID_WEBSITE_APP_DIR="$site/current" pm2 startOrRestart current/ecosystem.config.cjs --env production
pm2 save
curl -fsS http://127.0.0.1:7812/api/health
```

## 4. First-time setup

### 4.1 CloudPanel site, DNS, certificate

1. **Sites → Add Site → Create a Node.js Site**: `selegrid.ultrafast.work`, newest Node.js offered (not used: pm2 runs the nvm version), **App Port `7812`**. Note the site user.
2. **DNS**: `selegrid.ultrafast.work` must lead to the VPS (it is a `CNAME` to `ultrafast.work`). Check: `Resolve-DnsName selegrid.ultrafast.work`.
3. **SSL/TLS → Actions → New Let's Encrypt Certificate**, once DNS resolves.

Check that the port is free, as the site user:

```bash
ss -ltn | grep -c ':7812 '     # 0
```

Check the certificate from the PC:

```powershell
curl.exe -sS -o NUL -w "%{http_code}`n" https://selegrid.ultrafast.work/
```

`502` before the first deploy is fine. A certificate error means the placeholder is still there.

### 4.2 SSH key for GitHub Actions

Background: [the SSH key guide](Set-Up-SSH-Key-Based-Login-from-Windows-11-to-Ubuntu-24.04.md). Neither half stays on the PC.

```powershell
# 1. Create the pair (Enter twice: Actions can't type a passphrase)
ssh-keygen -t ed25519 -C "github-actions-deploy-selegrid-website" -f $HOME\.ssh\selegrid-website-deploy-key

# 2. Install the public half (asks for the site user's password once)
Get-Content $HOME\.ssh\selegrid-website-deploy-key.pub | ssh <site-user>@<vps> "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"

# 3. Test: must log in without a password, then `exit`
ssh -i $HOME\.ssh\selegrid-website-deploy-key <site-user>@<vps>

# 4. Store the private half as a secret
Get-Content $HOME\.ssh\selegrid-website-deploy-key -Raw | gh secret set SSH_KEY --repo ultrafastwork/selegrid-website

# 5. Delete both files
Remove-Item $HOME\.ssh\selegrid-website-deploy-key, $HOME\.ssh\selegrid-website-deploy-key.pub
```

### 4.3 Tools on the VPS

As the **site user** (each CloudPanel site user has its own nvm, pnpm and pm2):

```bash
git --version && tar --version | head -1 && curl --version | head -1

ls ~/.nvm/nvm.sh && source ~/.nvm/nvm.sh
# missing? curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash && source ~/.nvm/nvm.sh
nvm install 26.15.1 && nvm alias default 26.15.1     # NODE_VERSION in deploy.yml

pnpm --version     # missing? curl -fsSL https://get.pnpm.io | sh - && source ~/.bashrc
pm2 --version      # missing? npm install -g pm2

# The way the workflow loads them:
bash -c 'source ~/.nvm/nvm.sh && nvm use 26.15.1 >/dev/null && export PATH="$HOME/.local/share/pnpm:$PATH" && node --version && pnpm --version && pm2 --version'
```

Don't set `NODE_ENV=production` in this user's shell: the build needs the dev dependencies.

**Git identity.** A new site user has none. Deploys never commit, but a commit made by hand on the server needs one:

```bash
git config --global --get user.name
git config --global --get user.email

# Either one empty? Use your name and your GitHub no-reply address
# (GitHub → Settings → Emails), the same as for the other site users:
git config --global user.name "<your name>"
git config --global user.email "<id>+<username>@users.noreply.github.com"
```

**Pull by hand (optional).** Clone outside the site folder. The repository is public, so reading it needs no SSH key or token; push from the PC:

```bash
git clone https://github.com/ultrafastwork/selegrid-website.git ~/selegrid-website-src
git -C ~/selegrid-website-src pull     # later, to update it
```

A manual pull never updates the live site; a tag does ([2](#2-release-a-new-version)).

**Don't add a `url.<…>.insteadOf` rule** to the global git config: it would rewrite the HTTPS address the deploy fetches from. The settings above don't affect the deploy.

### 4.4 Start pm2 on boot

```bash
source ~/.nvm/nvm.sh && nvm use 26.15.1
pm2 startup systemd                  # prints a command: run it as root, without `sudo`
pm2 save                             # empty before the first deploy; every deploy saves too
systemctl is-enabled pm2-$(whoami)   # enabled
pm2 install pm2-logrotate && pm2 set pm2-logrotate:max_size 10M && pm2 set pm2-logrotate:retain 14
```

### 4.5 Site and data folders

CloudPanel created `~/htdocs/selegrid.ultrafast.work`; the first deploy adds `repo.git`, `releases/` and `current`. Never clone or `git init` inside it.

Create the data folder **outside** the site folder, as the site user:

```bash
mkdir -p ~/selegrid-website-data/backups
chmod 700 ~/selegrid-website-data ~/selegrid-website-data/backups
ls -ld ~/selegrid-website-data ~/selegrid-website-data/backups     # drwx------ twice
```

Both stay empty for now: the site stores no data, and neither the app nor the deploy uses them. They are ready for the day it does. Backup commands, cron jobs and an off-site copy come with that change.

Then create the production `.env` in the site folder. The shell fills in `$HOME`, so the paths in the file are absolute:

```bash
cd ~/htdocs/selegrid.ultrafast.work
cat > .env <<EOF
DATA_DIR=$HOME/selegrid-website-data
BACKUP_DIR=$HOME/selegrid-website-data/backups
EOF
chmod 600 .env
cat .env     # /home/<site-user>/selegrid-website-data, twice
```

Leave out `VITE_SITE_URL` (the deploy sets it from `SITE_DOMAIN`), `PORT`, `HOST` and `NODE_ENV` (`ecosystem.config.cjs` sets them). The deploy links this file into each release, so a new or changed `.env` counts from the next deploy; after changing an already linked one, `pnpm pm2:fresh` in `current` is enough. Locally, `.env` uses `./.data` and `./.data/backups`; see `.env.example`.

### 4.6 GitHub variable and secrets

```powershell
gh variable set SITE_DOMAIN --repo ultrafastwork/selegrid-website --body "selegrid.ultrafast.work"   # no https://, no slash
gh secret set SSH_HOST --repo ultrafastwork/selegrid-website                          # prompts for the value
gh secret set SSH_USERNAME --repo ultrafastwork/selegrid-website                      # the site user
gh secret list --repo ultrafastwork/selegrid-website                                  # SSH_HOST, SSH_KEY, SSH_USERNAME
```

### 4.7 First deploy

Push `v0.1.0` ([2](#2-release-a-new-version)). Then, on the VPS:

```bash
source ~/.nvm/nvm.sh && nvm use 26.15.1
pm2 ls                                                 # selegrid-website: online
pm2 describe selegrid-website | grep 'script path'     # .../current/server.js
curl -fsS http://127.0.0.1:7812/api/health             # {"data":{"status":"ok"}}
```

Another script path? `cd ~/htdocs/selegrid.ultrafast.work/current && pnpm pm2:fresh`.

## 5. Reference

### How a deploy runs

```
git push origin vX.Y.Z -> .github/workflows/deploy.yml
  verify-main   SITE_DOMAIN set? tagged commit on origin/main?      no -> stop
  checks        ci.yml on the tag                                   fail -> stop
  deploy        certificate trusted?                                no -> stop, server untouched
                fetch the tag into repo.git
                scripts/deploy/release.sh from the tagged commit:
                  1. unpack into releases/<time>-<commit>
                  2. pnpm install --frozen-lockfile; pnpm build     fail -> remove folder, stop
                  3. switch current; restart pm2
                  4. /api/health within 30 s                        fail -> switch back, stop
                  5. keep the newest 3 releases + the previous
                public checks: health, http -> https, port closed, no site-folder files served
```

### Gotchas

- **Changing the domain** needs a new release: set `SITE_DOMAIN` and create the CloudPanel site first. The release folder follows the name.
- **pm2 runs `current/server.js`, not `dist/server/node.js`.** The generated file only listens when it is `process.argv[1]`; under pm2 it shows "online" without listening.
- **`SELEGRID_WEBSITE_APP_DIR` must be set** on `startOrRestart`, or pm2 can keep an old release folder.
- **Changing the Node version**: update `NODE_VERSION` in `deploy.yml` and `node-version` in `ci.yml`. Before the tag, as the site user: `nvm install <version> && nvm alias default <version> && npm install -g pm2`. After the deploy: `pm2 update`, redo [4.4](#44-start-pm2-on-boot), then `pnpm pm2:fresh`.
- **A failed certificate check on the first deploy**: issue the certificate, then **Re-run failed jobs**. Don't push a new tag for it.
- **Deleting the CloudPanel site deletes the site user's home**, including `~/selegrid-website-data` and its backups. While that folder is empty, nothing is lost for good: the site is rebuilt from Git. Once it holds data, copy a backup off the server first.
- **Port 7812 on the PC too** (`strictPort`): free it rather than changing it.

## 6. Checks on the real domain

Read-only, from the PC:

```powershell
curl.exe -fsS https://selegrid.ultrafast.work/api/health
curl.exe -sI http://selegrid.ultrafast.work/ | Select-String '^(HTTP|Location)'          # 301 to https://
curl.exe -s https://selegrid.ultrafast.work/ | Select-String -Pattern '<link[^>]*canonical[^>]*>' | ForEach-Object { $_.Matches.Value }
curl.exe -s https://selegrid.ultrafast.work/robots.txt
curl.exe -s https://selegrid.ultrafast.work/sitemap.xml
curl.exe -s -o NUL -w "%{http_code}`n" https://selegrid.ultrafast.work/no-such-page      # 404
```

Yours:

- [ ] Open the site on a phone, in light and dark.
- [ ] The download button gives the current installer.
- [ ] Add the domain to Google Search Console and Bing Webmaster Tools, and submit `https://selegrid.ultrafast.work/sitemap.xml`.
- [ ] pm2 brings the site back after a reboot (this restarts every site on the VPS).

## 7. Safety checklist

1. A dedicated deploy key, for this site user only. Never a personal access token on the server.
2. Deploy as the site user, never root.
3. Secrets only in GitHub Secrets (`SSH_*`). Never in the repo, `.agents/`, logs or chat.
4. Only tags on `main` deploy, after CI passes on the tag. Deploys never overlap.
5. One pm2 process; `pm2 save` after changing the list.
