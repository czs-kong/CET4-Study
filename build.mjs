import { build } from 'esbuild'
await build({entryPoints:['src/main.tsx'],outfile:'docs/study.js',bundle:true,jsx:'automatic',minify:true,legalComments:'external',define:{'process.env.NODE_ENV':'"production"'}})
