import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import raneto from 'raneto';
import config from './node_modules/raneto/config/config.js';
import language from './node_modules/raneto/app/translations/en.json';

const assets = join(import.meta.dirname, 'node_modules');
const contentDir = join(process.cwd(), 'pages');
const themeDir = join(assets, '@raneto', 'theme-default');
const secretFile = join(process.cwd(), 'session-secret');

try {
  writeFileSync(secretFile, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 });
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}

if (!existsSync(contentDir)) {
  cpSync(join(assets, 'raneto', 'content', 'pages'), contentDir, {
    recursive: true,
  });
}

const app = raneto({
  ...config,
  site_title: 'Raneto',
  content_dir: contentDir,
  theme_dir: themeDir,
  public_dir: join(themeDir, 'dist', 'public'),
  lang: language,
  secret: readFileSync(secretFile, 'utf8'),
  session_cookie_secure: false,
  session_name: 'raneto.sid',
  csp_nonce: true,
});

const server = express();
const actionSource = readFileSync(join(import.meta.dirname, 'src', 'actions.js'), 'utf8');
server.use((req, res, next) => {
  const send = res.send.bind(res);
  res.send = (body) => {
    if (typeof body === 'string' && body.includes('<html')) {
      const nonce = res.locals.csp_nonce;
      const script = `<script type="module" nonce="${nonce}">${actionSource}</script>`;
      body = body.replace('</body>', `${script}</body>`);
    }
    return send(body);
  };
  next();
});
server.get('/scripts/init.js', (req, res, next) => {
  try {
    const themeScript = readFileSync(join(themeDir, 'dist', 'public', 'scripts', 'init.js'), 'utf8');
    const searchScript = readFileSync(join(import.meta.dirname, 'src', 'search.js'), 'utf8');
    res.type('js').send(themeScript + '\n' + searchScript);
  } catch (error) {
    next(error);
  }
});
server.use('/translations', express.static(join(assets, 'raneto', 'app', 'translations')));
server.use((req, res, next) => {
  // Dopame's private socket has no remote IP for the upstream rate limiter.
  if (!req.socket.remoteAddress) {
    Object.defineProperty(req.socket, 'remoteAddress', { value: '127.0.0.1' });
  }
  next();
});
server.use(app);
server.listen(Number(process.env.PORT || 3000));
