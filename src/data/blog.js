// Blog posts live in blogPosts.json (newest first). The Google Form automation
// adds new posts to that file, and the site rebuilds on each commit.

const byNewest = (a, b) => (b.isoDate || '').localeCompare(a.isoDate || '');

// Loaded on demand, so the JSON is its own cached file rather than part of every page.
export const loadPosts = () => import('./blogPosts.json').then((m) => [...m.default].sort(byNewest));

export const postYear = (post) => {
  const match = `${post.isoDate || ''} ${post.date || ''}`.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '';
};

// Shown for posts without a usable photo: the branded share image served from public/.
export const EVENT_PLACEHOLDER = '/og-image.png';

export const postImage = (image) => (image && !image.includes('/api/placeholder') ? image : EVENT_PLACEHOLDER);

export const showFallbackImage = (e) => {
  e.target.onerror = null;
  e.target.src = EVENT_PLACEHOLDER;
};
