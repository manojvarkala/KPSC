export const AMAZON_LINKS = [
  { label: 'Amazon.in', href: 'https://www.amazon.in/?tag=httpcodingonl-21' },
  { label: 'Amazon.ae', href: 'https://www.amazon.ae/?tag=gifthouse-21' },
  { label: 'Amazon.com', href: 'https://www.amazon.com/?tag=mykada-20' },
];
/** Rewrite stored book links (DB rows may carry the old tag) to Manoj's tag. */
export const normalizeAmazonLink = (url: string): string => {
  if (!url) return url;
  let out = url.replace(/([?&]tag=)[^&]*/i, '$1httpcodingonl-21');
  if (/amazon\.in/i.test(out) && !/[?&]tag=/i.test(out)) out += (out.includes('?') ? '&' : '?') + 'tag=httpcodingonl-21';
  return out;
};
