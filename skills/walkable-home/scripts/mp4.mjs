// Puts pictures that are already H.264 (or another codec) into an MP4 file, so a film needs no program beside the browser. One picture track, no sound.
const n=(v,b)=>{ const o=Buffer.alloc(b); if (v) o.writeUIntBE(v,0,b); return o; }, box=(t,...p)=>{ const d=Buffer.concat(p.flat()); return Buffer.concat([n(d.length+8,4),Buffer.from(t,'latin1'),d]); }, full=(t,v,f,...p)=>box(t,n(v,1),n(f,3),...p), ONE=[65536,0,0,0,65536,0,0,0,1073741824].map(v=>n(v,4));
/* frames: [{data: Buffer, key: true|false}], description: what the encoder says about itself (avcC), codec: 'avc1' | 'vp09' */
export function mp4({w,h,fps,frames,description,codec='avc1',color}) { const scale=fps*512, len=512*frames.length, ms=Math.round(frames.length/fps*1000), C=color||{};
  const ids={bt709:1,smpte170m:6,bt470bg:5,'iec61966-2-1':13,rgb:0}, colr=box('colr',Buffer.from('nclx'),n(ids[C.primaries]??1,2),n(ids[C.transfer]??1,2),n(ids[C.matrix]??1,2),n(C.fullRange?128:0,1));
  const entry=box(codec,n(0,6),n(1,2),n(0,16),n(w,2),n(h,2),n(0x480000,4),n(0x480000,4),n(0,4),n(1,2),n(0,32),n(24,2),n(65535,2),box(codec==='avc1'?'avcC':'vpcC',description),colr);
  const head=box('ftyp',Buffer.from('isom'),n(512,4),Buffer.from('isomiso2'+codec+'mp41')), keys=frames.flatMap((f,i)=>f.key?[n(i+1,4)]:[]);
  const moov=at=>box('moov',full('mvhd',0,0,n(0,8),n(1000,4),n(ms,4),n(65536,4),n(256,2),n(0,10),...ONE,n(0,24),n(2,4)),
    box('trak',full('tkhd',0,3,n(0,8),n(1,4),n(0,4),n(ms,4),n(0,8),n(0,8),...ONE,n(w*65536,4),n(h*65536,4)),
      box('mdia',full('mdhd',0,0,n(0,8),n(scale,4),n(len,4),n(0x55c4,2),n(0,2)),full('hdlr',0,0,n(0,4),Buffer.from('vide'),n(0,12),Buffer.from('film\0')),
        box('minf',full('vmhd',0,1,n(0,8)),box('dinf',full('dref',0,0,n(1,4),full('url ',0,1))),
          box('stbl',full('stsd',0,0,n(1,4),entry),full('stts',0,0,n(1,4),n(frames.length,4),n(512,4)),full('stss',0,0,n(keys.length,4),...keys),full('stsc',0,0,n(1,4),n(1,4),n(frames.length,4),n(1,4)),full('stsz',0,0,n(0,4),n(frames.length,4),...frames.map(f=>n(f.data.length,4))),full('stco',0,0,n(1,4),n(at,4)))))));
  const size=moov(0).length; return Buffer.concat([head,moov(head.length+size+8),box('mdat',...frames.map(f=>f.data))]); }
