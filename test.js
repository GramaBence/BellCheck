const assert=require('node:assert/strict'),fs=require('node:fs'),{parseCSV,encodeCSV,audit}=require('./check');
const t=parseCSV(fs.readFileSync('demo.csv','utf8'));
assert.deepEqual(audit(t).issues.map(x=>x.code),['placeholder','missing','markup']);
assert.equal(t.rows[1][1],'910000000000000001');
for(const sep of [',',';','\t']){
 const rows=[['Key','en','hu'],['a','A, "B"\nC','Ő, ű'],['b','{0} {name}','{name} {0}']];
 const x=parseCSV('\uFEFF'+encodeCSV(rows,sep));assert.deepEqual(x.rows,rows);assert.equal(audit(x).issues.length,0);
}
assert.throws(()=>parseCSV('key,en,hu\na,"bad,x'));
assert.throws(()=>parseCSV('key,en,hu\na,b'));
assert.throws(()=>parseCSV('key,en,en\na,b,c'));
assert.deepEqual(audit(parseCSV('Key,en,hu\na,x,y\na,,x\n,%s,abc')).issues.map(x=>x.code),['duplicate','empty-source','empty-key','placeholder']);
assert.equal(audit(parseCSV('Key,en,hu\na,yes,igen'),undefined,3).issues[0].code,'length');
console.log('CSV and checker assertions passed');
