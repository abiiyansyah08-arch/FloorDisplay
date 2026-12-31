// Membaca file Excel. Tiap jenis file diringkas dan disimpan sendiri, jadi bisa di-upload satu per satu.
function sheetRows(X,buf){
 const ws=Object.values(X.read(buf,{cellDates:true}).Sheets)[0];
 // sebagian ekspor salah menulis ukuran sheet, jadi dihitung ulang
 let R=0,C=0;for(const k in ws){if(k[0]==='!')continue;const c=X.utils.decode_cell(k);R=Math.max(R,c.r);C=Math.max(C,c.c)}
 ws['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:R,c:C}});
 return X.utils.sheet_to_json(ws,{header:1,defval:null});
}
function table(rows){
 const h=rows.findIndex(r=>r.includes('Item Code')||r.includes('Item No'));
 if(h<0)throw Error('Ada file yang formatnya tidak dikenali');
 return{cols:rows[h],data:rows.slice(h+1).map(r=>Object.fromEntries(rows[h].map((c,i)=>[c,r[i]])))};
}
const num=v=>Number(v)||0,code=v=>v==null?'':String(v).trim().padStart(10,'0');
// satu file -> {jenis: data ringkas}
function extract(t){
 if(t.cols.includes('Type Brand Description'))return{margin:t.data.filter(m=>m['Item Code']!=null).map(m=>[code(m['Item Code']),m['Item Name'],m['Item Master Brand'],m['Category Description'],m['Function'],m['Type Brand Description']||'Lainnya',num(m['Base Sales Qty']),num(m['Sales Exclude Tax']),num(m['Gross Margin (Percentage)'])])};
 if(t.cols.includes('Stock On Hand'))return{rep:t.data.filter(r=>r['Is Posted Replenishment']==='Yes').map(r=>[code(r['Item No']),num(r['Stock On Hand'])])};
 if(t.cols.includes('Amount Exclude Sales')){
  const bulan={};
  for(const r of t.data){
   if(!r['Receipt date'])continue;
   const x=new Date(+new Date(r['Receipt date'])+43200000),j='sales:'+x.toISOString().slice(0,7);
   const o=bulan[j]=bulan[j]||{},k=code(r['Item No']),c=r['Category']||'',d=x.getUTCDate(),id=k+'|'+c+'|'+d;
   (o[id]=o[id]||[k,c,d,0])[3]+=num(r['Amount Exclude Sales']);
  }
  for(const j in bulan)bulan[j]=Object.values(bulan[j]).map(v=>[v[0],v[1],v[2],Math.round(v[3]*100)/100]);
  return bulan;
 }
 throw Error('Ada file yang formatnya tidak dikenali');
}
const months=S=>Object.keys(S).filter(k=>k.startsWith('sales:')).sort();
const before=j=>{const[y,m]=j.slice(6).split('-').map(Number);return 'sales:'+new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7)};
// daftar file yang masih kurang
function missing(S){
 const out=[],m=months(S);
 if(!S.margin)out.push('file margin');
 if(!S.rep)out.push('file replenishment');
 if(!m.length)out.push('2 file penjualan');
 else if(!S[before(m[m.length-1])])out.push('penjualan bulan '+before(m[m.length-1]).slice(6));
 return out;
}
function build(S){
 const kurang=missing(S);if(kurang.length)throw Error('Masih kurang: '+kurang.join(', '));
 const last=months(S).pop(),cur=S[last],prev=S[before(last)];
 const cut=cur.reduce((a,r)=>Math.max(a,r[2]),0),same=prev.filter(r=>r[2]<=cut);
 const sum=l=>l.reduce((o,r)=>(o[r[0]]=(o[r[0]]||0)+r[3],o),{});
 const A=sum(same),B=sum(prev),Cn=sum(cur);
 // total sales per category (semua item), untuk denah
 const dept={};
 [same,prev,cur].forEach((l,i)=>l.forEach(r=>{(dept[r[1]]=dept[r[1]]||[0,0,0])[i]+=r[3]}));
 for(const k in dept)dept[k]=dept[k].map(Math.round);
 const R=new Map(S.rep);
 const items=[];
 for(const[k,nama,brand,category,fn,tipe,q,s,g]of S.margin){
  const h=R.get(k);
  if(h===undefined||q<=0||s<=0||g<=0||g>1||h<=0)continue;
  const mg=Math.round(g*1000)/10;
  items.push({kode:k,nama,brand,tipe,category,function:fn,saran:mg>=35&&h>=10,
   margin:mg,stok:h,potensi:Math.round(h*s/q*g),nov:Math.round(A[k]||0),novfull:Math.round(B[k]||0),des:Math.round(Cn[k]||0)});
 }
 return{items,info:{hari:cut,bulan:[before(last).slice(6),last.slice(6)],dept}};
}
if(typeof module!=='undefined')module.exports={sheetRows,table,extract,missing,build};
