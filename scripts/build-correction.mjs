import { readFile, writeFile } from 'node:fs/promises';
import { correctionPath, correctionTitle, correctionDescription, correctionGuide } from '../correction-content.mjs';

import { agendaTitle, agendaIntro } from '../agenda-content.mjs';

const base = 'https://www.divasespacodabeleza.com.br';
const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const template = await readFile('dist/index.html', 'utf8');
function buildPage({ path, title, description, body }) {
const canonical = base + path;
let html = template;
function replaceOnce(pattern, replacement) {
  if ([...html.matchAll(new RegExp(pattern.source, 'g'))].length !== 1) {
    throw new Error('Expected one match for ' + pattern.source);
  }
  html = html.replace(pattern, replacement);
}
replaceOnce(/<title>[^<]*<\/title>/, '<title>' + escapeHTML(title) + '</title>');
for (const [tag, value] of Object.entries({
  'name="description"': description,
  'property="og:description"': description,
  'name="twitter:description"': description,
  'property="og:title"': title,
  'name="twitter:title"': title,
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
  body + '</main></div>');
return html;
}

await writeFile('dist/correcao-entrada.html', buildPage({
 path: correctionPath, title: correctionTitle, description: correctionDescription,
 body:
  '<h1>Correção de micropigmentação antiga em Curitiba</h1>' +
  '<section><h2>' + escapeHTML(correctionGuide.title) + '</h2><p>' + escapeHTML(correctionGuide.intro) +
  '</p><ol>' + correctionGuide.items.map((item) => '<li>' + escapeHTML(item) + '</li>').join('') +
  '</ol><p><a href="/agenda">Solicitar avaliação</a></p></section>',
}));

await writeFile('dist/agenda-entrada.html', buildPage({
 path: '/agenda', title: agendaTitle, description: agendaIntro,
 body: '<h1>Solicite sua avaliação</h1><p>' + escapeHTML(agendaIntro) + '</p><p><a href="/correcao">Veja o que preparar para uma avaliação de correção</a></p>',
}));
console.log('Generated route-specific HTML for correction and appointment pages.');
