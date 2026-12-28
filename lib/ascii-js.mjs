// lib/ascii-js.mjs - a script written with plain letters only, and nothing else about it changed.
//
// A browser keeps a script's text for as long as the page is open: one byte a letter when all of them are plain, but two bytes for
// every letter of it as soon as a single one is not (a curly quote, an arrow). In forty million letters that is forty megabytes of
// memory, and a slower read. So each such letter is written as the escape that means it (\u2019), which is the same script.
const ODD = /(\\*)([^\x00-\x7f])/g;
/** The mark some editors put at the head of a file: nothing to a script as it stands, an error once written out. */
const MARK = /^\ufeff/gm;
/** The same script in plain letters. (`\’` in a string means `’`: there the stroke before it goes, or it would be the escape's own.) */
export const asciiJs = (code) => String(code).replace(MARK, '').replace(ODD, (_, back, c) => (back.length % 2 ? back.slice(1) : back) + '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
