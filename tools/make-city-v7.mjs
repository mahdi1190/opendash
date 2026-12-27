#!/usr/bin/env node
// Writes the city plan (tools/island-v7/city.mjs) to assets/garden/city-v7.json. Refuses while houses overlap or a door opens into a wall.   node tools/make-city-v7.mjs
import { writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { emitCity } from './island-v7/cityemit.mjs';
const { city, bad } = emitCity(); for (const b of bad) console.log(b); if (bad.length) process.exit(1);
const s = JSON.stringify(city); writeFileSync(join(dirname(dirname(fileURLToPath(import.meta.url))), 'assets/garden/city-v7.json'), s + '\n'); console.log(`${city.lots.length} lots, ${city.lots.reduce((a, l) => a + l.homes, 0)} homes, ${(s.length / 1024).toFixed(0)} KB`);
