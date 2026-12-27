# Stockfish

Pinned version: **Stockfish.js 19** (npm `stockfish@19.0.2`), the "lite, single-threaded" build. Licence: **GPL-3.0** (`LICENSE`).

- The engine: https://github.com/official-stockfish/Stockfish
- This WebAssembly build of it, with its complete source and build script: https://github.com/nmrugg/stockfish.js
- The small network inside it, by Chris Bao (sscg13): https://tests.stockfishchess.org/nns?network_name=nn-61e7af4bb97d

Both files are the package's own, unmodified (`package/bin/`):

- `stockfish-19-lite-single.js` SHA-256 `2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c`
- `stockfish-19-lite-single.wasm` SHA-256 `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de`

It is a separate program: it runs in a worker of its own and only exchanges UCI text with the app (a position in, a move out). It is not built into
`index.html`, and the app's own code stays under the MIT licence. Served by `server/routes/garden-chess.mjs` the first time a villager plays
chess; nothing is fetched from the internet. Without this folder the garden's chess still works, with the simpler player of its own.
