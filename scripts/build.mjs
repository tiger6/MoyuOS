import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

// Use the same entry point and script order as the online version.
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/g, (_, href) => {
    const css = read(href).replace(/url\(['"]?([^'")]+\.png)['"]?\)/g, (_, src) => {
      const image = readFileSync(resolve(root, dirname(href), src));
      return 'url("data:image/png;base64,' + image.toString('base64') + '")';
    });
    return '<style>\n' + css + '</style>';
  })
  .replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
    const code = read(src);
    if (/<\/script/i.test(code)) throw new Error('Unsafe inline script tag in ' + src);
    return '<script>\n' + code + '\n</script>';
  });

if (/<script[^>]+src=|<link[^>]+stylesheet|url\(['"]?\.\.\//i.test(html)) {
  throw new Error('The standalone page still depends on external files');
}
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'MoyuOS.html'), html);
console.log('Built dist/MoyuOS.html');
