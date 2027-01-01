// Keep the flat HTML sources usable from file://. Publish only the generated directory.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.resolve(process.argv[2] || 'dist');
if (fs.existsSync(out) && fs.readdirSync(out).length) throw Error('Choose an empty output folder');
fs.mkdirSync(out, { recursive: true });
for (const dir of ['assets','css','js']) fs.cpSync(path.join(root,dir), path.join(out,dir), {recursive:true});
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const write = (file, data) => fs.writeFileSync(path.join(out,file),data);
const pages = ['about','gallery','brochure','mineral-analysis','environment-analysis'];
const home = read('index.html');

function sectionPage(id, title) {
  const start = home.indexOf('<section ',home.lastIndexOf('<section ',home.indexOf('id="'+id+'"')));
  const section = home.slice(start,home.indexOf('</section>',start)+10);
  if (!section.includes('id="'+id+'"')) throw Error('Missing section '+id);
  return home.replace(/<title>.*?<\/title>/,'<title>'+title+' | HEMS</title>')
    .replace(/<main id="main">[\s\S]*?<\/main>/,'<main id="main" style="padding-top:var(--hdr)">\n'+section+'\n</main>');
}

const routes = new Map([['',home],['services',sectionPage('services','Services')],
  ['contact',sectionPage('contact','Contact Us')],...pages.map(id=>[id,read(id+'.html')])]);

for (const [id,source] of routes) {
  const prefix = id ? '../' : './';
  const folder = id ? id+'/' : '';
  fs.mkdirSync(path.join(out,folder),{recursive:true});
  let html = source.replace(/(href|src|data-lightbox)=(["'])(.*?)\2/g, (all,key,q,url)=>{
    if (/^(assets|css|js)\//.test(url)) url = prefix+url;
    else if (/^(index\.html)?#home$|^index\.html$/.test(url)) url = prefix;
    else if (/^(index\.html)?#(contact|services)$/.test(url)) url = prefix+url.split('#')[1]+'/';
    else if (pages.includes(url.replace(/\.html$/,''))) url = prefix+url.slice(0,-5)+'/';
    return key+'='+q+url+q;
  }).replaceAll('url("assets/', 'url("'+prefix+'assets/');
  // The label opens the overview. The separate arrow still toggles the menu on touch devices.
  html = html.replace(/(<button class="sub-btn"[^>]*>)Services /,
    '<a class="overview'+(id==='services'?' active':'')+'" href="'+prefix+'services/">Services</a>$1')
    .replace('class="sub-btn"', 'class="sub-btn" aria-label="Toggle services menu"')
    .replace('</head>', '<style>#nav .overview{width:auto;padding-right:4px}#nav .sub-btn{width:auto;padding-left:4px} @media(max-width:1080px){#nav .overview{width:calc(100% - 50px)}#nav .sub-btn{width:50px;justify-content:center}}</style>\n</head>');
  // Clean old bookmarks even on hosts that ignore .htaccess.
  html = html.replace('</head>', '<script>\n'+
    'if(location.protocol.startsWith("http") && (location.pathname.endsWith("/index.html") || location.hash==="#home")) {\n'+
    '  history.replaceState(history.state,"",new URL("./",location.href).pathname+location.search+(location.hash==="#home"?"":location.hash));\n'+
    '}\n</script>\n</head>');
  if (!id) html = html.replace('href="./">Home</a>', 'href="./" class="active">Home</a>')
    .replace('</head>', '<script>\n'+
      'if(["#services","#contact","#about","#gallery"].includes(location.hash)) location.replace("./"+location.hash.slice(1)+"/"+location.search);\n'+
      '</script>\n</head>');
  if (id.endsWith('-analysis')) html = html.replace('</body>',
    '<script>document.querySelectorAll("a[href=\\"#parameters\\"],a[href=\\"#mineral-types\\"]").forEach(a=>a.onclick=e=>{const target=document.getElementById(a.hash.slice(1));if(target){e.preventDefault();target.scrollIntoView();}});</script>\n</body>');
  write(folder+'index.html',html);
}

// Legacy bookmarks on hosts without Apache redirects, including GitHub Pages.
for (const id of pages) write(id+'.html',
  '<!doctype html><meta charset="utf-8"><title>HEMS</title><script>location.replace("./'+id+'/"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=./'+id+'/"><a href="./'+id+'/">Continue</a>');
const slugs = [...routes.keys()].filter(Boolean).join('|');
write('.htaccess', [
  'DirectoryIndex index.html',
  '<IfModule mod_rewrite.c>',
  'RewriteEngine On',
  'RewriteCond %{THE_REQUEST} \\s/+index\\.html[?\\s] [NC]',
  'RewriteRule ^index\\.html$ / [R=301,L]',
  'RewriteCond %{THE_REQUEST} \\s/+[^/\\s?]+/index\\.html[?\\s] [NC]',
  'RewriteRule ^('+slugs+')/index\\.html$ /$1/ [R=301,L]',
  'RewriteRule ^('+slugs+')\\.html$ /$1/ [R=301,L]',
  '</IfModule>',''
].join('\n'));

let count=0;
for (const id of routes.keys()) {
  const dir = path.join(out,id);
  const html = fs.readFileSync(path.join(dir,'index.html'),'utf8');
  if (!html.includes('class="overview') || /href="[^"]*\.html/.test(html)) throw Error('Navigation: '+id);
  for(const [,url] of html.matchAll(/(?:href=|src=|data-lightbox=|url\()["']([^"']+)/g)) {
    if (/^[a-z]+:/i.test(url)) continue;
    if (url.startsWith('#')) {
      if (!html.includes('id="'+url.slice(1)+'"')) throw Error(id+' missing '+url);
      continue;
    }
    const file = path.resolve(dir,decodeURIComponent(url.split(/[?#]/)[0]));
    if (!file.startsWith(out+path.sep) && file!==out || !fs.existsSync(url.endsWith('/')?path.join(file,'index.html'):file)) throw Error(id+' missing '+url);
    count++;
  }
}
console.log(routes.size+' routes, '+count+' local references verified');
