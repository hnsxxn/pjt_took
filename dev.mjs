import { context } from 'esbuild'
import { watch } from 'node:fs'
const refresh = () => (globalThis.buildId = Date.now())
const ctx = await context({
  entryPoints: ['web.jsx'],
  bundle: true,
  alias: { 'react-native': 'react-native-web' },
  resolveExtensions: ['.web.js', '.jsx', '.js', '.json'],
  loader: { '.mp3': 'dataurl', '.jpg': 'dataurl', '.png': 'dataurl' },
  outfile: 'bundle.js',
  define: { global: 'globalThis', 'process.env.NODE_ENV': '"production"' },
  minify: true,
  plugins: [
    {
      name: 'refresh',
      setup(b) {
        b.onEnd((r) => {
          if (!r.errors.length) refresh()
        })
      },
    },
  ],
})
await ctx.rebuild()
await ctx.watch()
watch('index.html', refresh)
await import('./server.mjs')
