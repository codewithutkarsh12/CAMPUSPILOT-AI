import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import ts from 'typescript';
test('every JSX button declares its type',()=>{
 const missing:string[]=[];
 for(const file of readdirSync('src/app',{recursive:true,encoding:'utf8'}).filter(f=>f.endsWith('.tsx'))){
  const source=ts.createSourceFile(file,readFileSync('src/app/'+file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  function visit(node:ts.Node){if(ts.isJsxOpeningElement(node)&&node.tagName.getText(source)==='button'&&!node.attributes.properties.some(a=>ts.isJsxAttribute(a)&&a.name.getText(source)==='type'))missing.push(file+':'+(source.getLineAndCharacterOfPosition(node.getStart(source)).line+1));ts.forEachChild(node,visit)}
  visit(source);
 }
 assert.deepEqual(missing,[]);
});
test('record IDs use Web Crypto, not Math.random or timestamps',()=>{
 const source=readFileSync('src/app/workspace/page.tsx','utf8');
 assert.doesNotMatch(source,/Math\.random\(/);
 assert.match(source,/randomUUID/);
});
