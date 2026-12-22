import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs'
const dir='dist/assets/'
const name=ext=>dir+readdirSync(dir).find(x=>x.startsWith('index-')&&x.endsWith(ext))
const inline=(path,mime)=>'data:'+mime+';base64,'+read(path).toString('base64')
const logo=inline('public/lotus.svg','image/svg+xml')
const js=read(name('.js'),'utf8').replace(/<\/script/gi,'<\\/script').replaceAll('/lotus.svg',logo)
const css=read(name('.css'),'utf8').replace(/url\((['"]?)\/assets\/([^)'" ]+\.woff2?)\1\)/g,(_,q,file)=>'url('+inline(dir+file,'font/'+file.split('.').pop())+')')
const media=Object.fromEntries(readdirSync('public/assets/images').map(f=>['/assets/images/'+f,inline('public/assets/images/'+f,f.endsWith('.svg')?'image/svg+xml':'image/jpeg')]))
write('../index.html','<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>An Nhiên Spa • Spa & Wellness</title><link rel="icon" href="'+logo+'"><style>'+css+'</style></head><body><div id="root"></div><script>window.spaMedia='+JSON.stringify(media)+'</script><script type="module">'+js+'</script></body></html>')

const notices=readdirSync('licenses').sort().map(f=>f+'\n'+read('licenses/'+f,'utf8')).join('\n\n')
write('../index.html',read('../index.html','utf8')+'\n<!--\n'+notices.replaceAll('--','- -')+'\n-->')
