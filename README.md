# Xponential Capital website

Next.js site for Xponential Capital, hosted on Vercel, with a built-in admin at **/admin**
for analytics and editing every page.

## Running it on your computer

Needs [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
npm run fetch-images   # once: downloads the area photos, founder portrait and book cover
                       # then commit public/images so the live site has them too
npm run dev            # http://localhost:3000  ·  admin: http://localhost:3000/admin (password: admin)
```

Locally, the admin saves straight to the project files and keeps analytics in `.data/`.
Commit and push to publish what you changed.

## The admin (/admin)

- **Analytics:** visitors, page views, a world map, top pages, devices, where visitors came
  from and interest in each area. It shows sample data until real visits arrive.
- **Pages:** edit the words and images on Home, Mission, Philosophy, Areas, Team, Book and
  Contact, with a live preview beside the editor.
- **Insights:** write, edit, publish or unpublish, and delete posts.
- **Images:** upload images and reuse them on any page.

On the live site, each save is committed to GitHub and Vercel redeploys automatically,
so changes appear in about a minute.

### One-time setup on Vercel

In Vercel, open **Project > Settings > Environment Variables** and add:

| Variable | What to put |
| --- | --- |
| `ADMIN_PASSWORD` | A long password for the admin. Required, or the admin stays locked. |
| `ADMIN_SECRET` | Any long random text (signs the login cookie). |
| `GITHUB_TOKEN` | A GitHub fine-grained token with **Contents: Read and write** on this repo only. Create it at github.com > Settings > Developer settings > Fine-grained tokens. |
| `GITHUB_REPO` | `your-username/xponential-capital` |
| `GITHUB_BRANCH` | `main` (optional) |

For analytics, add a free Redis store: **Project > Storage > Marketplace > Upstash for Redis >
Create**, and connect it to the project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`
for you. Visitor country comes from Vercel automatically.

Redeploy after adding variables (**Deployments > ⋯ > Redeploy**).

Analytics are cookieless: visitors are counted with an anonymous ID that changes daily
and can't be traced back to a person, so no cookie banner is needed for them.

## Contact form

Messages are emailed through [Resend](https://resend.com) (free tier). Add:

- `RESEND_API_KEY`: from the Resend dashboard
- `CONTACT_TO_EMAIL`: where messages should arrive (your Resend account email until you
  verify a domain in Resend)
- `NEXT_PUBLIC_SITE_URL`: the live URL, e.g. `https://xponentialcapital.com`

## Where things live

| What | Where |
| --- | --- |
| Page wording and image choices | `content/site.json` (edited by the admin) |
| Mission page story (the scrolling chart's milestones) | `story` in `content/site.json` (Admin → Pages → Mission) |
| Philosophy (a section of the Mission page) | `content/philosophy.md` |
| Insights posts | `content/insights/*.md` (see `content/README.md`) |
| Images | `public/images/` |
| Image credits | `content/image-credits.md` |

The site has four pages in the top bar: **Mission** (story, mission, philosophy and the book)
and **Areas & Insights** (areas of interest, reports and articles), plus Team and Contact.
Old paths (`/about`, `/books`, `/book`, `/philosophy`, `/areas`, `/energy` and so on) redirect
to the right section.
