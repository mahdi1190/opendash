// lib/ascii-js.mjs - a script written with plain letters only, and nothing else about it changed.
//
// A browser keeps a script's text for as long as the page is open: one byte a letter when all of them are plain, but two bytes for
// every letter of it as soon as a single one is not (a curly quote, an arrow). In forty million letters that is forty megabytes of
// memory, and a slower read. So each such letter is written as the escape that means it (\u2019), which is the same script.
const ODD = /(\\*)([^\x00-\x7f])/g;
/** The same script in plain letters. (`\’` in a string means `’`: there the stroke before it goes, or it would be the escape's own.
 *  A byte order mark, which some files begin with, is only a blank: it goes. As an escape between two files it would be no script at all.) */
export const asciiJs = (code) => String(code).replace(/\ufeff/g, '').replace(ODD, (_, back, c) => (back.length % 2 ? back.slice(1) : back) + '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
