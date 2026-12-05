import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css=readFileSync("packages/vedoy-document-css/document.css","utf8");
const syntax=readFileSync("packages/vedoy-document-css/syntax.css","utf8");
const block=readFileSync("components/document-css/code-block.tsx","utf8");
const copy=readFileSync("components/document-css/copy-code-button.tsx","utf8");
const preview=readFileSync("app/document-css/preview/page.tsx","utf8");
test("document styles are opt-in and support dark and print",()=>{
 assert.match(css,/\.vd-document\s*\{/);
 assert.match(css,/prefers-color-scheme:\s*dark/);
 assert.match(css,/@media print/);
 assert.match(css,/overflow-x:\s*auto/);
});
test("code display escapes user content using React text nodes",()=>{
 assert.doesNotMatch(block,/dangerouslySetInnerHTML/);
 assert.match(block,/\.map\(\(t,index\)/);
 assert.match(block,/tabIndex=\{0\}/);
});
test("copy button uses clipboard API on a click",()=>{
 assert.match(copy,/onClick=\{copy\}/);
 assert.match(copy,/navigator\.clipboard\.writeText\(code\)/);
});
test("syntax palette and preview are connected",()=>{
 assert.match(syntax,/vd-token-string/);
 assert.match(preview,/vedoy-document-css\/syntax\.css/);
 assert.match(preview,/robots:\s*\{\s*index:\s*false/);
});
