const fs=require('fs');const src=fs.readFileSync(__dirname + '/../src/chords.js','utf8')+fs.readFileSync(__dirname + '/../src/engine.js','utf8').split('// ---------- The organ')[0];
const P=eval(src+';PIECES');const nm=n=>n==null?'-':['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][n%12]+(Math.floor(n/12)-1);
for(const p of P){let out=[];p.chords.forEach((c,i)=>{const n=c.notes,q=p.chords[(i+1)%p.chords.length].notes;
 for(let a=0;a<4;a++){if(n[a]==null)continue;if(a&&n[a-1]!=null&&n[a]<=n[a-1])out.push(c.name+' order '+nm(n[a-1])+nm(n[a]));for(let b=a+1;b<4;b++){const d=n[b]-n[a];if(d===1||d===13||(d<=2&&n[a]<52))out.push(`${c.name}: ${nm(n[a])}-${nm(n[b])} =${d}`)}}
 const mv=n.map((x,k)=>q[k]-x);const big=mv.slice(1).filter(x=>Math.abs(x)>5);if(big.length)out.push(`${c.name}> leaps ${mv}`)});
 const moved=p.chords.map((c,i)=>c.notes.filter((x,k)=>x!==p.chords[(i+1)%p.chords.length].notes[k]).length);
 console.log(p.id,p.length.toFixed(1)+'s','moves',moved.join(' '),'|',p.chords.map(c=>c.name).join(' '));out.forEach(o=>console.log('   ',o))}
