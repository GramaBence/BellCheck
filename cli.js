const fs=require('node:fs'),{parseCSV,defaults,audit}=require('./check');
try{
 const [path,src,...targets]=process.argv.slice(2);
 if(!path)throw Error('Usage: node cli.js file.csv [sourceHeader targetHeader ...]');
 const t=parseCSV(fs.readFileSync(path,'utf8')),o=defaults(t.h);
 if(src){o.src=t.h.indexOf(src);o.targets=targets.map(x=>t.h.indexOf(x))}
 const report=audit(t,o);console.log(JSON.stringify(report,null,2));process.exitCode=report.issues.length?1:0;
}catch(e){console.error(e.message);process.exitCode=2}
