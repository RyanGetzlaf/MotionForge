// Portable one-file offline build with zero dependencies, including icon/localization.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=name=>fs.readFileSync(path.join(root,name),'utf8');
let html=read('index.html');
const icon='data:image/svg+xml;base64,'+Buffer.from(read('assets/favicon.svg')).toString('base64');
html=html.replace('href="assets/favicon.svg"','href="'+icon+'"');
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>');
for(const name of ['engine.js','i18n.js','app.js'])html=html.replace('<script src="'+name+'" defer></script>','');
html=html.replace('</body>', ['engine.js','i18n.js','app.js'].map(n=>'<script>'+read(n)+'</script>').join('\n')+'\n</body>');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});fs.writeFileSync(path.join(root,'dist','motionforge.html'),html);
console.log('Built dist/motionforge.html');
