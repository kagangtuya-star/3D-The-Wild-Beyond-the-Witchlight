import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

const catalogue = JSON.parse(readFileSync('data/locations.json','utf8')).locations
  .map(({id,chapter,zh,en,alias,sheet,scene,templateFeetPerCell})=>
    ({id,chapter,zh,en,alias,sheet,scene,encounter:templateFeetPerCell?true:undefined}))

export default defineConfig({
  base: './',
  define: { __PLACES__: JSON.stringify(catalogue) },
  publicDir: false,
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml',
      '**/.git/**', '**/Reference/**', '**/artifacts/**', '**/data/**'] },
    watch: { ignored: ['**/Reference/**', '**/artifacts/**'] },
  },
  plugins: [{
    name: 'private-inputs',
    enforce: 'pre',
    configureServer(server) {
      server.watcher.on('change',path=>{
        if(path.replaceAll('\\','/').endsWith('/data/locations.json')) void server.restart()
      })
    },
    load(id) {
      if (/(^|[/\\])(reference|artifacts|data)[/\\]/i.test(id) && !id.includes('/node_modules/')) {
        throw Error('Private build input')
      }
    },
  }],
})
