# Personal website: Payam (Sam) Soltanzadeh

A one-page academic site. Black and white, one muted blue accent, light and dark mode,
and a motion design built around one idea: **noise resolves into signal**, like a
denoiser does.

It is a static site built with [Astro](https://astro.build). There is no framework
running in the browser. The finished page is one HTML file plus two font files.

---

## 1. Edit the text (the only file you normally touch)

All text lives in **`src/content/site.ts`**.

1. Open `src/content/site.ts`.
2. Change the text between the quotes.
3. Save. If the site is running locally (see section 3), it updates by itself.

Rules built into the site:

- A field that is empty (`''`) is **not shown**. Nothing appears as "TODO" on the live site.
- Search the file for `FILL IN` to find what is still missing.
- No em-dashes, American English, and nothing that is not true.

### Things you still need to add

| What | How |
| --- | --- |
| **Photo** | Put a square photo (at least 800 x 800) in `public/`, for example `public/photo.jpg`. In `site.ts` set `photo: 'photo.jpg'`. Until then the site shows the initials "PS" in a circle. |
| **CV** | Put the file at `public/cv.pdf`. In `site.ts` set `cv: { file: 'cv.pdf' }`. The "Download CV (PDF)" buttons appear in the hero and in Contact. |
| **Thesis figures** | Put two images **of the same size** in `public/` (noisy input, denoised output). In `site.ts` fill `figure: { noisy: 'fig-noisy.png', denoised: 'fig-denoised.png', caption: '...' }`. They replace the schematic illustration in the Research scroll story. |
| **LinkedIn, GitHub, Scholar, ORCID** | Paste the full links in `contact.links`. Empty ones stay hidden. |
| **arXiv link** | Paste it in `publications[0].link`. |
| **Years, university name** | See the `FILL IN` notes in `education`. |

If you change your name or headline, also replace `public/og.png` (the 1200 x 630 picture
that appears when the link is shared) and `public/apple-touch-icon.png`.

### Never publish

Home address, date of birth, phone numbers, tax or VAT numbers, residence permit
details, private family information. The site has no field for any of these. Keep it so.

### The "Work with me" section

Everything in it comes from `collab` in `site.ts`:

- `offers`: the cards visitors can choose. Each one has a `title`, one honest line of `text`
  and a `basis` (where that experience comes from). Add, change or remove cards freely, but
  only list work you would really take on.
- `kinds` and `timelines`: the choices under "How should we work together?" and "When?".
- `greeting`: the first line of the request that visitors send you.
- `show: false` hides the whole section, its link in the top bar and its button in the hero.

**How a request reaches you.** By default, "Send request" opens the visitor's own email app
with the request already written, addressed to the email in `contact`. The site stores
nothing and sends nothing by itself. If no email app opens, the visitor gets three other
ways: open the request in Gmail, try again, or copy the text.

**Optional: send straight from the page.** If you want requests to arrive without the
visitor's email app, create a form at a form service (for example Formspree), and paste the
form address into `collab.endpoint`, for example `'https://formspree.io/f/abcdwxyz'`. The
page then posts the request to that address as JSON (`name`, `email`, `organization`,
`topics`, `kind`, `timeline`, `message`) and falls back to the email app if the service
cannot be reached. This path was tested with a stand-in service, not with a real Formspree
account, so send yourself one test request after you set it up. Note that a form service
receives your visitors' names and emails. In Germany that normally means your site needs a
privacy notice that says so.

---

## 2. What moves, and why

| Where | What happens |
| --- | --- |
| Hero | A halftone "dose map" with simulated Monte Carlo noise. The hero stays on screen while you scroll: the name lifts away, the picture moves to the middle and denoises, starting at the target and spreading outward. A meter runs from "Noise" to "Signal". A lens also follows the pointer and shows the clean signal inside it. Labeled as an illustration, not thesis data. |
| Hero text | The name rises line by line on load. The dots flow around it. |
| About | The words of the bio take full ink as you scroll through them. |
| Big moving text | Between About and Research, two large lines with your research interests slide in opposite directions as you scroll. |
| Research | A dark panel opens from a rounded card to the full width. Inside, the figure stays in place while four steps (Data, Models, Benchmark, Evaluation) scroll past. Each step moves the handle: all noise, the denoised side sweeps in, side by side, all clean. You can still drag the handle and change the "simulated statistics". Then the key numbers count up. |
| AL-RNN | The Lorenz-63 system, integrated live. The trail grows and the view turns as you scroll. Drag to rotate. |
| Experience | The timeline line fills as you scroll. Filter buttons rearrange the list. |
| Skills | Language levels fill in on a CEFR scale (A1 to C2). |
| Projects | The cards start as a loose stack and fan out to their places as you scroll. A soft light follows the pointer across each card. |
| Work with me | A request builder. Chosen cards fill with ink from the point where they were pressed. The request on the right is written while the visitor fills in the form, and a noise-to-signal meter fills up. On phones the meter rides along at the bottom of the screen. |
| Contact | A second dark panel opens up as the last scene of the page. |
| Top bar | Scroll progress line, a marker that slides to the current section, a theme switch that grows from the button, and a pause button for all animation. |

To change the scroll scenes:

- Text of the four steps: `research.thesis.did` in `site.ts`. Text of the big moving lines: `about.interests`.
- How long the hero stays pinned: `height: 230svh` under "Hero scroll scene" in `global.css` (100 = no pinning).
- How much scrolling each step takes: `min-height` of `.step` under "Thesis story" in `global.css`.

Accessibility and speed:

- Visitors whose system asks for reduced motion get a still version automatically, with a
  normal page layout (nothing pinned, the steps as a plain list). The pause button in the
  top bar does the same for everyone.
- Without JavaScript, all text is still visible.
- Keyboard: every control can be reached with Tab. The compare slider works with the arrow keys.
- No cookies, no tracking, no external requests. Fonts are served from your own site
  (this also avoids the Google Fonts GDPR problem in Germany).

Files, if you want to adjust the design:

- `src/styles/global.css`: all colors, type sizes and layout. Colors are the tokens at the top.
- `src/scripts/`: the motion. `core.js` (shared helpers and `scrub`, the function that ties an effect to the scroll position), `field.js` (hero), `compare.js` (thesis figure and steps), `lorenz.js`, `collab.js` (the "Work with me" form), `page.js` (everything else).
- `src/components/`: one file per section.

---

## 3. Run it on your computer

You need [Node.js](https://nodejs.org) version 22 or newer (choose the "LTS" download).

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints (usually http://localhost:4321). Stop with Ctrl+C.

To produce the final files:

```bash
npm run build
```

The finished site is in the `dist/` folder.

---

## 4. Put it online (free)

### Option A: GitHub Pages (recommended, already set up)

1. Create a free account at https://github.com.
2. Click **New repository**. Name it, for example, `website`. Keep it **Public**. Click **Create repository**.
3. Upload this project. The easiest way without the command line is
   [GitHub Desktop](https://desktop.github.com): *File > Add local repository*, choose this
   folder, then *Publish repository*. With the command line instead:

   ```bash
   git init -b main
   ```

   ```bash
   git add . && git commit -m "First version of my site"
   ```

   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/website.git
   ```

   ```bash
   git push -u origin main
   ```

4. On GitHub open the repository, then **Settings > Pages**. Under **Build and deployment**,
   set **Source** to **GitHub Actions**.
5. Open the **Actions** tab. A run called "Deploy to GitHub Pages" starts by itself and takes
   about one minute. When it is green, your site is live at
   `https://YOUR-USERNAME.github.io/website/`.

From now on, every change you push is published automatically.

Tip: if you name the repository `YOUR-USERNAME.github.io`, the address becomes
`https://YOUR-USERNAME.github.io/` with nothing after it.

### Option B: Netlify

1. Create a free account at https://www.netlify.com and choose **Add new site > Import an existing project**.
2. Pick your GitHub repository.
3. Build command: `npm run build`. Publish directory: `dist`. Click **Deploy**.

Even simpler, without GitHub: run `npm run build` on your computer and drag the `dist`
folder onto https://app.netlify.com/drop.

### Option C: Vercel

1. Create a free account at https://vercel.com and click **Add New > Project**.
2. Import your GitHub repository. Vercel detects Astro by itself. Click **Deploy**.

### Your domain: payamsoltanzadeh.com (with GitHub Pages)

The address is already set in `src/content/site.ts` (`meta.siteUrl`). Do the steps in this
order, so nobody else can claim the domain on GitHub in between.

1. Put the site on GitHub Pages first (Option A above) and wait until the first deploy is green.
2. On GitHub open the repository, then **Settings > Pages**. Under **Custom domain** type
   `payamsoltanzadeh.com` and click **Save**.
3. Where you bought the domain, open the DNS settings and add these records. Delete any
   "parking" or default records for `@` and `www` that the seller put there.

   | Type | Name / Host | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `payamsoltanzadeh.github.io` |

   Optional, for IPv6: four AAAA records for `@` with the values `2606:50c0:8000::153`,
   `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`.
4. Wait. DNS changes can take up to 24 hours. Then go back to **Settings > Pages** and tick
   **Enforce HTTPS** (this box can also take up to 24 hours to become available).
   `www.payamsoltanzadeh.com` then forwards to `payamsoltanzadeh.com` by itself.
5. Recommended: on GitHub open your profile **Settings > Pages > Add a domain** and follow
   the steps (one TXT record). This "verifies" the domain, so no other GitHub user can ever
   use it.

Also check in your domain account that **WHOIS privacy** (sometimes called "domain privacy")
is switched on, so your name and home address are not shown in the public domain register.

---

## 5. Before you share the link

- [ ] Every `FILL IN` in `site.ts` is either filled or deliberately left empty.
- [ ] Photo, CV and thesis figures are added (or you are fine with the placeholders).
- [ ] The email address in `contact` is the one you want to be public.
- [ ] The cards in `collab.offers` only list work you would really take on. Send yourself one test request.
- [ ] Look at the site on your phone and in dark mode.
- [ ] Germany: a site used for professional purposes may need an *Impressum* (legal notice).
      That normally includes a postal address, so check what applies to you before you
      share the site widely. Offering paid work in "Work with me" makes this more likely.

---

## Credits

Fonts: [Inter](https://rsms.me/inter/) and [Source Serif 4](https://github.com/adobe-fonts/source-serif),
both under the SIL Open Font License 1.1 (license texts are in `public/fonts/`).
