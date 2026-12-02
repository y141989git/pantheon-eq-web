import assert from "node:assert/strict";
import {test} from "node:test";
import {existsSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const root=existsSync("docs/index.html")?"docs":".";

const {grammarExamples}=await import(
  pathToFileURL(resolve(root,"js/chinese-grammar-data.js"))
);

const {createGrammarQueue}=await import(
  pathToFileURL(resolve(root,"js/chinese-grammar.js"))
);

test("HSK 4 and HSK 5 complete datasets",()=>{
  for(const level of [4,5]) {
    const rows=grammarExamples.filter(x=>x.level===level);

    assert.ok(rows.length>=100);

    for(const row of rows) {
      for(const field of [
        "id","pattern","description",
        "hanzi","pinyin","translation"
      ]) {
        assert.ok(
          typeof row[field]==="string" && row[field].trim()
        );
      }
    }

    console.log("HSK",level,":",rows.length);
  }

  assert.equal(
    new Set(grammarExamples.map(x=>x.id)).size,
    grammarExamples.length
  );

  assert.equal(
    new Set(grammarExamples.map(x=>x.hanzi)).size,
    grammarExamples.length
  );
});

test("Grammar queue has no repeats and restores progress",()=>{
  const store=new Map();

  const storage={
    getItem:key=>store.get(key),
    setItem:(key,value)=>store.set(key,value)
  };

  for(const level of [4,5]) {
    const items=grammarExamples.filter(x=>x.level===level);
    const key="test-"+level;
    const queue=createGrammarQueue(items,storage,key);

    const seen=new Set([queue.current().entry.id]);

    for(let i=1;i<items.length;i++) {
      const id=queue.next().entry.id;
      assert.ok(!seen.has(id));
      seen.add(id);
    }

    assert.equal(seen.size,items.length);

    const last=queue.current().entry.id;
    assert.notEqual(queue.next().entry.id,last);

    assert.deepEqual(
      createGrammarQueue(items,storage,key).current(),
      queue.current()
    );
  }
});
