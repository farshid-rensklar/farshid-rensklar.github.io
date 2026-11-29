/* JustDry – lille ZIP-pakker (uden komprimering) til backup af bilag. JDZIP.make([{name, data:Uint8Array}]) → Blob */
(function(){
  const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
  const crc=d=>{let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=T[(c^d[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
  function dosTime(d){return {t:(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),d:((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()}}
  function make(files){
    const enc=new TextEncoder(),parts=[],central=[];let off=0;const now=dosTime(new Date());const used=new Set();
    for(const f of files){
      let name=f.name;for(let i=2;used.has(name);i++)name=f.name.replace(/(\.[^.]*)?$/,m=>'-'+i+m);used.add(name);
      const nm=enc.encode(name),data=f.data instanceof Uint8Array?f.data:new Uint8Array(f.data),c=crc(data);
      const h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
      h.setUint16(10,now.t,true);h.setUint16(12,now.d,true);h.setUint32(14,c,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
      h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
      parts.push(h.buffer,nm,data);
      const ch=new DataView(new ArrayBuffer(46));
      ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);
      ch.setUint16(12,now.t,true);ch.setUint16(14,now.d,true);ch.setUint32(16,c,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);
      ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
      central.push(ch.buffer,nm);
      off+=30+nm.length+data.length;
    }
    const csize=central.reduce((a,b)=>a+(b.byteLength??b.length),0);
    const e=new DataView(new ArrayBuffer(22));
    e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csize,true);e.setUint32(16,off,true);
    return new Blob([...parts,...central,e.buffer],{type:'application/zip'});
  }
  window.JDZIP={make,crc};
})();
