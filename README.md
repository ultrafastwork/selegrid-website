# Selegrid website

The website of [Selegrid](https://github.com/ultrafastwork/selegrid), a fast, native spreadsheet for Windows 11. Live at **https://selegrid.ultrafast.work**.

Server-rendered with SolidJS 2 (start mode of `@solidjs/vite-plugin`, not SolidStart) and Tailwind CSS v4. There is no sign-in and no database.

## Getting started

Needs Node.js 26 and pnpm.

```powershell
pnpm install
pnpm dev
```

The site runs at http://localhost:7812. Production uses the same port.

## Commands

| Command           | What it does                           |
| ----------------- | -------------------------------------- |
| `pnpm dev`        | Development server                     |
| `pnpm build`      | Builds `dist/client` and `dist/server` |
| `pnpm start:prod` | Runs the build                         |
| `pnpm check`      | Types, Solid lint, tests and build     |
| `pnpm format`     | Prettier                               |

## Settings

Copy `.env.example` to `.env`. `VITE_SITE_URL` is the public address. It is read when building, and canonical links, Open Graph tags and the sitemap need it. Leave it empty for development.

`DATA_DIR` and `BACKUP_DIR` (locally `./.data` and `./.data/backups`) are reserved: the site stores no data yet, so nothing reads them.

## More

- [AGENTS.md](AGENTS.md): how the project is organized, and the rules for working on it
- [Product facts](.agents/docs/product.md): what the site may claim, with sources
- [Deployment](.agents/docs/deployments/Deployment-&-Git-Workflow.md)
