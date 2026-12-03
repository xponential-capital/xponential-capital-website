// What each page editor shows. Each section maps to a top-level key in content/site.json.

export type Field =
  | { kind: "text" | "textarea" | "url"; key: string; label: string; help?: string }
  | { kind: "image"; key: string; label: string; help?: string; shape?: "portrait" | "landscape" | "book" }
  | { kind: "paragraphs"; key: string; label: string; help?: string }
  | { kind: "pairs"; key: string; label: string; help?: string; a: [string, string]; b: [string, string]; bKind?: "text" | "textarea" | "url" };

export type Section = {
  section: string;
  title: string;
  help?: string;
  /** Value is a plain string (e.g. the disclaimer), edited with one field. */
  scalar?: "text" | "textarea";
  fields?: Field[];
  /** Value is a list of cards (areas). */
  cards?: { titleKey: string; imageKey?: string; numbered?: boolean; listKey?: string; fields: Field[] };
};

export const pageSchemas: Record<string, { title: string; path: string; sections: Section[] }> = {
  home: {
    title: "Home",
    path: "/",
    sections: [
      {
        section: "site",
        title: "Headline",
        fields: [
          { kind: "text", key: "tagline", label: "Main headline" },
          { kind: "text", key: "subtagline", label: "Line under the headline" },
          { kind: "textarea", key: "description", label: "Description for Google and link previews" },
        ],
      },
      {
        section: "founderNote",
        title: "Founder's Note",
        fields: [
          { kind: "textarea", key: "text", label: "Note" },
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "role", label: "Role" },
        ],
      },
      {
        section: "quote",
        title: "Quote",
        fields: [
          { kind: "textarea", key: "text", label: "Quote" },
          { kind: "text", key: "author", label: "Said by" },
        ],
      },
      { section: "disclaimer", title: "Disclaimer (Shown in the Footer)", scalar: "textarea" },
    ],
  },
  mission: {
    title: "Mission",
    path: "/mission",
    sections: [
      {
        section: "mission",
        title: "Mission",
        fields: [
          { kind: "textarea", key: "lead", label: "Opening statement" },
          { kind: "paragraphs", key: "paragraphs", label: "Paragraphs" },
          { kind: "pairs", key: "principles", label: "How We Invest", a: ["title", "Heading"], b: ["body", "Text"], bKind: "textarea" },
        ],
      },
      {
        section: "story",
        title: "Our Story (the Scrolling Chart)",
        help: "Each milestone lights up on the gold line in order, from the base of the curve to the top. The label is the tag on the line; the title and text appear beside it.",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Opening line" },
        ],
      },
      {
        section: "story",
        title: "Story Milestones",
        cards: {
          titleKey: "title",
          numbered: true,
          listKey: "milestones",
          fields: [
            { kind: "text", key: "label", label: "Tag on the line (a year or a short name)" },
            { kind: "text", key: "date", label: "When (e.g. 2022 or 2023-11). Leave blank for Today; on the last milestone, blank means Tomorrow" },
            { kind: "text", key: "title", label: "Title" },
            { kind: "textarea", key: "body", label: "Text" },
          ],
        },
      },
    ],
  },
  areas: {
    title: "Areas of Interest",
    path: "/insights",
    sections: [
      {
        section: "areas",
        title: "Areas",
        help: "The image is used in the home page strip and as the banner on the area's page. Landscape photos at least 1600 px wide work best.",
        cards: {
          titleKey: "name",
          imageKey: "image",
          fields: [
            { kind: "image", key: "image", label: "Image", shape: "landscape" },
            { kind: "text", key: "name", label: "Name" },
            { kind: "text", key: "summary", label: "One-line summary" },
            { kind: "paragraphs", key: "thesis", label: "Why We're Interested" },
            { kind: "pairs", key: "companies", label: "Companies on Our Radar", a: ["name", "Company"], b: ["url", "Website"], bKind: "url" },
          ],
        },
      },
    ],
  },
  team: {
    title: "Team",
    path: "/team",
    sections: [
      {
        section: "founder",
        title: "Founder",
        fields: [
          { kind: "image", key: "photo", label: "Portrait", shape: "portrait" },
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "role", label: "Role" },
          { kind: "paragraphs", key: "bio", label: "Bio" },
        ],
      },
    ],
  },
  book: {
    title: "Book",
    path: "/mission",
    sections: [
      {
        section: "book",
        title: "Castles in the Air",
        fields: [
          { kind: "image", key: "cover", label: "Cover", shape: "book" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "author", label: "Author" },
          { kind: "url", key: "amazonUrl", label: "Amazon link" },
          { kind: "paragraphs", key: "excerpt", label: "Excerpt" },
        ],
      },
    ],
  },
  contact: {
    title: "Contact",
    path: "/contact",
    sections: [
      {
        section: "contact",
        title: "Contact Page",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "textarea", key: "intro", label: "Opening line" },
          { kind: "textarea", key: "body", label: "Paragraph" },
        ],
      },
      {
        section: "site",
        title: "Location",
        fields: [{ kind: "text", key: "location", label: "Location shown on the page and in the footer" }],
      },
    ],
  },
};
