# three.js

Pinned version: **0.188.0** (MIT). Source: https://github.com/mrdoob/three.js/tree/r188

`three-0.188.0.min.js` is the npm package `three@0.188.0` (its core export plus `mergeGeometries` and `mergeVertices` from
`examples/jsm/utils/BufferGeometryUtils.js`) bundled unmodified by esbuild into one script that defines `THREE`:
`esbuild entry.js --bundle --minify --format=iife --global-name=THREE --legal-comments=inline`

SHA-256: `95e5bc63ea37d0cccf6c3532b3ee8c8b30e93d84f03aa8b5a48059f11787f9d7`

Served by `server/routes/garden-3d.mjs` on first use, from this folder; nothing is fetched from the internet.
