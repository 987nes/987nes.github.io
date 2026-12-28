#!/usr/bin/env node
'use strict';
// Pages de 987nes.com, une par langue (28.12.2026). Chaque source de ce dossier contient les trois langues
// (<span data-l="fr">, <div class="bl fr">) ; ce programme en tire une vraie page par langue :
//   _src/index.html → /  /fr/  /es/      _src/dzo.html → /dzo/  /fr/dzo/  /es/dzo/      _src/whitepaper.html → /whitepaper/ …
//   node _src/build.js        après toute modification ; on ne modifie jamais les pages produites à la main.
// GitHub Pages ne publie pas les dossiers qui commencent par « _ ».
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), B = 'https://987nes.com', JOUR = process.env.JOUR || new Date().toISOString().slice(0, 10);
const LANGUES = ['en', 'fr', 'es'], LOCALE = { en: 'en_US', fr: 'fr_FR', es: 'es_ES' };
const adresse = (d, l) => '/' + (l === 'en' ? '' : l + '/') + d;
const JEU = {
  fr: "Jeu d'arcade gratuit : DZÔ, le monstre bleu mascotte de 987NES, survit à des hordes de memecoins et passe 50 cartes, une ville à la fois, de Fribourg à San Salvador. Dans le navigateur ou sur Telegram.",
  es: 'Juego arcade gratuito: DZÔ, el monstruo azul mascota de 987NES, sobrevive a hordas de memecoins y supera 50 mapas, una ciudad cada vez, de Friburgo a San Salvador. En el navegador o en Telegram.' };

const PAGES = [
  { src: 'index.html', dossier: '', auto: false, tete: {
    fr: { titre: '987NES ($NES) : le memecoin suisse sur Solana', desc: "987NES ($NES) est le memecoin suisse sur Solana, né à Fribourg. Joue à DZÔ Survivors, son jeu gratuit. 987 654 321 tokens, 0 % de taxe, liquidité verrouillée.",
      og: 'Memecoin suisse sur Solana + jeu gratuit DZÔ Survivors | 987NES ($NES)', ogd: "987NES : le memecoin suisse sur Solana, né à Fribourg. Joue à DZÔ Survivors, le jeu gratuit : DZÔ face à des hordes de memecoins, 50 villes à passer, de Fribourg à San Salvador.", alt: 'DZÔ, le monstre bleu mascotte de 987NES, le memecoin suisse sur Solana' },
    es: { titre: '987NES ($NES): el memecoin suizo en Solana', desc: '987NES ($NES) es el memecoin suizo en Solana, nacido en Friburgo. Juega a DZÔ Survivors, su juego gratuito. 987.654.321 tokens, 0 % de impuesto, liquidez bloqueada.',
      og: 'Memecoin suizo en Solana + juego gratuito DZÔ Survivors | 987NES ($NES)', ogd: '987NES: el memecoin suizo en Solana, nacido en Friburgo. Juega a DZÔ Survivors, el juego gratuito: DZÔ contra hordas de memecoins, 50 ciudades por superar, de Friburgo a San Salvador.', alt: 'DZÔ, el monstruo azul mascota de 987NES, el memecoin suizo en Solana' } } },
  { src: 'dzo.html', dossier: 'dzo/', auto: true, nom: { fr: 'DZÔ, la mascotte', es: 'DZÔ, la mascota' }, tete: {
    fr: { titre: 'Memecoin DZO : DZÔ, le monstre bleu de $NES | 987NES', desc: "DZÔ (DZO) est le monstre bleu, mascotte de 987NES, le memecoin suisse sur Solana. Pas de token DZO : le memecoin de DZÔ, c'est $NES. Nom, jeu, images, FAQ.",
      og: 'DZÔ (DZO), le monstre bleu de $NES', ogd: "DZÔ est la mascotte de 987NES, le memecoin suisse sur Solana. Pas de token DZO : le memecoin de DZÔ, c'est $NES. Pas recyclé. Pas une grenouille. Pas un chien. Pas un clown.", alt: 'DZÔ, le monstre bleu mascotte de 987NES' },
    es: { titre: 'Memecoin DZO: DZÔ, el monstruo azul de $NES | 987NES', desc: 'DZÔ (DZO) es el monstruo azul, mascota de 987NES, el memecoin suizo en Solana. No hay token DZO: el memecoin de DZÔ es $NES. Nombre, juego, imágenes, preguntas.',
      og: 'DZÔ (DZO), el monstruo azul de $NES', ogd: 'DZÔ es la mascota de 987NES, el memecoin suizo en Solana. No hay token DZO: el memecoin de DZÔ es $NES. No reciclado. Ni rana. Ni perro. Ni payaso.', alt: 'DZÔ, el monstruo azul mascota de 987NES' } } },
  { src: 'whitepaper.html', dossier: 'whitepaper/', auto: true, nom: { fr: 'Whitepaper', es: 'Whitepaper' }, tete: {
    fr: { titre: 'Whitepaper 987NES : spéculation pure et assumée ($NES)', desc: 'Whitepaper officiel de 987NES ($NES), le memecoin suisse sur Solana : 987 654 321 tokens, 0 % de taxe, liquidité verrouillée, tokens de l’équipe bloqués, risques.',
      og: 'Whitepaper 987NES : spéculation pure et assumée', ogd: '100 % spéculatif. 0 % de honte. Le whitepaper officiel de $NES : tokenomics, objectif, risques, avertissement.', alt: '987NES' },
    es: { titre: 'Whitepaper 987NES: especulación pura y sin complejos ($NES)', desc: 'Whitepaper oficial de 987NES ($NES), el memecoin suizo en Solana: 987.654.321 tokens, 0 % de impuesto, liquidez bloqueada, tokens del equipo bloqueados, riesgos.',
      og: 'Whitepaper 987NES: especulación pura y sin complejos', ogd: '100 % especulativo. 0 % vergüenza. El whitepaper oficial de $NES: tokenomics, objetivo, riesgos, aviso legal.', alt: '987NES' } } }
];

// textes des attributs (images, boutons) : anglais dans la source
const ATTR = [
  ['Play DZÔ Survivors', 'Jouer à DZÔ Survivors', 'Jugar a DZÔ Survivors'],
  ["DZÔ Survivors: DZÔ, the 987NES blue monster, spinning fondue pots around him and sending a frog flying, in a Fribourg street at night with the cathedral behind", "DZÔ Survivors : DZÔ, le monstre bleu de 987NES, fait tourner des caquelons autour de lui et envoie valser une grenouille, dans une rue de Fribourg la nuit, la cathédrale derrière", 'DZÔ Survivors: DZÔ, el monstruo azul de 987NES, hace girar ollas de fondue y manda a volar a una rana, en una calle de Friburgo de noche, con la catedral detrás'],
  ['DZÔ, the 987NES blue monster, at work in a Fribourg workshop: Execution over promise. 0% tax, LP locked, public wallets, public team, on-chain.', "DZÔ, le monstre bleu de 987NES, au travail dans un atelier de Fribourg : l'exécution plutôt que la promesse. 0 % de taxe, liquidité verrouillée, wallets et équipe publics.", 'DZÔ, el monstruo azul de 987NES, trabajando en un taller de Friburgo: ejecución antes que promesa. 0 % de impuesto, liquidez bloqueada, wallets y equipo públicos.'],
  ['Dom on LinkedIn', 'Dom sur LinkedIn', 'Dom en LinkedIn'], ['Flavien on LinkedIn', 'Flavien sur LinkedIn', 'Flavien en LinkedIn'],
  ['DZÔ parody names (memes, not tokens)', 'Noms parodiques de DZÔ (des mèmes, pas des tokens)', 'Nombres paródicos de DZÔ (memes, no tokens)'],
  ['Previous news', 'Actualité précédente', 'Noticia anterior'], ['Next news', 'Actualité suivante', 'Noticia siguiente'],
  ...[1, 2, 3, 4, 5].map((n) => ['Slide ' + n, 'Actualité ' + n, 'Noticia ' + n]),
  ['DZÔ, the 987NES blue monster, planting the Swiss flag on a pile of recycled memecoins above Fribourg: not recycled, not a frog, not a dog, not a clown', "DZÔ, le monstre bleu de 987NES, plante le drapeau suisse sur un tas de memecoins recyclés au-dessus de Fribourg : pas recyclé, pas une grenouille, pas un chien, pas un clown", 'DZÔ, el monstruo azul de 987NES, planta la bandera suiza sobre un montón de memecoins reciclados encima de Friburgo: no reciclado, ni rana, ni perro, ni payaso'],
  ['DZÔ, the 987NES blue monster, tearing up memecoin bullshit: no bullshit, Swiss memecoin, real values. Fribourg builds different.', 'DZÔ, le monstre bleu de 987NES, déchire le blabla des memecoins : memecoin suisse, vraies valeurs.', 'DZÔ, el monstruo azul de 987NES, rompe las tonterías de los memecoins: memecoin suizo, valores reales.'],
  ['DZÔ, the blue monster mascot of 987NES, planting the Swiss flag on a pile of frog, dog and clown memecoins, with Fribourg and the Alps behind', 'DZÔ, le monstre bleu mascotte de 987NES, plante le drapeau suisse sur un tas de memecoins grenouilles, chiens et clowns, Fribourg et les Alpes derrière', 'DZÔ, el monstruo azul mascota de 987NES, planta la bandera suiza sobre un montón de memecoins de ranas, perros y payasos, con Friburgo y los Alpes detrás'],
  ['Close-up of DZÔ, the 987NES blue monster, baring sharp teeth while crushing a green frog memecoin', 'Gros plan de DZÔ, le monstre bleu de 987NES, toutes dents dehors, écrasant un memecoin grenouille', 'Primer plano de DZÔ, el monstruo azul de 987NES, enseñando los dientes mientras aplasta un memecoin de rana'],
  ['DZÔ, the 987NES blue monster, devouring memecoins on a trading floor beside the slogan The market fed the monster, Fribourg gave it teeth', "DZÔ, le monstre bleu de 987NES, dévore des memecoins dans une salle de marché, à côté du slogan : le marché a nourri le monstre, Fribourg lui a donné des dents", 'DZÔ, el monstruo azul de 987NES, devora memecoins en una sala de mercado junto al lema: el mercado alimentó al monstruo, Friburgo le dio sus dientes'],
  ['DZÔ, the 987NES blue monster, working on an on-chain machine with a Swiss wrench beside the slogan Execution over promise', "DZÔ, le monstre bleu de 987NES, travaille sur une machine on-chain avec une clé suisse, à côté du slogan : l'exécution plutôt que la promesse", 'DZÔ, el monstruo azul de 987NES, trabaja en una máquina on-chain con una llave suiza junto al lema: ejecución antes que promesa'],
  ['DZÔ, the 987NES blue monster, tearing up a sheet marked BULLSHIT among fake utility, hidden taxes and anon team papers', 'DZÔ, le monstre bleu de 987NES, déchire une feuille marquée BULLSHIT parmi des papiers fausse utilité, taxes cachées et équipe anonyme', 'DZÔ, el monstruo azul de 987NES, rompe una hoja que dice BULLSHIT entre papeles de falsa utilidad, impuestos ocultos y equipo anónimo']
];

const h = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const un = (s, a, b, quoi) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error((quoi || a) + ' : ' + n + ' fois au lieu d\'une'); return s.replace(a, () => b); };
// fin de l'élément qui commence en i (balises de même nom équilibrées)
function finElement(s, i, tag) { const re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'g'); re.lastIndex = i; let d = 0, m; while ((m = re.exec(s))) { d += m[1] ? -1 : 1; if (d === 0) return re.lastIndex; } throw new Error('élément non fermé : ' + s.slice(i, i + 80)); }
// ne garde que la langue l
function langue(s, l) {
  const re = /<(\w+)([^>]*?)\s(?:data-l="(en|fr|es)"|class="bl (en|fr|es)"[^>]*)([^>]*)>/g; let out = '', p = 0, m;
  while ((m = re.exec(s))) {
    const x = m[3] || m[4]; if (x === l) continue;
    let deb = m.index, fin = finElement(s, m.index, m[1]); while (/[ \t]/.test(s[deb - 1])) deb--; if (s[deb - 1] === '\n' && /[\r\n]/.test(s[fin] || '')) { deb--; if (s[deb - 1] === '\r') deb--; } else deb = m.index;
    out += s.slice(p, deb); p = fin; re.lastIndex = fin;
  }
  return (out + s.slice(p)).replace(/\sdata-l="(en|fr|es)"/g, '').replace(/(class="bl (?:en|fr|es)"[^>]*?) style="display:none"/g, '$1');
}
const texte = (x) => x.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

function donnees(json, P, l, corps) {
  const o = JSON.parse(json), ici = B + adresse(P.dossier, l), en = B + adresse(P.dossier, 'en');
  for (const n of o['@graph']) if (n['@type'] === 'WebPage' || n['@type'] === 'Article') n.inLanguage = l;
  if (l === 'en') return JSON.stringify(o, null, 2);
  const t = P.tete[l], garde = [];
  for (const n of o['@graph']) {
    const type = n['@type'];
    if (type === 'NewsArticle' || type === 'HowTo') continue;                               // décrits une seule fois, sur la page anglaise
    if (type === 'WebPage' || type === 'Article') { n['@id'] = n['@id'].replace(en, ici); n.url = ici; n[type === 'Article' ? 'headline' : 'name'] = t.titre; n.description = t.desc; delete n.alternativeHeadline; delete n.speakable; if (n.mainEntityOfPage) n.mainEntityOfPage = ici; if (n.breadcrumb) n.breadcrumb = { '@id': ici + '#breadcrumb' }; }
    else if (type === 'FAQPage') { n['@id'] = ici + '#faq'; n.inLanguage = l; if (n.isPartOf) n.isPartOf = { '@id': ici + '#webpage' };
      const zone = corps.slice(corps.search(/<section[^>]*(?:id="faq"|class="faq")/)), z = zone.slice(0, zone.indexOf('</section>')), q = [...z.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => ({ '@type': 'Question', name: texte(m[1]), acceptedAnswer: { '@type': 'Answer', text: texte(m[2]) } }));
      if (q.length !== n.mainEntity.length) throw new Error(P.src + ' ' + l + ' : ' + q.length + ' questions visibles, ' + n.mainEntity.length + ' attendues'); n.mainEntity = q; }
    else if (type === 'BreadcrumbList') { n['@id'] = ici + '#breadcrumb'; n.itemListElement[0].item = B + adresse('', l); n.itemListElement[1].item = ici; n.itemListElement[1].name = P.nom[l]; }
    else if (type === 'VideoGame') { n.description = JEU[l]; }
    else if (type === 'ImageObject') { delete n.caption; delete n.name; delete n.description; }
    garde.push(n);
  }
  o['@graph'] = garde; return JSON.stringify(o, null, 2);
}

// choix de la langue : ?lang=xx (anciens liens), sinon le choix déjà fait, sinon (DZÔ et whitepaper) la langue du navigateur ; jamais depuis /fr/ ou /es/
const aiguille = (P, l) => `<script>
(function () {
  var pages = ${JSON.stringify(Object.fromEntries(LANGUES.map((x) => [x, adresse(P.dossier, x)])))}, ici = '${l}', q = new URLSearchParams(location.search), l = q.get('lang'), memo = null;
  if (l && pages[l]) { try { localStorage.setItem('nes_lang', l); } catch (e) {} q.delete('lang'); }
  else { l = ici; if (ici === 'en') { try { memo = localStorage.getItem('nes_lang'); } catch (e) {} l = pages[memo] ? memo : ${P.auto ? "pages[(navigator.language || 'en').slice(0, 2)] ? navigator.language.slice(0, 2) : 'en'" : "'en'"}; } }
  var s = q.toString(); s = s ? '?' + s : '';
  if (l !== ici) location.replace(pages[l] + s + location.hash);
  else if (s !== location.search && s.length < location.search.length) history.replaceState(null, '', pages[ici] + s + location.hash);
})();
</script>`;
const choix = `document.querySelectorAll('a.lang-btn').forEach(function (a) {
  a.addEventListener('click', function () { try { localStorage.setItem('nes_lang', a.hreflang); } catch (e) { a.search = '?lang=' + a.hreflang; } });
});`;

function page(P, l) {
  let s = fs.readFileSync(path.join(__dirname, P.src), 'utf8').replace(/\r\n/g, '\n');
  const ici = adresse(P.dossier, l), t = P.tete[l], k = LANGUES.indexOf(l);
  s = langue(s, l);
  const coupe = s.indexOf('<body'); let tete = s.slice(0, coupe), corps = s.slice(coupe);
  tete = tete.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, j, z) => a + '\n' + donnees(j, P, l, corps).replace(/</g, '\\u003c') + '\n' + z);
  // tête
  tete = un(tete, '<html lang="en">', '<html lang="' + l + '">\n<!-- Page produite par _src/build.js depuis _src/' + P.src + ' : ne pas la modifier ici. -->');
  tete = un(tete, '<meta charset="UTF-8">', '<meta charset="UTF-8">\n' + aiguille(P, l));
  tete = tete.replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="' + B + ici + '">').replace(/<!-- HREFLANG[^>]*-->\n/, '')
    .replace(/<link rel="alternate" hreflang="x-default"[^>]*>/, [...LANGUES, 'x-default'].map((x) => '<link rel="alternate" hreflang="' + x + '" href="' + B + adresse(P.dossier, x === 'x-default' ? 'en' : x) + '">').join('\n'))
    .replace(/(<meta property="og:url" content=")[^"]*/, '$1' + B + ici).replace(/<meta property="og:locale[^>]*>\n/g, '')
    .replace(/(<meta name="twitter:card")/, '<meta property="og:locale" content="' + LOCALE[l] + '">\n' + LANGUES.filter((x) => x !== l).map((x) => '<meta property="og:locale:alternate" content="' + LOCALE[x] + '">\n').join('') + '$1');
  if (t) {
    const meta = (nom, v) => { const re = new RegExp('(<meta (?:name|property)="' + nom + '" content=")[^"]*'); if (re.test(tete)) tete = tete.replace(re, (_, a) => a + h(v)); };
    tete = tete.replace(/<title>[^<]*<\/title>/, () => '<title>' + h(t.titre) + '</title>').replace(/<meta name="keywords"[^>]*>\n/, '');
    meta('description', t.desc); meta('og:title', t.og); meta('og:description', t.ogd); meta('og:image:alt', t.alt); meta('twitter:title', t.og); meta('twitter:description', t.ogd); meta('twitter:image:alt', t.alt);
  }
  // plus rien à cacher : la page n'a qu'une langue
  tete = tete.replace(/\[data-l\] \{ display: none; \}\s*(\[data-l="en"\] \{ display: inline; \})?/, '').replace(/^\[data-l="en"\] \{[^}]*\}\n/m, '').replace(/\.bl \{ display: none; \}\s*\.bl\.en \{ display: block; \}/, '');
  if (/\[data-l|\.bl \{ display: none/.test(tete)) throw new Error('style de langue oublié');
  tete = tete.replace('</style>', '.lang-btn { display: inline-block; text-decoration: none; }\n</style>');
  // corps
  corps = corps.replace(/<button class="lang-btn[^>]*>(EN|FR|ES)<\/button>/g, (_, X) => { const x = X.toLowerCase(); return '<a class="lang-btn' + (x === l ? ' active" aria-current="page' : '') + '" href="' + adresse(P.dossier, x) + '" hreflang="' + x + '">' + X + '</a>'; });
  const i = corps.indexOf('<script>\nfunction setLang('), j = corps.indexOf('\n})();\n', i); if (i < 0 || j < 0) throw new Error('script des langues introuvable');
  corps = corps.slice(0, i) + '<script>\n' + choix + '\n' + corps.slice(j + 7);
  if (l !== 'en') {
    for (const a of ATTR) corps = corps.split('="' + a[0] + '"').join('="' + h(a[k]) + '"');
    corps = corps.replace("'&#x2713; Copied'", l === 'fr' ? "'&#x2713; Copié'" : "'&#x2713; Copiado'");
    corps = corps.replace(/https:\/\/dzo\.987nes\.com\/#de=/g, 'https://dzo.987nes.com/' + l + '#de=').replace(/https:\/\/dzo\.987nes\.com\/(regles|confidentialite)\/(?=")/g, 'https://dzo.987nes.com/$1/' + l + '/');
    corps = corps.replace(/href="#([a-z]+)"/g, (m, x) => (corps.includes('id="' + x + '-' + l + '"') ? 'href="#' + x + '-' + l + '"' : m));
  }
  s = tete + corps;
  // adresses : pages du site dans la langue, fichiers depuis la racine
  s = s.replace(/ data-lang-link="[^"]*"/g, '').replace(/href="(?:\.\.\/)?(dzo|whitepaper)\/"/g, (_, d) => 'href="' + adresse(d + '/', l) + '"').replace(/href="\.\.\/(#[a-z-]+)?"/g, (_, a) => 'href="' + adresse('', l) + (a || '') + '"');
  s = s.replace(/((?:src|href|poster)=")(?:\.\.\/)?([a-z][\w./-]*\.(?:png|jpe?g|webp|mp4|js|woff2))/g, '$1/$2').replace(/(url\(['"]?)(?:\.\.\/)?([a-z][\w./-]*\.(?:png|jpe?g|webp|woff2))/g, '$1/$2')
    .replace(/((?:image)?srcset=")([^"]+)"/g, (_, a, v) => a + v.split(',').map((x) => x.trim().replace(/^(?:\.\.\/)?(?=[a-z])(?!https?:)/, '/')).join(', ') + '"');
  if (s.includes('../')) throw new Error(P.src + ' ' + l + ' : adresse relative oubliée : ' + s.slice(s.indexOf('../') - 60, s.indexOf('../') + 40));
  const f = path.join(R, ici, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return s.length;
}

for (const P of PAGES) console.log(P.src + ' → ' + LANGUES.map((l) => adresse(P.dossier, l) + ' ' + Math.round(page(P, l) / 1024) + ' Ko').join(', '));

// /en/, /en/dzo/, /en/whitepaper/ tapés à la main : l'anglais est à la racine ; ?lang=en pour passer avant un choix de langue déjà fait
for (const P of PAGES) {
  const vers = adresse(P.dossier, 'en'), f = path.join(R, 'en', P.dossier, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<title>987NES</title>\n<link rel="canonical" href="' + B + vers + '">\n<script>location.replace("' + vers + '?lang=en" + location.hash);</script>\n<meta http-equiv="refresh" content="0; url=' + vers + '">\n</head>\n<body><a href="' + vers + '">987NES</a></body>\n</html>\n');
}

const IMAGES = { '': ['survivors-home-1200.jpg'], 'dzo/': ['dzo-flag.jpg', 'dzo-closeup.jpg', 'dzo-market.jpg', 'dzo-execution.jpg', 'dzo-nobullshit.jpg'] };
let plan = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';
for (const P of PAGES) for (const l of LANGUES) plan += '  <url>\n    <loc>' + B + adresse(P.dossier, l) + '</loc>\n    <lastmod>' + JOUR + '</lastmod>\n'
  + [...LANGUES, 'x-default'].map((x) => '    <xhtml:link rel="alternate" hreflang="' + x + '" href="' + B + adresse(P.dossier, x === 'x-default' ? 'en' : x) + '"/>\n').join('')
  + (IMAGES[P.dossier] || []).map((i) => '    <image:image><image:loc>' + B + '/' + i + '</image:loc></image:image>\n').join('') + '  </url>\n';
fs.writeFileSync(path.join(R, 'sitemap.xml'), plan + '</urlset>\n');
