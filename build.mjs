import { readFileSync as read,writeFileSync as write } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
let file=p=>read(p,'utf8')
let three=file('vendor/three.module.js').replace(/export \{([^}]+)\};/,(_,s)=>'return {'+s.split(',').map(x=>x.trim().split(' as ').reverse().join(':')).join(',')+'};')
let engine='/* '+file('vendor/LICENSE.txt')+' */\nconst T=(()=>{\n'+three+'\n})();\n'
let code=['engine','landscape','station','carriage','baggage','people','sound','journey','family','focus','input'].map(p=>file('src/'+p+'.js')).join('\n')
let js=engine+code
new Function(js)
let html=file('src/shell.html').replace('/*STYLE*/',()=>file('src/style.css')).replace('/*PROGRAM*/',()=>js.replace(/<\/script/gi,'<\\/script'))
write(process.argv[2]||'index.html',html)
