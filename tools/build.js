#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

const CSS_FILES = [
  'src/css/theme.css',
  'src/css/setup.css',
  'src/css/viewer.css',
  'src/css/shell.css'
];

const JS_FILES = [
  'src/chem/struct2d.js',
  'src/mech/graph.js',
  'src/mech/fragments.js',
  'src/mech/templates.js',
  'src/data/registry.js',
  'src/data/compounds.js',
  'src/data/reagents.js',
  'src/packs/reductions.js',
  'src/packs/oxidations-additions.js',
  'src/packs/substitutions-eliminations.js',
  'src/packs/carbonyls-cc.js',
  'src/packs/aromatics-diazonium.js',
  'src/mech/catalog.js',
  'src/mech/geometry.js',
  'src/mech/motion.js',
  'src/chem/chem-data.js',
  'src/chem/mix-engine.js',
  'src/ui/charge-glyph.js',
  'src/ui/curly-arrow.js',
  'src/ui/viewport.js',
  'src/ui/energy-plot.js',
  'src/ui/mech-viewer.js',
  'src/ui/shell.js',
  'src/ui/flask-view.js',
  'src/ui/app.js'
];

const template = read('src/template.html');
const css = CSS_FILES.map(f => `/* === ${f} === */\n${read(f).trimEnd()}`).join('\n\n');
const js = JS_FILES.map(f => `/* === ${f} === */\n${read(f).trimEnd()}`).join('\n\n');

const out = template
  .replace('<!-- @STYLE -->', () => `<style>\n${css}\n  </style>`)
  .replace('<!-- @SCRIPT -->', () => `<script>\n    'use strict';\n\n${js}\n  </script>`);

fs.writeFileSync(path.join(ROOT, 'index.html'), out, 'utf8');
console.log(`Built index.html (${(Buffer.byteLength(out, 'utf8') / 1024).toFixed(1)} KB) from ${CSS_FILES.length} CSS + ${JS_FILES.length} JS files.`);
