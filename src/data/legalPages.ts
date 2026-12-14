export const legalPages = {
  legalNotice: {
    accentHeadings: false,
  },
  terms: {
    accentHeadings: false,
  },
  privacy: {
    accentHeadings: true,
  },
  cookies: {
    accentHeadings: true,
  },
} as const;

export type LegalPageType = keyof typeof legalPages;
