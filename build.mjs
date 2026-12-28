// Junta tudo num único index.html: abre com dois cliques, sem internet e sem instalar nada.
import { build } from 'esbuild'; import fs from 'node:fs';
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'inline' })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const fonte = 'data:font/woff2;base64,' + fs.readFileSync('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2').toString('base64');
const css = fs.readFileSync('src/estilo.css', 'utf8').replace('FONTE', fonte);
fs.writeFileSync('index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js)); console.log(`index.html: ${(fs.statSync('index.html').size / 1024).toFixed(0)} KB`);
