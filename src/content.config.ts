import { z, defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// Parses a datetime as New York time if no timezone offset is present.
// Accepts a Date object (from unquoted YAML), "YYYY-MM-DDTHH:mm", "YYYY-MM-DD",
// or a full ISO string with offset.
const nyDate = () =>
  z.union([z.date(), z.string()]).transform((val) => {
    // Already a Date object (Astro parsed an unquoted YAML date as UTC) — return as-is
    if (val instanceof Date) return val;
    // Already has a timezone offset — parse as-is
    if (/[Z+-]\d*:?\d*$/.test(val.trim()) && val.includes('T')) {
      return new Date(val);
    }
    // Date-only or local datetime — interpret as NY midnight / NY time
    const hasTime = val.includes('T');
    const localStr = hasTime ? val : `${val}T00:00:00`;
    // Get the NY offset at this moment by formatting a reference date
    const ref = new Date(localStr + 'Z');
    const nyOffset =
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        timeZoneName: 'shortOffset',
      })
        .formatToParts(ref)
        .find((p) => p.type === 'timeZoneName')?.value ?? 'GMT-5';
    const offsetMatch = nyOffset.match(/GMT([+-])(\d+)(?::(\d+))?/);
    const offsetStr = offsetMatch
      ? `${offsetMatch[1]}${offsetMatch[2].padStart(2, '0')}:${(offsetMatch[3] ?? '00').padStart(2, '0')}`
      : '-05:00';
    return new Date(`${localStr}${offsetStr}`);
  });

const metadataDefinition = () =>
  z
    .object({
      title: z.string().optional(),
      ignoreTitleTemplate: z.boolean().optional(),

      canonical: z.string().url().optional(),
      canonicalSource: z.string().optional(),

      robots: z
        .object({
          index: z.boolean().optional(),
          follow: z.boolean().optional(),
        })
        .optional(),

      description: z.string().optional(),

      openGraph: z
        .object({
          url: z.string().optional(),
          siteName: z.string().optional(),
          images: z
            .array(
              z.object({
                url: z.string(),
                width: z.number().optional(),
                height: z.number().optional(),
              })
            )
            .optional(),
          locale: z.string().optional(),
          type: z.string().optional(),
        })
        .optional(),

      twitter: z
        .object({
          handle: z.string().optional(),
          site: z.string().optional(),
          cardType: z.string().optional(),
        })
        .optional(),
    })
    .optional();

const postCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/post' }),
  schema: z.object({
    publishDate: z.coerce.date(),
    updateDate: z.coerce.date().optional(),
    draft: z.boolean().optional(),

    title: z.string(),
    excerpt: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageDescription: z.string().optional(),
    imagePosition: z.enum(['top', 'center', 'bottom', 'left', 'right', 'contain']).optional(),

    category: z.string().optional(),
    series: z.string().optional(),
    tags: z.array(z.string()).optional(),
    author: z.string().optional(),
    authorUrl: z.string().optional(),
    authors: z
      .array(
        z.object({
          name: z.string(),
          url: z.string().optional(),
        })
      )
      .optional(),
    acknowledgements: z
      .array(
        z.object({
          name: z.string(),
          url: z.string().url().optional(),
          role: z.string(),
        })
      )
      .optional(),
    metadata: metadataDefinition(),
    listeningTime: z.string().optional(),
    hiddenFromFeed: z.boolean().optional(),
    hideHeroImage: z.boolean().optional(),
    url: z.string().url().optional(),
  }),
});

const newsletterCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/newsletter' }),
  schema: z.object({
    publishDate: z.date(),
    issue: z.number(),
    draft: z.boolean().optional(),
    title: z.string(),
    excerpt: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageDescription: z.string().optional(),
    imagePosition: z.enum(['top', 'center', 'bottom', 'left', 'right', 'contain']).optional(),
    authors: z
      .array(
        z.object({
          name: z.string(),
          url: z.string().optional(),
        })
      )
      .optional(),
    metadata: metadataDefinition(),
  }),
});

// Events may leave out times (attendees get them when they register): a bare
// 'YYYY-MM-DD' dateTime marks the event allDay, so date displays skip the time.
// A bare endDate (or a missing one on an allDay event) is rewritten to the end
// of that day, so the event stays "upcoming" — and its Sign Up button visible —
// through its last day instead of flipping to past at midnight.
const isDateOnly = (val: unknown): val is string => typeof val === 'string' && !val.includes('T');
const withAllDayDefaults = (raw: unknown) => {
  if (!raw || typeof raw !== 'object') return raw;
  const data = raw as Record<string, unknown>;
  const allDay = isDateOnly(data.dateTime);
  let endDate = data.endDate;
  if (isDateOnly(endDate)) endDate = `${endDate}T23:59:59`;
  else if (allDay && endDate === undefined) endDate = `${data.dateTime}T23:59:59`;
  return { ...data, allDay, endDate };
};

const eventCollection = defineCollection({
  // Load data from Markdown files on disk
  loader: glob({ pattern: '**/*.md', base: 'src/content/meetups' }),
  schema: z.preprocess(
    withAllDayDefaults,
    z
      .object({
        title: z.string(),
        // Set by withAllDayDefaults, not written in frontmatter.
        allDay: z.boolean(),
        dateTime: nyDate(),
        endDate: nyDate().optional(),
        location: z.array(z.string()),
        // Optional link for the location lines (e.g. a venue/directions page);
        // EventAddress.astro renders the address as a link when set.
        locationUrl: z.string().url().optional(),
        url: z.string().optional(),
        'url-button-label': z.string().optional(),
        data_luma_event_id: z.string().optional(),
        image: z.object({
          src: z.string(),
          alt: z.string(),
          // Optional dark-mode variant (e.g. a logo with white text); EventImage.astro swaps by theme.
          darkSrc: z.string().optional(),
        }),
        imgpos: z.string().optional().default('object-top object-cover'),
        // Optional poster/flyer shown only on the individual event page
        // (EventLayout.astro), full width above the description. Listing cards
        // (/events, homepage hero, archive) keep using `image`.
        posterImage: z
          .object({
            src: z.string(),
            alt: z.string(),
          })
          .optional(),
        cost: z.number().optional(),
        tags: z.array(z.string()),
        partnerEvent: z.boolean().optional().default(false),
        partnerOrganization: z.string().optional(),
        slug: z.string().optional(),
        // Set true for an event that already has its own dedicated homepage
        // promo section (e.g. Return to Work Panel) so it doesn't also appear
        // as the featured "next event" in UpcomingEvents.astro's homepage
        // hero. It still shows normally everywhere else — the /events page
        // (EventsTable.astro), the individual event page, and the past-events
        // archive are all unaffected.
        hideFromHomepageHero: z.boolean().optional().default(false),
        // Overrides the link target used by listing cards ("MORE INFO"/"Learn
        // More" buttons in EventsTable.astro, UpcomingEvents.astro, and
        // archive/index.astro) that would otherwise point to this event's own
        // auto-generated /events/{slug} page. Use this when a richer bespoke
        // page already exists for the event (e.g. a custom .astro page like
        // src/pages/events/fall-fundraiser-2026.astro) and this collection
        // entry exists mainly so the event still appears in the past-events
        // archive once it's over.
        detailsUrl: z.string().optional(),
        // Multi-part series (e.g. a 4-part workshop): series is the shared
        // title shown on every part; seriesPart/seriesTotal render as
        // "Part <seriesPart> of <seriesTotal>" on the event page. All three
        // fields are set explicitly per event (no auto-counting across the
        // collection) so a series' size/order never depends on which other
        // event files happen to exist — see the add-event command.
        series: z.string().optional(),
        seriesPart: z.number().int().positive().optional(),
        seriesTotal: z.number().int().positive().optional(),
      })
      .refine(
        (data) => {
          const hasAnySeriesField =
            data.series !== undefined || data.seriesPart !== undefined || data.seriesTotal !== undefined;
          if (!hasAnySeriesField) return true;
          return (
            data.series !== undefined &&
            data.seriesPart !== undefined &&
            data.seriesTotal !== undefined &&
            data.seriesPart <= data.seriesTotal
          );
        },
        { message: 'series, seriesPart, and seriesTotal must all be set together, with seriesPart <= seriesTotal' }
      )
  ),
});

const committeeCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/committees' }),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    icon: z.string().optional(),
    chairs: z.array(z.string()),
    members: z.array(z.string()).optional(),
    hidden: z.boolean().optional(),
  }),
});

const resourcesCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/resources' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    url: z.string().url(),
    category: z.enum(['bioinformatics', 'machine-learning', 'math', 'biology', 'coding', 'professional-development']),
    tags: z.array(z.string()).optional(),
    featured: z.boolean().default(false),
  }),
});

const seriesCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/series' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageFit: z.enum(['cover', 'contain']).optional().default('cover'),
    defaultOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

const communitiesCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/partnerCommunities' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    website: z.string().url(),
    focus: z.array(z.string()),
    category: z.enum(['bioinformatics', 'biotech', 'data-science']),
    location: z.string().optional(),
    female: z.boolean().default(false),
    boston: z.boolean().default(false),
  }),
});

export const collections = {
  post: postCollection,
  event: eventCollection,
  newsletter: newsletterCollection,
  committee: committeeCollection,
  resources: resourcesCollection,
  series: seriesCollection,
  communities: communitiesCollection,
};
