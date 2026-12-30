const sb=supabase.createClient('https://aidhaxobfykxdubyfery.supabase.co','sb_publishable_oB4YtWJKMja0Gfn5pqoywA_NOYo3EKj');
const $=i=>document.getElementById(i),n=v=>Number(v).toLocaleString('id-ID');
const e=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const say=t=>$('msg').textContent=t;
let SEC,D=[],editor=false,lim=50,info={},cur='',openC='';
async function all(table){
 let out=[];
 for(let i=0;;i+=1000){const{data,error}=await sb.from(table).select('*').order('kode').range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out}
}
async function load(){
 try{
  const{data:{session}}=await sb.auth.getSession();
  editor=!!session&&(await sb.rpc('fd_is_editor')).data===true;
  $('login').hidden=!!session;
  document.querySelectorAll('.ed').forEach(x=>x.hidden=!editor);
  if(session&&!editor){say('Akun ini belum terdaftar sebagai editor.');await sb.auth.signOut();$('login').hidden=false}
  const items=await all('fd_items');
  const M=new Map(editor?(await all('fd_metrics')).map(m=>[m.kode,m]):[]);
  info=editor?(await sb.from('fd_meta').select('info').maybeSingle()).data?.info||{}:{};
  D=items.map(i=>({...i,...M.get(i.kode),m:M.has(i.kode)}));
  $('who').textContent=editor?session.user.email:'';
  $('c').innerHTML='<option value="">Semua category</option>'+[...new Set(D.map(r=>r.category))].sort().map(x=>`<option>${e(x)}</option>`).join('');
  say(D.length?(editor&&info.hari?'Penjualan dibandingkan sampai tanggal '+info.hari+'.':''):'Belum ada data. Editor perlu upload 4 file Excel.');
  draw();
 }catch(x){say('Gagal memuat: '+x.message)}
}
const theme=r=>r.category+' / '+r.function;
const gr=r=>{const a=+r[$('pr').value];return a>0?(r.des-a)/a*100:null};
const status=r=>{const a=+r[$('pr').value],b=+r.des;return !a&&!b?'n':a<=0&&b>0?'b':b>=a?'p':'m'};
function draw(){
 const q=$('q').value.toLowerCase(),c=$('c').value,f=$('fd').value;
 let l=D.filter(r=>(editor?r.m&&r.margin>=+$('mm').value&&r.stok>=+$('ms').value&&(!$('gs').value||status(r)===$('gs').value):r.saran)
  &&(!c||r.category===c)&&(!f||+r.floor===+f)&&[r.kode,r.nama,r.brand,r.lokasi].join(' ').toLowerCase().includes(q));
 const pot=a=>a.reduce((s,r)=>s+(editor?+r.potensi:0),0);
 const G={},C={};l.forEach(r=>{(G[theme(r)]=G[theme(r)]||[]).push(r);(C[r.category]=C[r.category]||[]).push(r)});
 const cats=Object.keys(C).sort((a,b)=>pot(C[b])-pot(C[a])||a.localeCompare(b));
 const of=k=>Object.keys(G).filter(t=>G[t][0].category===k).sort((a,b)=>pot(G[b])-pot(G[a])||a.localeCompare(b));
 if(c)openC=c;
 if(q&&!G[cur]&&cats.length){openC=cats[0];cur=of(openC)[0]}
 if(!G[cur])cur='';
 const growth=a=>{if(!editor)return'';const x=a.reduce((s,r)=>s+ +r[$('pr').value],0),y=a.reduce((s,r)=>s+ +r.des,0);if(x<=0)return'';const g=Math.round((y-x)/x*1000)/10;return`<span class="${g<0?'neg':'pos'}">${g>0?'+':''}${n(g)}%</span>`};
 const sec=$('sec')||SEC;SEC=sec;
 $('nav').innerHTML=cats.map(k=>`<button data-c="${e(k)}" aria-expanded="${k===openC}"><span>${e(k)}</span><span>${C[k].length} ${growth(C[k])}</span></button>`+(k!==openC?'':of(k).map(t=>`<button class="fn" data-t="${e(t)}" aria-expanded="${t===cur}"><span>${e(G[t][0].function)}</span><span>${G[t].length} ${growth(G[t])}</span></button>`+(t===cur?'<div id="slot"></div>':'')).join(''))).join('');
 ($('slot')||$('store')).appendChild(sec);
 $('sum').textContent=n(l.length)+' item dalam '+Object.keys(G).length+' tema, '+n(l.filter(r=>r.floor).length)+' sudah floor display';
 l=G[cur]||[];
 $('hd').textContent=cur?'Tema: '+cur:'Tidak ada item yang cocok';
 $('hs').innerHTML=n(l.length)+' item, '+n(l.filter(r=>r.floor).length)+' sudah floor display'+(editor&&l.length?', potensi margin Rp '+n(pot(l))+', growth '+(growth(l)||'-'):'');
 const o=$('so').value;
 l.sort((a,b)=>{if(!editor)return theme(a).localeCompare(theme(b));if(o!=='up'&&o!=='dn')return b[o]-a[o];const x=gr(a),y=gr(b);return x===null?1:y===null?-1:o==='up'?y-x:x-y});
 $('th').innerHTML='<tr><th>Item</th>'+(editor?'<th>Margin</th><th>Stok</th><th>Potensi margin</th><th>Sales lalu</th><th>Sales ini</th><th>Growth</th>':'')+'<th>Floor display</th><th>No lokasi</th></tr>';
 $('tb').innerHTML=l.slice(0,lim).map(r=>{
  const g=editor?gr(r):null,d=editor?'':'disabled';
  return `<tr><td>${e(r.nama)}<small>${e(r.kode)}, ${e(r.brand)}</small></td>`+
  (editor?`<td><span class="tag">${n(r.margin)}%</span></td><td>${n(r.stok)}</td><td>${n(r.potensi)}</td><td>${n(r[$('pr').value])}</td><td>${n(r.des)}</td><td class="${g<0?'neg':'pos'}">${g===null?(r.des>0?'Baru':'-'):n(Math.round(g*10)/10)+'%'}</td>`:'')+
  `<td><input type="checkbox" data-k="${e(r.kode)}" aria-label="Floor display" ${r.floor?'checked':''} ${d}></td><td><input data-k="${e(r.kode)}" aria-label="No lokasi" size="10" maxlength="30" value="${e(r.lokasi)}" ${d}></td></tr>`}).join('');
 $('more').hidden=l.length<=lim;
}
document.querySelector('main').addEventListener('input',v=>{if(!v.target.dataset.k&&!['up','em','pw'].includes(v.target.id)){lim=50;draw()}});
$('nav').onclick=v=>{const b=v.target.closest('button');if(!b)return;const{c,t}=b.dataset;
 if(c!==undefined){openC=openC===c?'':c;cur=''}else cur=cur===t?'':t;
 if(c!==undefined&&$('c').value)$('c').value='';
 lim=50;draw()};
$('more').onclick=()=>{lim+=100;draw()};
$('tb').onchange=async v=>{
 const i=v.target,r=D.find(x=>x.kode===i.dataset.k);
 const p=i.type==='checkbox'?{floor:i.checked}:{lokasi:i.value.trim()};
 say('Menyimpan…');
 const{data,error}=await sb.from('fd_items').update(p).eq('kode',r.kode).select('kode');
 if(error||!data.length)return say('Gagal menyimpan '+r.kode+'. Coba masuk ulang.');
 Object.assign(r,p);say('Tersimpan.');
};
$('login').onsubmit=async v=>{v.preventDefault();const{error}=await sb.auth.signInWithPassword({email:$('em').value,password:$('pw').value});if(error)return say('Email atau password salah.');$('pw').value='';load()};
$('out').onclick=async()=>{await sb.auth.signOut();load()};
$('up').onchange=async()=>{
 try{
  say('Membaca file…');
  const tables=[];for(const f of $('up').files)tables.push(table(sheetRows(XLSX,await f.arrayBuffer())));
  const{items,info}=build(tables);
  if(!items.length)throw Error('Tidak ada item yang cocok di file ini');
  say('Mengunggah '+items.length+' item…');
  const{error}=await sb.rpc('fd_import',{items,info});
  if(error)throw error;
  await load();say('Upload selesai: '+items.length+' item.');
 }catch(x){say('Upload gagal: '+x.message)}
 $('up').value='';
};
load();
