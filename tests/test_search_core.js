"use strict";
const assert=require("assert");const core=require("../SearchCore.gs");let n=0;function test(name,fn){fn();n++;console.log(`PASS ${name}`)}
test("normalizes width and case",()=>assert(core.includesKeyword("ＡＢＣ Report","abc")));
test("clips around keyword",()=>assert(core.clipSnippet("012345keyword67890","keyword",3).includes("keyword")));
test("builds fallback URL",()=>assert.strictEqual(core.buildSearchRow({id:"x",name:"a",mimeType:"m"},"A1","hit","本文一致")[5],"https://drive.google.com/open?id=x"));
console.log(`RESULT ${n}/${n} passed`);

