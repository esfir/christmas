import fs from 'node:fs'
const base='https://esfir.github.io/christmas/'
const read=name=>JSON.parse(fs.readFileSync('cards/'+name+'.json','utf8'))
function page(html,name){
 const c=read(name)
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 if(c.ogTitle)html=html.replace('property="og:title" content="__TITLE__"',()=> 'property="og:title" content="'+esc(c.ogTitle)+'"')
 if(c.ogDescription)html=html.replace('property="og:description" content="__DESCRIPTION__"',()=> 'property="og:description" content="'+esc(c.ogDescription)+'"')
 if(c.sisters)html=html.replace('</body>',()=>'<style>'+fs.readFileSync('src/sisters.css','utf8')+'</style><script>'+fs.readFileSync('src/sisters.js','utf8')+'</script></body>')
 return html.replaceAll('__TITLE__',()=>esc(c.pageTitle))
 .replaceAll('__DESCRIPTION__',()=>esc(c.description))
 .replace('__PREVIEW__',()=>base+esc(c.preview))
 .replace('__DATA__',()=>JSON.stringify(c).replaceAll('<','\\u003c'))
}
export default {base:'./',build:{outDir:'docs'},plugins:[
 {name:'local-card',apply:'serve',transformIndexHtml(html,ctx){
 const name=ctx.path.split('/')[1]
 return page(html,/^[a-z0-9-]+$/.test(name)&&fs.existsSync('cards/'+name+'.json')?name:'oleg')
 }},
 {name:'cards',apply:'build',closeBundle(){
 const template=fs.readFileSync('docs/index.html','utf8').replace('<head>','<head><base href="../">')
 for(const file of fs.readdirSync('cards').filter(s=>/^[a-z0-9-]+\.json$/.test(s))){
 const name=file.slice(0,-5)
 fs.mkdirSync('docs/'+name,{recursive:true})
 fs.writeFileSync('docs/'+name+'/index.html',page(template,name))
 }
 fs.writeFileSync('docs/index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>С Рождеством Христовым!</title><body style="margin:0;background:#060e20 url(town.webp) center 60%/cover;height:100dvh"></body></html>')
 fs.writeFileSync('docs/.nojekyll','')
 }}
]}
