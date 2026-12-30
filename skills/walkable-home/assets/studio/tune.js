// Turns the numbers a script offers until the piece agrees with its photos (scripts/match.mjs --tune, and "From a photo" in the page). The script says: const { arm, seat } = kit.tune({ arm: [14, 8, 24], seat: [100, 90, 110] }), which reads: now, at least, at most.
// For every number it looks how the edges of the piece move in the photos when that number changes a little, and then moves all of them (and the cameras) together to where the sum of all distances is smallest (fit.js, follow). First the outlines alone, from far; then also the lines inside.
// A number the photos say nothing about stays what the script said: from the front nobody sees how deep a sofa is. More photos from other sides settle that.
import { stand, follow } from './fit.js';
import { kit, written } from './kit.js';
import { body } from './form.js';
/* the numbers that were found, written into the text of the script */
export function writeIn(text,values) { const lost=[]; for (const k in values) { const re=new RegExp(`(\\b${k.replace(/\$/g,'\\$')}\\s*:\\s*\\[\\s*)-?[\\d.]+`); if (re.test(text)) text=text.replace(re,(_,a)=>a+values[k]); else lost.push(k); } return {text,lost}; }
export function tuned({make:draw,size,item={},views,free,up=free?null:0,exact=!free&&size,seconds=40,series}) {
  const knobs={}, make=v=>written(draw,size,item,{...kit,tune:o=>Object.fromEntries(Object.entries(o).map(([k,r])=>{ if (!Array.isArray(r)) return [k,r]; knobs[k]??={now:r[0],lo:r[1]??r[0]*.7,hi:r[2]??r[0]*1.4}; return [k,v?.[k]??r[0]]; }))}); try { make(); } catch (e) { return {say:`The script fails: ${e.message}`}; }
  const K=Object.keys(knobs), n=K.length; if (!n) return {say:'The script offers no numbers to turn. Give it some: const { arm } = kit.tune({ arm: [14, 8, 24] }), which reads: now, at least, at most.'};
  const R=K.map(k=>knobs[k].hi-knobs[k].lo||1), val=x=>Object.fromEntries(K.map((k,i)=>[k,knobs[k].lo+x[i]*R[i]])), shape=x=>{ try { return body({...make(val(x)),exact},true); } catch { return null; } }, x0=K.map((k,i)=>(knobs[k].now-knobs[k].lo)/R[i]), end=Date.now()+seconds*1e3;
  const at=dots=>views.map(v=>stand(v.mask,v.count,v.W,v.H,{free,up,dots})), T0=at(130), T=at(220), full=T0.map((t,i)=>t.full(t.start(views[i].c)));
  const start=T.map((t,i)=>t.start(full[i])), before=follow({T,cams:start,body:shape(x0),cap:9,lw:.3,rounds:6}); // the piece as it was, with the best cameras for it: what comes out has to beat that
  let r=follow({T:T0,cams:T0.map((t,i)=>t.start(full[i])),shape,x0,hold:.25,cap:26,lw:.15,rounds:10,series,end}); r&&=follow({T,cams:T.map((t,i)=>t.start(T0[i].full(r.cams[i]))),shape,x0,x:r.x,hold:.12,cap:9,lw:.3,rounds:12,series,end}); const pct=q=>q===null?'?':Math.round(q*100)+'%', line=(a,b,f)=>`${a.map(f).join(' ')} -> ${b.map(f).join(' ')}`;
  if (!r||!before) return {say:'Not tuned: the piece cannot be laid over the photos from where it stands now.'};
  // written back with as many digits as make sense
  const v=val(r.x); for (const [i,k] of K.entries()) v[k]=+v[k].toFixed(Math.max(0,Math.ceil(-Math.log10(R[i]/150)))); const good=r.cost<before.cost-.03*T.length, words=`outline ${line(before.looks,r.looks,o=>pct(o.overlap))}`;
  if (!good) return {say:`Tuned: the numbers are already the best ones within their limits (${words}). What still differs is not a matter of these numbers: look at the sheet, something is missing or built in another way.`};
  const edge=K.filter((k,i)=>r.x[i]<.01||r.x[i]>.99), blind=K.filter((k,i)=>r.tell[i]<.5);
  return {rec:{...make(v),exact},values:v,cams:r.cams.map((c,i)=>T[i].full(c)),say:`Tuned: ${words}. ${K.filter(k=>v[k]!==knobs[k].now).map(k=>`${k} ${+knobs[k].now.toFixed(3)} -> ${v[k]}`).join(', ')}.${r.late?'\n  Stopped after '+seconds+' seconds. Another round may still find more.':''}${edge.length?`\n  At their limit: ${edge.join(', ')}. Either the limit is too tight, or something else is wrong there.`:''}${blind.length?`\n  Not settled by these photos, because other values fit nearly as well: ${blind.join(', ')}. Look at these places on the sheet and decide by eye, or give a photo from another side.`:''}`}; }
