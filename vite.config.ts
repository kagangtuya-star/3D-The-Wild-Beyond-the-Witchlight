import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  publicDir: false,
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml',
      '**/.git/**', '**/Reference/**', '**/artifacts/**', '**/data/**'] },
    watch: { ignored: ['**/Reference/**', '**/artifacts/**'] },
  },
  plugins: [{
    name: 'private-inputs',
    enforce: 'pre',
    load(id) {
      if (/(^|[/\\])(reference|artifacts|data)[/\\]/i.test(id) && !id.includes('/node_modules/')) {
        throw Error('Private build input')
      }
    },
  }],
})
