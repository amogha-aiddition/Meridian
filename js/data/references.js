// Harvard referencing checks — deterministic regex rules
export const HARVARD_RULES = [
  {
    id: 'year-format',
    label: 'Year in parentheses, e.g. (2021)',
    test: (s) => /\(\d{4}[a-z]?\)/.test(s),
  },
  {
    id: 'author-name',
    label: 'Author surname present before year',
    test: (s) => /[A-Z][a-zA-Z\-’\']+(?:,\s*[A-Z]\.)*\s*\(\d{4}/.test(s) || /[A-Z][a-zA-Z\-’\']+\s+et\s+al\./.test(s),
  },
  {
    id: 'italic-marker',
    label: 'Italicised journal/book title (marked by *...* or "")',
    test: (s) => /\*[^*]+\*/.test(s) || /[A-Z][^.]{3,}\.\s*[A-Z]/.test(s),
  },
  {
    id: 'pages',
    label: 'Page range or volume present (e.g. 12–34 or vol. / pp.)',
    test: (s) => /(pp?\.\s*\d+|\d+[–-]\d+|vol\.?\s*\d+)/i.test(s),
  },
  {
    id: 'doi-or-url',
    label: 'DOI or URL present for online sources',
    test: (s) => /(doi\.org|https?:\/\/|DOI:\s*10\.)/i.test(s),
  },
  {
    id: 'punctuation',
    label: 'Punctuation between elements (commas / full stops)',
    test: (s) => /,|\./.test(s),
  },
];
