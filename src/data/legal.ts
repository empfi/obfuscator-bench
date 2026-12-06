export const LEGAL_UPDATED = "2026-12-06";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface LegalDoc {
  slug: "privacy" | "terms" | "disclosure";
  title: string;
  description: string;
  intro: string;
  sections: LegalSection[];
}

const CONTACT = "You can reach us at [contact@obfuscator.tech](mailto:contact@obfuscator.tech).";

export const LEGAL_DOCS: readonly LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    description: "What Obfuscator Bench collects, which services process it, and how to contact us about your data.",
    intro: "Obfuscator Bench is a public website with benchmark results. There are no accounts, no forms and no tracking scripts. This page explains the little data that is processed when you visit.",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "We do not ask for your name, email or any other personal details, and the site has no sign-up or comment features.",
          "We do not run analytics, advertising or tracking scripts, and the site does not set its own cookies or store anything in your browser.",
        ],
      },
      {
        heading: "Hosting and CDN: Cloudflare",
        paragraphs: [
          "The website runs on Cloudflare Workers, and the benchmark data and logos are served from Cloudflare R2 at cdn.obfuscator.tech. To deliver pages and keep the service secure, Cloudflare processes technical request data such as your IP address, browser and device type, the requested URL and the time of the request.",
          "Cloudflare may set strictly necessary security cookies, for example to tell real visitors from bots. We do not control this data and cannot see it in a way that identifies you. See the [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/).",
          "We process this data because it is needed to run the site securely and reliably (legitimate interest, Art. 6(1)(f) GDPR).",
        ],
      },
      {
        heading: "Google Search Console",
        paragraphs: [
          "We use Google Search Console to see how the site appears in Google Search, for example which queries lead to our pages and whether pages are indexed. It does not run on your device. We only receive aggregated search performance data from Google, not information about individual visitors.",
          "Verifying that we own the site uses a DNS record or a meta tag, neither of which collects data about visitors. Google's own processing is described in the [Google Privacy Policy](https://policies.google.com/privacy).",
        ],
      },
      {
        heading: "Third-party content and links",
        paragraphs: [
          "Some pages show a partner placement whose image is loaded from the partner's server (media.luaprotect.dev). When it loads, your browser connects to that server, which can see your IP address, like any other website you visit.",
          "Links to other sites, such as obfuscator vendors, partners and our creators, take you away from Obfuscator Bench. Their own privacy policies apply once you leave.",
          "When someone shares a link to this site in a chat app, that app fetches our page to build a preview. That request comes from the app, not from you.",
        ],
      },
      {
        heading: "Retention",
        paragraphs: ["We do not store personal data ourselves. Data held by Cloudflare or Google is kept according to their policies."],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "Depending on where you live, you may have the right to ask what data is processed about you, to have it corrected or deleted, to object to processing and to complain to a data protection authority. Because we hold no personal data, most requests will have to go to Cloudflare or Google. If you have a question, contact us.",
          CONTACT,
        ],
      },
      {
        heading: "Changes",
        paragraphs: ["If we add a service that processes visitor data, such as analytics, we will update this page first. The date at the top shows the latest change."],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Use",
    description: "The rules for using Obfuscator Bench: informational results, no warranty and independence from the tools listed.",
    intro: "By using Obfuscator Bench you agree to these terms. They are short on purpose.",
    sections: [
      {
        heading: "What the site is",
        paragraphs: [
          "Obfuscator Bench publishes benchmark results for code obfuscators. The results are for information only. They describe how a specific version performed in our tests at the time, and they are not a guarantee of how a tool will behave for your scripts.",
        ],
      },
      {
        heading: "No warranty",
        paragraphs: [
          "The site and its data are provided as they are. We try to keep results accurate and current, but we do not promise that they are complete, error free or up to date. Check a tool yourself before you rely on it for something important.",
        ],
      },
      {
        heading: "Liability",
        paragraphs: [
          "To the extent the law allows, we are not liable for any loss that comes from using the site, relying on the results, or using a tool or service we list or link to. Nothing in these terms limits liability that cannot be limited by law.",
        ],
      },
      {
        heading: "Independence and trademarks",
        paragraphs: [
          "Obfuscator Bench is independent. It is not owned, operated or endorsed by Roblox Corporation or by any obfuscator listed. We do have referral arrangements with some vendors, which are described in the [Advertising and affiliate disclosure](/disclosure). All names, logos and trademarks belong to their owners and are used only to identify the tools being compared.",
        ],
      },
      {
        heading: "Links and partners",
        paragraphs: [
          "We link to third-party sites and some links are referral links or advertising. We do not control those sites and are not responsible for them. How we handle this is described in the [Advertising and affiliate disclosure](/disclosure).",
        ],
      },
      {
        heading: "Acceptable use",
        list: [
          "Do not try to disrupt, overload or break into the site.",
          "Automated access is fine when it is reasonable and respects robots.txt.",
          "Quoting results is welcome. Please link to the page you took them from.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: ["We may update these terms. Continued use after a change means you accept it. " + CONTACT],
      },
    ],
  },
  {
    slug: "disclosure",
    title: "Advertising and Affiliate Disclosure",
    description: "How Obfuscator Bench earns money, which links are referral links or ads, and why that does not change the scores.",
    intro: "Some links and placements on this site earn us money. Here is what they are and how they are marked.",
    sections: [
      {
        heading: "Referral links",
        paragraphs: [
          "Some links to paid tools are referral links. If you sign up or buy through one, we may earn a commission at no extra cost to you. These links carry a rel=\"sponsored\" attribute and, where a button links to one, a \"Referral\" label.",
        ],
      },
      {
        heading: "Advertising",
        paragraphs: [
          "A placement for a hosting and protection service appears on the Roblox page. It is labelled \"Ad\" and links out with rel=\"sponsored\".",
        ],
      },
      {
        heading: "Independence of the results",
        paragraphs: [
          "Referral links and ads never affect a score or a ranking. Every obfuscator in a category is tested on the same scripts and scored the same way. A tool with no referral link and no ad is ranked exactly like one with both.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: ["If you think a result is wrong, or something here is unclear, tell us. " + CONTACT],
      },
    ],
  },
];

export const findLegal = (slug: LegalDoc["slug"]) => LEGAL_DOCS.find((d) => d.slug === slug)!;
