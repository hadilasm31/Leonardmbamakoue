/* Bibliothèque : SHA-256 synchrone et générateur de code QR (sans dépendance externe). */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
function today(){return M.iso(new Date())}
function uidn(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function nz(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function tchips(t){return '<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'}
function chips(act,cur,arr){return '<div class="chips">'+arr.map(function(x){return '<button class="chip" data-a="'+act+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'}
function csvOut(name,rows){M.dl(name,'\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c==null?'':c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n'),'text/csv')}
function saveBlob(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}
/* =====================================================================
   1. SHA-256 (synchrone) + générateur de code QR
   ===================================================================== */
function sha256(msg){
  var K=[],H=[],pr=[],n=2,i,j;
  while(pr.length<64){var ok=true;for(j=0;j<pr.length;j++)if(n%pr[j]===0){ok=false;break}if(ok)pr.push(n);n++}
  for(i=0;i<64;i++)K[i]=Math.floor((Math.cbrt(pr[i])%1)*4294967296)>>>0;
  for(i=0;i<8;i++)H[i]=Math.floor((Math.sqrt(pr[i])%1)*4294967296)>>>0;
  var b=Array.from(new TextEncoder().encode(msg)),l=b.length;b.push(0x80);while(b.length%64!==56)b.push(0);
  var hi=Math.floor(l*8/4294967296),lo=(l*8)>>>0;[hi,lo].forEach(function(v){b.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255)});
  var w=new Array(64);
  for(var o=0;o<b.length;o+=64){
    for(i=0;i<16;i++)w[i]=((b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3])>>>0;
    for(i=16;i<64;i++){var a=w[i-15],c=w[i-2],s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3),s1=((c>>>17)|(c<<15))^((c>>>19)|(c<<13))^(c>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
    var h=H.slice(),t1,t2;
    for(i=0;i<64;i++){var e=h[4],S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)),ch=(e&h[5])^(~e&h[6]);t1=(h[7]+S1+ch+K[i]+w[i])>>>0;
      var A=h[0],S0=((A>>>2)|(A<<30))^((A>>>13)|(A<<19))^((A>>>22)|(A<<10)),mj=(A&h[1])^(A&h[2])^(h[1]&h[2]);t2=(S0+mj)>>>0;
      h=[(t1+t2)>>>0,h[0],h[1],h[2],(h[3]+t1)>>>0,h[4],h[5],h[6]]}
    for(i=0;i<8;i++)H[i]=(H[i]+h[i])>>>0;
  }
  return H.map(function(v){return ('00000000'+v.toString(16)).slice(-8)}).join('');
}

/* --- QR (modèle 2, mode octets, niveaux de correction M puis L, versions 1 à 10) --- */
var QECC={M:[10,16,26,18,24,16,18,22,22,26],L:[7,10,15,20,26,18,20,24,30,18]},QBLK={M:[1,1,1,2,2,4,4,4,5,5],L:[1,1,1,1,1,2,2,2,2,4]},QFMT={M:0,L:1};
function qrRaw(v){var r=(16*v+128)*v+64;if(v>=2){var na=Math.floor(v/7)+2;r-=(25*na-10)*na-55;if(v>=7)r-=36}return r}
function qrGen(deg){var r=[],i,j;for(i=0;i<deg-1;i++)r.push(0);r.push(1);var root=1;
  for(i=0;i<deg;i++){for(j=0;j<r.length;j++){r[j]=gfm(r[j],root);if(j+1<r.length)r[j]^=r[j+1]}root=gfm(root,2)}return r}
function gfm(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z}
function qrRs(data,gen){var r=gen.map(function(){return 0});data.forEach(function(b){var f=b^r.shift();r.push(0);gen.forEach(function(c,i){r[i]^=gfm(c,f)})});return r}
function qrMatrix(text){
  var data=Array.from(new TextEncoder().encode(text)),ecl,ver,i,j;
  outer:for(var li=0;li<2;li++){ecl=li?'L':'M';for(ver=1;ver<=10;ver++){var dc=Math.floor(qrRaw(ver)/8)-QECC[ecl][ver-1]*QBLK[ecl][ver-1];if(4+(ver<10?8:16)+data.length*8<=dc*8)break outer}ecl=null}
  if(!ecl)return null;
  var dcw=Math.floor(qrRaw(ver)/8)-QECC[ecl][ver-1]*QBLK[ecl][ver-1],bits=[];
  var put=function(v,n){for(var k=n-1;k>=0;k--)bits.push((v>>>k)&1)};
  put(4,4);put(data.length,ver<10?8:16);data.forEach(function(b){put(b,8)});
  put(0,Math.min(4,dcw*8-bits.length));while(bits.length%8)bits.push(0);
  var cw=[];for(i=0;i<bits.length;i+=8){var by=0;for(j=0;j<8;j++)by=(by<<1)|bits[i+j];cw.push(by)}
  for(var pad=0xEC;cw.length<dcw;pad^=0xEC^0x11)cw.push(pad);
  var nb=QBLK[ecl][ver-1],eb=QECC[ecl][ver-1],rawc=Math.floor(qrRaw(ver)/8),ns=nb-rawc%nb,sl=Math.floor(rawc/nb),gen=qrGen(eb),blocks=[],k=0;
  for(i=0;i<nb;i++){var dat=cw.slice(k,k+sl-eb+(i<ns?0:1));k+=dat.length;var ec=qrRs(dat,gen);if(i<ns)dat.push(0);blocks.push(dat.concat(ec))}
  var fin=[];for(i=0;i<blocks[0].length;i++)blocks.forEach(function(bl,jj){if(i!==sl-eb||jj>=ns)fin.push(bl[i])});
  var size=ver*4+17,mod=[],fn=[];for(i=0;i<size;i++){mod.push(new Array(size).fill(false));fn.push(new Array(size).fill(false))}
  var setF=function(x,y,d){mod[y][x]=d;fn[y][x]=true};
  for(i=0;i<size;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
  var finder=function(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)setF(x,y,d!==2&&d!==4)}};
  finder(3,3);finder(size-4,3);finder(3,size-4);
  var ap=[];if(ver>1){var na=Math.floor(ver/7)+2,step=ver===32?26:Math.ceil((ver*4+4)/(na*2-2))*2;ap=[6];for(var pos=size-7;ap.length<na;pos-=step)ap.splice(1,0,pos)}
  ap.forEach(function(ax,a){ap.forEach(function(ay,b){if((a===0&&b===0)||(a===0&&b===ap.length-1)||(a===ap.length-1&&b===0))return;for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)setF(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)})});
  var fmt=function(mask){var d=(QFMT[ecl]<<3)|mask,r=d;for(var q=0;q<10;q++)r=(r<<1)^((r>>>9)*0x537);var bt=((d<<10)|r)^0x5412,g=function(q){return ((bt>>>q)&1)!==0};
    for(var q=0;q<=5;q++)setF(8,q,g(q));setF(8,7,g(6));setF(8,8,g(7));setF(7,8,g(8));for(q=9;q<15;q++)setF(14-q,8,g(q));
    for(q=0;q<8;q++)setF(size-1-q,8,g(q));for(q=8;q<15;q++)setF(8,size-15+q,g(q));setF(8,size-8,true)};
  fmt(0);
  if(ver>=7){var rem=ver;for(i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1F25);var vb=(ver<<12)|rem;for(i=0;i<18;i++){var bt=((vb>>>i)&1)!==0,a=size-11+i%3,b=Math.floor(i/3);setF(a,b,bt);setF(b,a,bt)}}
  var idx=0;for(var right=size-1;right>=1;right-=2){if(right===6)right=5;for(var vert=0;vert<size;vert++)for(j=0;j<2;j++){var x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!fn[y][x]&&idx<fin.length*8){mod[y][x]=((fin[idx>>>3]>>>(7-(idx&7)))&1)!==0;idx++}}}
  var maskFn=[function(x,y){return (x+y)%2===0},function(x,y){return y%2===0},function(x,y){return x%3===0},function(x,y){return (x+y)%3===0},function(x,y){return (Math.floor(x/3)+Math.floor(y/2))%2===0},function(x,y){return x*y%2+x*y%3===0},function(x,y){return (x*y%2+x*y%3)%2===0},function(x,y){return ((x+y)%2+x*y%3)%2===0}];
  var apply=function(m){for(var y=0;y<size;y++)for(var x=0;x<size;x++)if(!fn[y][x]&&maskFn[m](x,y))mod[y][x]=!mod[y][x]};
  var penalty=function(){var p=0,y,x,run,dark=0;
    for(y=0;y<size;y++){run=1;for(x=1;x<size;x++){if(mod[y][x]===mod[y][x-1]){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
    for(x=0;x<size;x++){run=1;for(y=1;y<size;y++){if(mod[y][x]===mod[y-1][x]){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
    for(y=0;y<size-1;y++)for(x=0;x<size-1;x++)if(mod[y][x]===mod[y][x+1]&&mod[y][x]===mod[y+1][x]&&mod[y][x]===mod[y+1][x+1])p+=3;
    for(y=0;y<size;y++)for(x=0;x<size;x++)if(mod[y][x])dark++;
    p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;return p};
  var best=0,bp=1e9;for(var m=0;m<8;m++){apply(m);fmt(m);var pp=penalty();if(pp<bp){bp=pp;best=m}apply(m)}
  apply(best);fmt(best);return mod;
}
function qrSvg(text){
  var m=qrMatrix(text);if(!m)return '';var n=m.length,q=3,d='';
  m.forEach(function(row,y){row.forEach(function(v,x){if(v)d+='M'+(x+q)+' '+(y+q)+'h1v1h-1z'})});
  return '<svg viewBox="0 0 '+(n+2*q)+' '+(n+2*q)+'" shape-rendering="crispEdges" role="img" aria-label="Code QR de contrôle"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';
}
M.qrMatrix=qrMatrix;M.sha256=sha256;

M.qrSvg=qrSvg;
})();
