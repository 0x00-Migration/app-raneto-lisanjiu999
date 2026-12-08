import { actions } from 'acde:actions';

const fail = (code, message) => ({ error: { code, message } });
const success = (output) => ({ ok: true, output });

actions.handle('read_article', async ({ path }, { signal }) => {
  if (typeof path !== 'string' || !/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(path)) {
    return fail('bad_args', 'Provide an article path such as usage/configuration.');
  }
  const response = await fetch('/' + path, { signal });
  if (!response.ok) return fail('article_unavailable', 'Could not open the article.');

  const document = new DOMParser().parseFromString(await response.text(), 'text/html');
  const content = document.querySelector('section.content');
  if (!content) return fail('article_unavailable', 'Could not read the article.');
  content.querySelector('.btn-group')?.remove();
  content.querySelector('footer.page-meta')?.remove();
  return success({ path, title: content.querySelector('h1')?.textContent.trim() || path, text: content.textContent.trim() });
});

actions.handle('search_articles', async ({ query }, { signal }) => {
  if (typeof query !== 'string' || !query.trim()) {
    return fail('bad_args', 'Provide a search query.');
  }
  const response = await fetch('/?search=' + encodeURIComponent(query.trim()), { signal });
  if (!response.ok) return fail('search_failed', 'Could not search the knowledge base.');

  const document = new DOMParser().parseFromString(await response.text(), 'text/html');
  const results = Array.from(document.querySelectorAll('section.search a.page'), (link) => ({
    path: link.getAttribute('href').slice(1),
    title: link.querySelector('.page-title').textContent.trim(),
    excerpt: link.querySelector('.page-excerpt').textContent.trim(),
  }));
  return success({ results });
});

actions.handle('create_category', async ({ name }, { signal }) => {
  const category = typeof name === 'string' ? name.trim().toLowerCase().replace(/\s+/g, '-') : '';
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(category)) {
    return fail('bad_args', 'Use 1 to 80 letters, numbers, spaces or hyphens.');
  }
  const response = await fetch('/rn-add-category', {
    method: 'POST',
    body: new URLSearchParams({ category }),
    signal,
    redirect: 'manual',
  });
  if (response.status === 302 || response.type === 'opaqueredirect') {
    return fail('login_required', 'Log in to Raneto before creating a category.');
  }
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    return fail('create_failed', 'Could not create the category. Check that you are logged in.');
  }
  const result = await response.json();
  return result.status === 0 ? success({ category }) : fail('create_failed', result.message);
});
