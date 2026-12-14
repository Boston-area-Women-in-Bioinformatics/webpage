Generate a new newsletter issue **outline** as an MDX file in `src/content/newsletter/` — frontmatter, a `<TableOfContents>` skeleton, and the required boilerplate closing sections. This only scaffolds the file; use the `edit-newsletter` skill afterward to write the section content and prepare the issue for publication.

Newsletter issues are `.mdx` (not `.md`) because the Executive Board boilerplate section embeds a live Astro component (`~/components/newsletter/ExecutiveBoard.astro`) — the newsletter collection's loader in `src/content.config.ts` accepts both `**/*.{md,mdx}`, but only `.mdx` can import/render components. Older issues (001–007) remain plain `.md` and are unaffected.

## Step 1 — Check Existing Issue Numbers

Before asking for any information, read the files in `src/content/newsletter/` and list all existing `issue:` values. The new issue number must not duplicate any existing one — warn the user if there is a conflict.

## Step 2 — Gather Information

Ask the user for the following. Use `$ARGUMENTS` as context if the user already provided some details.

**Required:**

- `issue` — issue number as an integer (must be unique)
- `title` — name of the newsletter issue (typically `'Issue NNN: Month YYYY'`)
- `publishDate` — publication date in `YYYY-MM-DD` format (no time or timezone)

**Optional (omit from file if not provided):**

- `excerpt` — one-sentence description shown on the newsletter listing page
- `image` — path to the hero image (e.g. `/photos/my-image.jpg`)
- `imageAlt` — alt text describing the image's _purpose_, not its appearance. Do not include "image" or "photo".
- `imageDescription` — caption or citation shown below the hero image
- `imagePosition` — `top`, `center` (default), `bottom`, `left`, `right`, or `contain`
- `authors` — list of authors, each with `name` and optional `url` (LinkedIn profile)
- `metadata.title` — page title shown in Google search results (overrides newsletter title)
- `metadata.description` — meta description (keep under two sentences; often matches `excerpt`)

Also ask what content sections this issue will cover (e.g. "Events on the Horizon", "Member Spotlight", "President's Letter"). The user can add, rename, or remove sections later — this just seeds the outline.

## Step 3 — Determine File Path

File path: `src/content/newsletter/issue-{NNN}.mdx`  
Zero-pad the issue number to 3 digits (e.g. issue 8 → `issue-008.mdx`).

## Step 4 — Create the File

Write the frontmatter using only the fields that were provided (omit unsupplied optional fields; no placeholder comments). Then write the body skeleton, in this order:

1. **Component imports**, directly after the frontmatter (add more later during editing, e.g. `BlogCard`, `HighlightBox`, as sections need them):

```mdx
import TableOfContents from '~/components/newsletter/TableOfContents.astro';
import CTABox from '~/components/newsletter/CTABox.astro';
import WebOnly from '~/components/newsletter/WebOnly.astro';
```

2. **Table of contents** as a `<TableOfContents>` component (not a markdown list): one `{ href, label }` entry per planned content section, followed by the four boilerplate entries exactly as below. The spam entry carries `webOnly: true` so it's dropped from the email version along with its section.

```mdx
<TableOfContents
  items={[
    { href: '#section-anchor', label: 'Section Name' },
    { href: '#get-involved', label: 'Get Involved' },
    { href: '#avoid-spam', label: "Don't Lose Us in Spam", webOnly: true },
    { href: '#exec-board', label: 'Executive Board' },
    { href: '#social-media', label: 'Social Media' },
  ]}
/>
```

3. **One `<div id="anchor" class="scroll-mt-[80px]"></div>` + empty `## Section Name` heading per planned content section**, left for the author to fill in during editing. The anchor div comes _before_ the heading, not after — anchor scrolling puts the div at the top of the viewport, so a div placed after the heading scrolls the heading itself out of view. The `scroll-mt-[80px]` offsets for the site's sticky header, which otherwise covers the anchor target — headings elsewhere get this via `prose-headings:scroll-mt-[80px]` on the prose wrapper, but that only targets real heading elements, not a plain `<div>`. To leave a note in an empty section, use an MDX comment `{/* ... */}` — HTML `<!-- -->` comments are a parse error in `.mdx`.

4. **The four required boilerplate sections** below, copied verbatim (these must appear at the end of every newsletter, in this order). Get Involved is a `<CTABox>` (its body is passed as an `html` prop string rather than JSX children — see Local Norm 26 in `AGENTS.md`); "Don't Lose Us in Spam" is wrapped in `<WebOnly>` since anyone reading the email already got past spam.

```mdx
<div id="get-involved" class="scroll-mt-[80px]"></div>

<CTABox
  heading="Get Involved"
  html={`Boston Women in Bioinformatics runs entirely on volunteer energy, and we're always looking for passionate people to join us. From organizing events and producing the podcast to managing finances and advocating for equity in the field, there's a place for every skill set.<br /><br /><b>Looking to volunteer?</b> Join our <a href="https://docs.google.com/forms/d/e/1FAIpQLSfcgDtmTKBtN1YkLRYGMdJ5Rq_IekJ9DyXlGyh5N1ZyVUoddQ/viewform" class="text-primary hover:underline dark:text-blue-300">Slack</a> group and send a message to co-chairs of the committees you want to be a part of.`}
  buttonHref="https://boston-wib.org/about/committees?utm_source=newsletter&utm_medium=email&utm_campaign=resource-page"
  buttonLabel="Explore our committees"
/>

---

<WebOnly>

<div id="avoid-spam" class="scroll-mt-[80px]"></div>

## Don't Lose Us in Spam

To ensure you never miss an update, add **newsletter@boston-wib.org** and **communications@boston-wib.org** to your email contacts.

For guaranteed delivery, click below to see specific steps for your provider:

<details class="image-description">
<summary>Instructions</summary>

### Gmail (Desktop)

1. Click **Settings (Gear icon)** > **See all settings**.
2. Go to **Filters and Blocked Addresses** > **Create a new filter**.
3. In the **From** field, paste: `newsletter@boston-wib.org OR communications@boston-wib.org`
4. Click **Create filter**, check **Never send it to Spam**, and click **Create filter** again.

### Outlook (Web)

1. Click **Settings (Gear icon)** > **Mail** > **Junk email**.
2. Under **Safe senders and domains**, click **Add**.
3. Type `boston-wib.org` and press **Enter**.
4. Click **Save**.

### Apple Mail (iPhone/Mac)

1. Open the **Contacts** app and click **+** to create a new contact.
2. Name it **Boston WIB**.
3. Add both email addresses to the contact card and save.

</details>

_Tip: If an email is already in your Spam folder, open it and select **Not Spam** or drag it to your Primary inbox to train your provider._

---

</WebOnly>

<div id="exec-board" class="scroll-mt-[80px]"></div>

## 🏛️ Executive Board

import ExecutiveBoard from '~/components/newsletter/ExecutiveBoard.astro';

<ExecutiveBoard />

---

<div id="social-media" class="scroll-mt-[80px]"></div>

## Social Media

- **Slack:** [boston-women-bioinfo](https://docs.google.com/forms/d/e/1FAIpQLSfcgDtmTKBtN1YkLRYGMdJ5Rq_IekJ9DyXlGyh5N1ZyVUoddQ/viewform)
- **Email:** [communications@boston-wib.org](mailto:communications@boston-wib.org)
- **LinkedIn:** [Boston-area Women in Bioinformatics](https://www.linkedin.com/company/boston-women-in-bioinformatics)
- **Instagram:** [@boston_wib](https://www.instagram.com/boston_wib)
- **Lu.ma:** [Boston Women in Bioinformatics](https://luma.com/bwib)
- **Blue Sky** [Boston Women in Bioinformatics](https://bsky.app/profile/boston-wib.bsky.social)
- **Location:** Boston Area, Massachusetts
```

> **Note:** The Get Involved, spam, and Social Media copy is taken from the most recent issue — if the user mentions a Slack invite link update or other adjustment, apply it before writing the file. The Executive Board section renders live from `src/config/components/team.js`'s `exec` export via the bare `<ExecutiveBoard />` component while the issue is still a draft, so it always reflects the current board during editing — do not replace it with a static image. Right before publication, the `edit-newsletter` skill freezes this into a per-issue JSON snapshot (`<ExecutiveBoard members={...} />`) so the published issue is a historical record of who was on the board at send time — don't do that snapshotting step here; it happens at finalization, not at outline creation.

## Step 5 — Run Prettier

```bash
npx prettier --write src/content/newsletter/issue-{NNN}.mdx
```

## Step 6 — Hand Off

Tell the user the outline is ready at `src/content/newsletter/issue-{NNN}.mdx`, and that the `edit-newsletter` skill should be used next to write the section content and finalize the issue for publication.
