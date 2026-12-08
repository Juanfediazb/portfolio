# page_server — my portfolio

A portfolio in plain HTML and CSS: a written page for the work, a page for the
coursework, and a scroll driven film. No framework, no runtime dependency, no
build step beyond copying files. A tiny Node server for local work, and a
static build that ships to Cloudflare or to a Docker container.

It is live at **<https://portfolio.jfdiazbus.workers.dev>**.

Services, the blog and reader accounts are **not** part of this site. They live
in the separate `../personal_page` project. Nothing here links to them.

If you are here to change how it looks, read **[`docs/style.md`](docs/style.md)**
first: it explains where every value lives and what not to break. This file is
about running, testing and shipping it.

### The pages

| Route         | Page                    |
| ------------- | ----------------------- |
| `/`           | the film: a scroll tour |
| `/portfolio`  | the portfolio           |
| `/experience` | work history and skills |
| `/education`  | the Epitech coursework  |
| `/projects`   | things I built          |

`/home` still works and redirects to `/portfolio`; `/school` redirects to
`/education`.

Pretty URLs are the host's job — Cloudflare `html_handling`, nginx `try_files`,
and a rewrite table in the local server — so nothing ships an `_redirects` file.

## Everyday commands

| Command           | What it does                                                      |
| ----------------- | ----------------------------------------------------------------- |
| `pnpm install`    | Install the dev tools (only needed once, and after a fresh clone) |
| `pnpm start`      | Open it at <http://localhost:3000>                                |
| `pnpm dev`        | The static site at `http://localhost:3000`                        |
| `pnpm dev:worker` | Build, then run the Worker with local assets at port 8787         |
| `pnpm test`       | Run the tests                                                     |
| `pnpm build`      | Write the deployable site to `dist/`                              |
| `pnpm format`     | Tidy the code with Prettier                                       |
| `pnpm run deploy` | Build and ship `dist/` to Cloudflare                              |

`node_modules/` and `dist/` are not committed — they are built from
`package.json` and the source files.

## What's in here

| Path                              | What it does                                                        |
| --------------------------------- | ------------------------------------------------------------------- |
| `portfolio.html`                  | The portfolio, served at `/portfolio`: a short summary of each part |
| `experience.html`                 | Work history and skills, served at `/experience`                    |
| `education.html`                  | The Epitech coursework, served at `/education`                      |
| `projects.html`                   | The things I built, served at `/projects`                           |
| `world.html`, `world.js`          | The front page: the scroll world, and its config                    |
| `world/`                          | The film: scene sources, the render + motion steps, and `out/`      |
| `style.css`                       | The tokens, the type scale, the spacing scale, then the rules       |
| `index.js`                        | The local server. No dependencies, only Node's own modules          |
| `worker.js`                       | Hands every request to the static asset binding                     |
| `scripts/build.mjs`               | Assembles `dist/` for Docker and Cloudflare                         |
| `scripts/deploy.mjs`              | Builds and uploads, reading credentials from `.secrets`             |
| `bar.js`                          | Turns the bar solid once the page scrolls                           |
| `docs/style.md`                   | Why the site looks the way it does, and how to change it            |
| `test/`                           | Tests for the server, the pages, the styles, the build and film     |
| `Dockerfile`, `docker/nginx.conf` | The container that serves `dist/`                                   |

## Editing the text

Everything you might want to change is in `portfolio.html` (the portfolio) or
`world.js` (the world's copy):

- **Contact details** — search for `juan-felipe.diaz-bustamante` and replace
  the email, and update the GitHub link if you like.
- **Project descriptions** — each project is an `<article class="project">`
  block: a title, one sentence saying what it is, and a `.detail` paragraph
  saying how it works.
- **Sections** — the portfolio is one `<section class="block" id="...">` per
  part: experience, education, projects and contact. Adding or renaming one
  means changing the bar's nav and the world's sections as well.
- **Where I have worked** — the rows live under `<ul class="werk">`, one
  `.werk-row` each, with the years in the left column.
- **Education** — the long coursework list is in `education.html`, served at
  `/education`. Work history is in `experience.html` and the things I built are
  in `projects.html`.

## The style

One typeface for the interface (Geist) and a monospace for data (Geist Mono),
flat surfaces, hairlines instead of boxes, and one red accent. Every colour
pair is checked against WCAG AA on the background.

The tokens live at the top of `style.css`, in three blocks: colours, then the
type scale, then the spacing scale. `world/kit.mjs` holds the matching set the
film is drawn with.

## How it moves

The bar stays pinned to the top and turns solid once you scroll. Sections and
cards arrive as they come into view. The arrivals are CSS alone
(`animation-timeline: view()`), and every animation sits inside a reduced
motion guard. `bar.js` is the only script the written pages load: it turns the
bar solid when the page moves, watching a one pixel sentinel rather than
listening to every scroll event, and it runs the phone menu.

## The scroll world

The front page (`/`) is a scroll driven flight through a print shop, five
scenes long. The film is **made by hand rather than by a video model**: the
scenes are drawn as cardstock in `world/kit.mjs` and `world/scenes.mjs`,
rendered to transparent PNGs with headless Chrome, and animated with ffmpeg.

| Command                            | What it does                                            |
| ---------------------------------- | ------------------------------------------------------- |
| `node world/render.mjs`            | redraw all layers to `world/build/{svg,png}`            |
| `node world/render.mjs print-room` | just one scene, while tuning the art                    |
| `node world/motion.mjs`            | dives, wipes and posters into `world/out`               |
| `node world/motion.mjs preview`    | write frames from every clip into `world/build/preview` |

`world/engine.js` is the scrub engine, kept unchanged so it can be pulled from
upstream later; `world.js` holds only the config. `world/build` is scratch and
is not committed; `world/out` is the film the site ships.

## Tests

`pnpm test` runs the suites for the server, the portfolio page, the experience,
education and projects pages, the styles, the bar, the build, the deploy, the
project promises and the film. Every page is checked twice: once by a test that loads it, once by hand
with Lighthouse at 390px wide.

## Conventions

- **Copy rules.** No hyphens inside sentences, sentence case headings, no
  clichés, second person, active voice.
- **No runtime dependencies.** `index.js` and the browser code use nothing but
  the platform.
- **Commit messages** start with a bracketed verb: `[ADD]`, `[CHANGE]`, `[FIX]`.
- **Every page is checked twice** before it ships.

## Deploying to Cloudflare

Cloudflare builds the site from this repository: on every push to `main` it
runs `pnpm build` and uploads `dist/` as a Worker that serves static files.
`.github/workflows/ci.yml` only runs the tests and the build, so nothing can
deploy twice.

| Field           | Value                                    |
| --------------- | ---------------------------------------- |
| Worker name     | `portfolio` — must match `wrangler.toml` |
| Git branch      | `main`                                   |
| Root directory  | `page_server`                            |
| Build command   | `pnpm build`                             |
| Deploy command  | `npx wrangler deploy`                    |
| Preview command | leave the default                        |

`wrangler.toml` must keep the `[previews]` block: branch builds run
`wrangler preview`, and without that block they refuse to run.

### Deploying by hand

```bash
cd page_server
pnpm run deploy              # builds dist/, then uploads it
pnpm run deploy -- --dry-run # builds and reports, without uploading
```

> `pnpm run deploy`, not `pnpm deploy`: pnpm has its own `deploy` command.

Log in once with `pnpm exec wrangler login`, or put `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` in the gitignored `.secrets`. Never paste a token into
`wrangler.toml`, an issue or a chat.

## Running it in Docker

The container needs the client sites that sit beside this folder, so build
from the repository root:

```bash
docker build -f page_server/Dockerfile -t portfolio .
docker run --rm -p 8080:80 portfolio
```

Then open <http://localhost:8080>.
