const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const standalone = html.replace(/url\("(assets\/[a-z0-9-]+\.webp)"\)/g, (_, file) => {
  const bytes = fs.readFileSync(path.join(root, file));
  return 'url("data:image/webp;base64,' + bytes.toString('base64') + '")';
});
fs.writeFileSync(path.join(root, 'RiverDuel-v27.html'), standalone);
