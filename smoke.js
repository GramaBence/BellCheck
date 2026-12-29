// Lightweight DOM doubles exercise the page handlers without installing a browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element{
 constructor(){this.children=[];this.value=''}
 append(...items){this.children.push(...items)}
 replaceChildren(){this.children=[]}
 add(x){this.append(x)}
 setAttribute(){}
 click(){this.onclick()}
}
const nodes={},get=id=>nodes[id]??=new Element();
const document={getElementById:get,createElement:()=>new Element(),querySelector:get,querySelectorAll:()=>get('targets').children.map(x=>x.children[0]).filter(c=>c.checked)};
const ctx=vm.createContext({document,Option:class{},confirm:()=>true});
vm.runInContext(fs.readFileSync('check.js','utf8')+'\n'+fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0],ctx);
get('demo').click();
assert.equal(get('list').children.length,3);
for(const value of ['Vida: {0}','¡Bien hecho, {name}!','<b>Második fázis</b>']){
 const a=get('list').children[0].children;a.at(-2).value=value;a.at(-1).click();
}
assert.equal(get('list').children.length,0);
vm.runInContext('download=(name,data)=>{saved=data};$("save").click()',ctx);
get('undo').click();assert.equal(get('list').children.length,1);
vm.runInContext('load(saved,"roundtrip.csv")',ctx);
assert.equal(get('summary').textContent,'0 issues · 10/10 translations filled');
console.log('Sample edits, undo and CSV roundtrip passed using DOM doubles');
