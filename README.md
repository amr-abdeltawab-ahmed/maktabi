# Maktabi

**Amr Abdeltawab's portfolio as a virtual office you can walk through.** *Maktabi* (مكتبي) is Arabic for "my office".

**[Live demo: office.amrabdeltawab.com](https://office.amrabdeltawab.com)**

My other portfolio is [AmrOS](https://www.amrabdeltawab.com), a small desktop operating system.

![The office by night, with a lamp on every object that opens a section](.github/images/office-night.jpg)

[Features](#features) · [Quick start](#quick-start) · [Make it yours](#make-it-yours) · [Production](#production) · [How it works](#how-it-works) · [Development](#development-and-tests) · [Limits](#limits) · [License](#license)

## Features

- **A 3D office.** Every section is an object in the room: projects on the workstation, system design on the whiteboard, skills on the bookshelf, and more. The camera flies to it.
- **Also a normal website.** Every section has its own address, and Back, Forward and direct links work. The content is readable without 3D or JavaScript.
- **Projects.** A searchable list, a page for each project with screenshots, and diagrams you can pan and zoom.
- **A recruiter view.** One page with the essentials, which prints as a CV.
- **A terminal and search.** Press `T` or `Ctrl K`.
- **Day and night**, sound that is off until you ask, reduced motion, and keyboard use throughout.
- **Phones and tablets** have their own layouts.

![The same office by day](.github/images/office-day.jpg)

![A project page](.github/images/project.jpg)

![Skills, shown beside the bookshelf](.github/images/skills.jpg)

| On a phone |
|---|
| <img src=".github/images/phone.jpg" alt="The office on a phone" width="260"> |

## Quick start

You need [Docker](https://docs.docker.com/get-docker/) with Compose.

```sh
git clone https://github.com/amr-abdeltawab-ahmed/maktabi.git
cd maktabi
docker compose up -d --build --wait
```

Then open <http://localhost:4373>. To stop it, run `docker compose down`. To use other ports, copy `.env.example` to `.env` and change them.

## Make it yours

All words and facts are JSON files in `content/`. Edit them and build again; a mistake stops the build and names the file and the field. [content/README.md](content/README.md) explains each file, how to add a project and how to set a CV.

The code is yours to use under the MIT licence. Amr's portrait, character, texts and pictures are not: see [License](#license).

## Production

The live site runs on [Vercel](https://vercel.com/). To host it yourself, use the [Caddy](https://caddyserver.com/) container, which serves the static files:

1. Point a DNS `A` record at your server.
2. Open TCP 80 and 443, and UDP 443 for HTTP/3, in your provider's firewall and on the server itself.
3. Create `.env` and start:

```sh
cp .env.example .env    # SITE_ADDRESS=your-domain.example, HTTP_PORT=80, HTTPS_PORT=443
docker compose up -d --build --wait
```

With a domain in `SITE_ADDRESS`, Caddy gets a certificate and serves HTTPS. Also set `url` in `content/site.json` to the real address. To update, pull and run the last command again.

**Small server.** The build does not fit in 1 GB of memory. Build on your own computer for the server's platform and send the image. The server then needs only `docker-compose.yml` and `.env`.

```sh
docker buildx build --platform linux/amd64 -t maktabi --load .
docker save maktabi | gzip | ssh user@your-domain.example 'gunzip | docker load'
# then on the server
docker compose up -d --no-build --wait
```

**Behind another proxy.** If something else already uses ports 80 and 443, keep `SITE_ADDRESS=:80`, pick a free `HTTP_PORT` and point your proxy at it.

When self-hosting, HTTPS and ARM servers have not been tried yet.

## How it works

- **Static export.** Next.js builds plain files. There is no server code, no API and no database.
- **Baked light.** The room's light is rendered into textures ahead of time, so the browser computes no lights or shadows.
- **Picture first.** Each view starts as a still picture that is part of the page. When the browser is idle, a transparent three.js canvas is added over it and flies between fixed cameras.
- **Fallback.** Without WebGL 2, on phones by default, or with data saver or little memory, the pictures stay. If the live room fails, the page keeps working and offers a restart.

| Folder | What |
|---|---|
| `content/` | All words and facts |
| `src/` | The app: `app/` pages, `components/`, `office/` (stage and 3D room), `lib/`, `store.ts` |
| `public/` | Pictures and the 3D model |
| `tools/` | Makes the picture sizes (`images.mjs`); how the model was exported and the light baked (`blender/`). The source `.blend` is not included |
| `tests/` | Unit and browser tests |

**Built with** Next.js, React, TypeScript, Tailwind CSS, three.js, React Three Fiber, Zustand and Caddy.

## Development and tests

With [Node 24](https://nodejs.org/):

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run typecheck
npm run test:unit
npx playwright install chromium
npm run build && npm run test:e2e
```

`npm run build` writes the site to `out/`, which runs on any static host. Only production builds on Vercel count visits and measure page speed, with Vercel Web Analytics and Speed Insights. The browser tests serve `out/` on port 3100, or use what already answers there; set `BASE_URL` to test another address.

## Limits

- Section close-ups are evening pictures, also in day mode.
- The character turns his head, breathes and sways. He does not type, walk or wave.
- The contact form opens a draft in the visitor's email app. The site sends nothing.
- The office model cannot be rebuilt from this repository.
- Tested in Chromium only.

## License

- **Code:** [MIT](LICENSE).
- **Amr's content** (portrait, 3D character, texts, pictures and 3D model): all rights reserved. You may view it and run a local copy, not use it as someone else's portfolio. See [content/LICENSE.md](content/LICENSE.md).
- **Climate data in the Climundo screenshots:** [CRU TS 4.10](https://crudata.uea.ac.uk/cru/data/hrg/) (University of East Anglia, [ODbL](https://opendatacommons.org/licenses/odbl/1.0/)), [CMIP6](https://wcrp-cmip.org/cmip6/) models MPI-ESM1-2-LR and MRI-ESM2-0 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), and simplified [boundaries](https://data.humdata.org/dataset/cod-ab-egy) from CAPMAS and the World Food Programme ([CC BY-IGO 3.0](https://creativecommons.org/licenses/by/3.0/igo/)).
