self.onmessage=async()=>{
 try{
 const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 const inflate=async blobs=>new Uint8Array(await new Response(new Blob(blobs).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const fetchFile=async name=>{const r=await fetch(name);if(!r.ok)throw Error('HTTP '+r.status+' '+name);return r};
 const apply=(base,delta,length)=>{const target=new Uint8Array(length),view=new DataView(delta.buffer,delta.byteOffset,delta.byteLength);let i=0,pos=0;
 while(i<delta.length){const op=delta[i++];let start,n;if(op===0){start=view.getUint32(i,true);n=view.getUint32(i+4,true);i+=8;if(start+n>base.length||pos+n>target.length)throw Error('Invalid copy');target.set(base.subarray(start,start+n),pos)}else if(op===1){n=view.getUint32(i,true);i+=4;if(i+n>delta.length||pos+n>target.length)throw Error('Invalid addition');target.set(delta.subarray(i,i+n),pos);i+=n}else throw Error('Invalid opcode');pos+=n}
 if(pos!==target.length)throw Error('Invalid length');return target};
 const oldHash='028b964d5d3d7728516ad4d2e6b5046421909f563b676194237d718bafd50edc';
 let old;
 try{const cache=await caches.open('japan-adventure-release-1.9');const r=await cache.match(new URL('verified-game-1.9.html',location.href));if(r){const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length===71876655&&await digest(bytes)===oldHash)old=bytes}}catch(e){}
 if(!old){const names=['game-1.1.gz.part0','game-1.1.gz.part1','game-1.1.gz.part2','patch-1.9.b64'];const parts=await Promise.all(names.map(async name=>{const r=await fetchFile(name);return name.endsWith('.b64')?Uint8Array.from(atob(await r.text()),c=>c.charCodeAt(0)):await r.blob()}));
 const [base,delta]=await Promise.all([inflate(parts.slice(0,3)),inflate(parts.slice(3))]);
 if(base.length!==69748320||await digest(base)!=='171ef1018a82f65c24eff7478ab5b0f40797627d8a8e320a2d46ceab91be0deb')throw Error('Invalid base');
 old=apply(base,delta,71876655);if(await digest(old)!==oldHash)throw Error('Invalid old game')}
 self.postMessage({progress:1});
 const names=["monster-1.9.1.b64.part0", "monster-1.9.1.b64.part1", "monster-1.9.1.b64.part2", "monster-1.9.1.b64.part3", "monster-1.9.1.b64.part4", "monster-1.9.1.b64.part5", "monster-1.9.1.b64.part6"];
 const chunks=await Promise.all(names.map(async n=>{const r=await fetchFile(n);const s=await r.text();self.postMessage({progress:1});return s}));
 const delta=await inflate([Uint8Array.from(atob(chunks.join('')),c=>c.charCodeAt(0))]);
 const target=apply(old,delta,72791101);if(await digest(target)!=='5bd002333e331c8cc8064661b73cdd8b9f5233619c16c2311218ee53c2ff7c97')throw Error('Invalid game');
 const blob=new Blob([target],{type:'text/html;charset=utf-8'});
 try{const cache=await caches.open('japan-adventure-release-1.9.1');await cache.put(new URL('verified-game-1.9.1.html',location.href),new Response(blob))}catch(e){}
 self.postMessage({blob});
 }catch(e){self.postMessage({error:String(e)})}
};