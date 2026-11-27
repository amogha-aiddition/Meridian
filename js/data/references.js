// Harvard referencing checks (UK/Ireland Harvard style) — deterministic regex rules
export const HARVARD_RULES = [
  {
    id: 'author-initials',
    label: 'Author surname with comma & initials (e.g. Lilienfeld, S.O.,)',
    test: (s) => /^[A-Z][a-zA-Z\-’']+,\s*(?:[A-Z]\.\s*)+/.test(s.trim()),
  },
  {
    id: 'year-format',
    label: 'Publication year followed by full stop (e.g. 1992.) — not in parentheses',
    test: (s) => !/\(\d{4}[a-z]?\)/.test(s) && /,\s*\d{4}[a-z]?\./.test(s),
  },
  {
    id: 'title-present',
    label: 'Article/book title and source separated by full stops',
    test: (s) => /\d{4}[a-z]?\.\s+[A-Z][^.]+\.\s+[A-Z]/.test(s),
  },
  {
    id: 'pages-harvard',
    label: 'Harvard page prefix used (pp. or p.) for page numbers, or online source link',
    test: (s) => /\bpp?\.\s*\d+/i.test(s) || /(doi\.org|https?:\/\/|Available at:)/i.test(s),
  },
  {
    id: 'online-access',
    label: 'Online sources include "Available at:" / URL or DOI (print sources exempt)',
    test: (s) => {
      const looksOnline = /(http|www\.|doi|online|accessed)/i.test(s);
      return !looksOnline || /(Available at:\s*https?:\/\/|doi\.org|DOI:\s*10\.|https?:\/\/)/i.test(s);
    },
  },
];
