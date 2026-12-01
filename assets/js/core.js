/* Pure navigation and data utilities. Shared by browser and Node tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GISCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const props=f=>f.properties;
  const thresholds=base=>({village:Math.max(4,Math.min(15,base+1)),school:Math.max(6,Math.min(17,base+3)),detail:Math.max(8,Math.min(19,base+5))});
  const levelAt=(z,t)=>z<t.village?0:z<t.school?1:2;
  function inRing(x,y,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;}return inside;}
  function contains(f,lng,lat){const g=f.geometry;const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];return polys.some(p=>inRing(lng,lat,p[0])&&!p.slice(1).some(r=>inRing(lng,lat,r)));}
  function findContaining(fs,lng,lat){return fs.find(f=>contains(f,lng,lat))||null;}
  function validate(d,v,s){const k=new Map();const kids=new Set();for(const f of d){const p=props(f);if(!p.kecamatan_id||!p.kecamatan_nama||k.has(p.kecamatan_id))throw Error('ID kecamatan kosong/duplikat');k.set(p.kecamatan_id,p);}
    for(const f of v){const p=props(f),parent=k.get(p.kecamatan_id);if(!p.kelurahan_id||!p.kelurahan_nama||kids.has(p.kelurahan_id)||!parent||parent.kecamatan_nama!==p.kecamatan_nama||!p.kelurahan_id.startsWith(p.kecamatan_id+'.'))throw Error('Relasi kelurahan tidak valid: '+p.kelurahan_id);kids.add(p.kelurahan_id);}
    const ids=new Set();for(const f of s){const p=props(f);if(!p.npsn||ids.has(p.npsn)||!kids.has(p.kelurahan_id)||!p.nama_sekolah||f.geometry.type!=='Point')throw Error('Data sekolah tidak valid: '+p.npsn);ids.add(p.npsn);}return true;}
  function filterSchools(fs,jenjang='',status=''){return fs.filter(f=>(!jenjang||props(f).jenjang===jenjang)&&(!status||props(f).status_sekolah===status));}
  function searchSchools(fs,q){q=String(q).trim().toLocaleLowerCase('id');return q?fs.filter(f=>String(props(f).npsn).includes(q)||props(f).nama_sekolah.toLocaleLowerCase('id').includes(q)):[];}
  function clusterPoints(fs,project,size=48){const cells=new Map();for(const f of fs){const p=project(f),key=Math.floor(p.x/size)+':'+Math.floor(p.y/size);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(f);}return [...cells.values()];}
  function validateSchools(d,v,s){validate(d,v,s);const ids=new Set(),byId=new Map(v.map(f=>[props(f).kelurahan_id,f]));for(const f of s){const p=props(f),parent=byId.get(p.kelurahan_id),[x,y]=f.geometry.coordinates;if(typeof p.npsn!=='string'||!/^\d{8}$/.test(p.npsn)||ids.has(p.npsn)||!Number.isFinite(x)||!Number.isFinite(y)||!['SD','SMP'].includes(p.jenjang)||!['Negeri','Swasta'].includes(p.status_sekolah)||!parent||props(parent).kecamatan_id!==p.kecamatan_id||props(parent).kelurahan_nama!==p.kelurahan_nama||props(parent).kecamatan_nama!==p.kecamatan_nama||!contains(parent,x,y))throw Error('Sekolah tidak valid: '+p.npsn);ids.add(p.npsn);}return true;}
  return {thresholds,levelAt,contains,findContaining,validate,validateSchools,filterSchools,searchSchools,clusterPoints};
});
