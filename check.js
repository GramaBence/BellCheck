'use strict';
function parseCSV(input,sep){
 const s=input.replace(/^\uFEFF/,'');
 if(!sep) sep=[',',';','\t'].sort((a,b)=>s.split(/\r?\n/,1)[0].split(b).length-s.split(/\r?\n/,1)[0].split(a).length)[0];
 let rows=[],r=[],v='',quoted=false,closed=false;
 for(let i=0;i<=s.length;i++){
  const c=s[i];
  if(quoted){
   if(c===undefined)throw Error('Unclosed quote in record '+(rows.length+1));
   if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else{quoted=false;closed=true}}
   else v+=c;continue;
  }
  if(c===sep||c==='\n'||c==='\r'||c===undefined){
   r.push(v);v='';closed=false;
   if(c!==sep){if(r.length>1||r[0]!=='')rows.push(r);r=[];if(c==='\r'&&s[i+1]==='\n')i++}
  }else if(closed)throw Error('Unexpected text after closing quote in record '+(rows.length+1));
  else if(c==='"'){if(v)throw Error('Unexpected quote in record '+(rows.length+1));quoted=true}
  else v+=c;
 }
 if(rows.length<2)throw Error('Include a header and at least one translation row.');
 const h=rows[0].map(x=>x.trim());
 if(h.some(x=>!x)||new Set(h.map(x=>x.toLowerCase())).size!==h.length)throw Error('Give every column a unique, nonempty heading.');
 if(h.length<3)throw Error('Expected a key and at least two language columns.');
 rows.slice(1).forEach((row,i)=>{if(row.length!==h.length)throw Error('Record '+(i+2)+' has '+row.length+' columns. Expected '+h.length+'. Check quotes and delimiter.')});
 return {rows,h,sep};
}
function encodeCSV(rows,sep=','){
 return rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(sep)).join('\r\n')+'\r\n';
}
function defaults(h){
 let key=h.findIndex(x=>/^key$/i.test(x));if(key<0)key=h.findIndex(x=>/^id$/i.test(x));if(key<0)key=0;
 const langs=h.map((_,i)=>i).filter(i=>i!==key&&!/^(id|key|context|notes?|description)$|comment/i.test(h[i]));
 return {key,src:langs[0],targets:langs.slice(1)};
}
function tokens(s){
 return (s.replace(/\{\{|\}\}/g,'').match(/\{[\w.]+(?:,-?\d+)?(?::[^{}]+)?\}|%(?:\d+\$)?[sdf]/g)||[]).sort().join(' ');
}
function tags(s){
 const stack=[],names=[];
 for(const m of s.matchAll(/<(\/?)(b|i|u|s|color|size|link|mark|font|sub|sup|voffset|alpha|sprite|br)(?=[\s=>/])[^>]*>/gi)){
  const name=m[2].toLowerCase();
  if(m[1]){if(stack.pop()!==name)return null}
  else {names.push(name);if(!['br','sprite','alpha'].includes(name)&&!m[0].endsWith('/>'))stack.push(name)}
 }
 return stack.length?null:names.sort().join(' ');
}
function audit(table,options=defaults(table.h),limit=0){
 const {key,src,targets}=options,{h,rows}=table;
 if(!targets.length||new Set([key,src,...targets]).size!==2+targets.length||[key,src,...targets].some(i=>!h[i]))throw Error('Select distinct key, source and target columns.');
 const seen=new Map(),issues=[];let filled=0;
 for(let i=1;i<rows.length;i++){
  const r=rows[i],id=r[key].trim(),source=r[src];
  const add=(col,code,message)=>issues.push({record:i+1,key:id,column:h[col],code,message,col});
  if(!id)add(key,'empty-key','Missing key');
  else if(seen.has(id))add(key,'duplicate','Also in record '+seen.get(id));else seen.set(id,i+1);
  if(!source.trim())add(src,'empty-source','Missing source text');
  const st=tags(source),sp=tokens(source);
  if(st===null)add(src,'markup','Unbalanced source tags');
  for(const col of targets){
   const t=r[col];if(!t.trim()){add(col,'missing','Translation is blank');continue}
   filled++;
   if(source.trim()&&sp!==tokens(t))add(col,'placeholder','Expected '+(sp||'no tokens')+' · found '+(tokens(t)||'none'));
   let tt=tags(t);
   if(tt===null)add(col,'markup','Unbalanced or misnested tags');
   else if(st!==null&&source.trim()&&st!==tt)add(col,'tags','Formatting tags differ from source');
   if(limit>0&&t.split(/\r\n?|\n/).some(line=>Array.from(line.replace(/<[^>]*>/g,'')).length>limit))add(col,'length','Line exceeds '+limit+' characters');
  }
 }
 return {issues,filled,total:(rows.length-1)*targets.length};
}
if(typeof module!=='undefined')module.exports={parseCSV,encodeCSV,defaults,audit};
