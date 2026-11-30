import { readFile, writeFile } from 'node:fs/promises';
import { correctionPath, correctionTitle, correctionDescription, correctionGuide } from '../correction-content.mjs';

const base = 'https://www.divasespacodabeleza.com.br';
const canonical = base + correctionPath;
const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let html = await readFile('dist/index.html', 'utf8');
function replaceOnce(pattern, replacement) {
  if ([...html.matchAll(new RegExp(pattern.source, 'g'))].length !== 1) {
    throw new Error('Expected one match for ' + pattern.source);
  }
  html = html.replace(pattern, replacement);
}
replaceOnce(/<title>[^<]*<\/title>/, '<title>' + escapeHTML(correctionTitle) + '</title>');
for (const [tag, value] of Object.entries({
  'name="description"': correctionDescription,
  'property="og:description"': correctionDescription,
  'name="twitter:description"': correctionDescription,
  'property="og:title"': correctionTitle,
  'name="twitter:title"': correctionTitle,
  'property="og:url"': canonical,
  'property="og:type"': 'website',
})) {
  replaceOnce(new RegExp('<meta ' + tag + ' content="[^"]*"\\s*/?>'), '<meta ' + tag + ' content="' + escapeHTML(value) + '">');
}
replaceOnce(/<link rel="canonical" href="[^"]*"\s*\/?>/, '<link rel="canonical" href="' + canonical + '">');
for (const language of ['pt-BR', 'x-default']) {
  replaceOnce(new RegExp('<link rel="alternate" href="[^"]*" hreflang="' + language + '"\\s*/?>'), '<link rel="alternate" href="' + canonical + '" hreflang="' + language + '">');
}
replaceOnce(/<div id="root"><\/div>/, '<div id="root"><main style="max-width:64rem;margin:0 auto;padding:2rem 1rem">' +
  '<h1>Correção de micropigmentação antiga em Curitiba</h1>' +
  '<section><h2>' + escapeHTML(correctionGuide.title) + '</h2><p>' + escapeHTML(correctionGuide.intro) +
  '</p><ol>' + correctionGuide.items.map((item) => '<li>' + escapeHTML(item) + '</li>').join('') +
  '</ol><p><a href="/agenda">Solicitar avaliação</a></p></section></main></div>');
await writeFile('dist/correcao-entrada.html', html);
console.log('Generated correction page with initial HTML, canonical and route-specific metadata.');
