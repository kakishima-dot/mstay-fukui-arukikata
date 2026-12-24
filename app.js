{
const JA=window.SITE,E=window.SITE_EN||{},C=window.CHIZU,$=(q,r=document)=>r.querySelector(q);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jst=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'}));
const today=[jst.getFullYear(),String(jst.getMonth()+1).padStart(2,'0'),String(jst.getDate()).padStart(2,'0')].join('-');
let S=JA,Y=JA.宿,L='ja',P='',T;
const H=p=>'#'+P+p;
const PAGES=['top','asa','hiru','yoru','night','kau','miru','nobasu','kisetsu','sugoshikata','kotsu','osusume'];
const michi=q=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('HOTEL M STAY FUKUI 福井市')}&destination=${encodeURIComponent(q)}&travelmode=walking`;

// 緯度経度を案内図の座標に。content の「緯度経度」は Googleマップで場所を長押しして出る数字（緯度, 経度）をそのまま書けます。
const [LA0,LA1,LO0,LO1,KX,KY]=C.geo;
const xy=g=>[(g[1]-LO0)*KX,(LA1-g[0])*KY];
const all=[...S.場所.filter(p=>p.範囲==='歩く'),...S.店];
all.forEach(p=>{if(p.緯度経度){p.位置=xy(p.緯度経度);p.m=Math.hypot(p.位置[0]-C.c[0],p.位置[1]-C.c[1])}});
const mise=new Set(S.店.map(m=>m.id));
// 番号は宿に近い順。同じビルの店が重ならないよう、印だけ少しずらす。
const pins=all.filter(p=>p.位置&&p.位置[0]>0&&p.位置[0]<C.w&&p.位置[1]>0&&p.位置[1]<C.h).sort((a,b)=>a.m-b.m);
pins.forEach((p,i)=>{p.番=i+1;p.印=[...p.位置]});
for(let k=0;k<40;k++)for(const a of pins)for(const b of pins){if(a===b)continue;let dx=a.印[0]-b.印[0],dy=a.印[1]-b.印[1],d=Math.hypot(dx,dy);if(d<25){if(d<.01){dx=Math.cos(a.番);dy=Math.sin(a.番);d=1}const f=(25-d)/2/d;a.印[0]+=dx*f;a.印[1]+=dy*f;b.印[0]-=dx*f;b.印[1]-=dy*f}}
for(const p of pins){const dx=p.印[0]-C.c[0],dy=p.印[1]-C.c[1],d=Math.hypot(dx,dy);if(d<30){const a=d<.01?p.番:Math.atan2(dy,dx);p.印=[C.c[0]+Math.cos(a)*30,C.c[1]+Math.sin(a)*30]}}
const fun=p=>p.m!=null?Math.max(1,Math.ceil(p.m*1.3/75)):p.徒歩分;
const aruki=p=>{const f=fun(p);return f?(f<=1?T.soba:T.aruki(f)):''};
const pageOf=p=>!mise.has(p.id)?'miru':p.使い方.includes('朝')?'asa':p.使い方.includes('昼')?'hiru':p.使い方.includes('夜')?'yoru':p.使い方.some(t=>['2軒目','しめ','はしご'].includes(t))?'night':'kau';
const no=p=>p.番?`<span class="no">${p.番}</span>`:'<span class="no"></span>';
// 「ちがっていた」と知らせるフォーム。content/0-service.js の「知らせ」に送り先を書くと出ます（空なら出しません）。
const FB=JA.サービス.知らせ||{},fbOn=!!FB.送り先||!!FB.デモ;let fbId='',fbSent=false;
const chg=id=>fbOn?`<a class="chg" href="${H('chigau')}" data-fb="${id}">${T.fb.link}</a>`:'';
// 宿の電話。content/7-kotsu.js の「電話」が空のあいだは出しません。「電話の時間」は出られる時間（例：9:00〜21:00）。
const denwa=k=>Y.電話?`<p class="denwa">${T.tel[k]}<a href="tel:${Y.電話.replace(/-/g,'')}">${esc(Y.電話)}</a>${Y.電話の時間?`<span class="small">${T.tel[2]}${esc(Y.電話の時間)}</span>`:''}</p>`:'';
const wait=t=>t?`<p class="wait">${T.kakunin}${esc(t)}</p>`:'';
const voice=id=>S.おすすめ.filter(o=>o.ひとこと&&o.場所id===id).map(o=>`<p class="say">${T.q[0]}${esc(o.ひとこと)}${T.q[1]}<span class="small">${esc(o.担当)} ${esc(o.名前)}</span></p>`).join('');
const tbl=(h,r,c='')=>`<table class="${c}">${h?`<thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead>`:''}<tbody>${r.map(l=>`<tr>${l.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const closed=m=>(m.定休||[]).includes(jst.getDay());
const link=(u,t)=>u?`<a href="${esc(u)}">${t}</a>`:'';

const LABS=[[1046,884,'福井駅','','Fukui Station'],[905,470,'福井城址（県庁）','','Fukui Castle ruins'],[772,640,'中央公園','s','Chuo Park'],[560,712,'大名町電停','s','Daimyomachi tram stop'],[700,950,'西武','s','Seibu'],[1000,1010,'ハピリン','s','Happiring'],[262,470,'片町','v','Katamachi'],[596,860,'フェニックス通り','v s','Phoenix-dori'],[1010,792,'JR・新幹線','s','JR / Shinkansen'],[760,1105,'北の庄城址','s','Kitanosho Castle site']];
const map=(ps,box,o={})=>{const [bx,by,bw,bh]=box.split(' ').map(Number),k=o.yoru?'yoru':'';
const inb=(x,y)=>x>bx+10&&x<bx+bw-10&&y>by+16&&y<by+bh-8;
return `<div class="map ${k}" tabindex="0" role="group" aria-label="${esc(o.yoru?T.mapN:T.map)}"><svg viewBox="${box}">
<path class="pk" d="${C.pk}"/><path class="wa" d="${C.wa}"/><path class="wl" d="${C.wl}"/>
<path class="r" stroke-width="5" d="${C.sml}"/><path class="r" stroke-width="10" d="${C.mid}"/><path class="r" stroke-width="17" d="${C.big}"/><path class="ped" d="${C.ped}"/>
<path class="rail" d="${C.rail}"/><path class="rail2" d="${C.rail}"/><path class="tram" d="${C.tram}"/>
<path class="b" d="${C.b}"/>
<circle class="ring" cx="${C.c[0]}" cy="${C.c[1]}" r="288"/><circle class="ring" cx="${C.c[0]}" cy="${C.c[1]}" r="577"/>
${[[288,T.ring(5)],[577,T.ring(10)]].filter(r=>inb(C.c[0],C.c[1]-r[0]+20)).map(r=>`<text class="rl" x="${C.c[0]}" y="${C.c[1]-r[0]+19}" text-anchor="middle">${r[1]}</text>`).join('')}
<path class="sc" d="M${bx+22} ${by+bh-26}v8h200v-8"/><text class="rl" x="${bx+122}" y="${by+bh-30}" text-anchor="middle">200m</text>
<path class="kita" d="M${bx+bw-34} ${by+56}l-9 0 9-26 9 26z"/><text class="rl" x="${bx+bw-34}" y="${by+74}" text-anchor="middle">${T.kita}</text>
${LABS.filter(l=>inb(l[0],l[1])).map(l=>`<text class="lab ${L==='en'?l[3].replace('v',''):l[3]}" x="${l[0]}" y="${l[1]}">${L==='en'?l[4]:l[2]}</text>`).join('')}
${ps.map(p=>`<a class="${o.yoru?'k-yoru':mise.has(p.id)?'k-mise':'k-miru'}" href="${H(pageOf(p))}" data-to="b-${p.id}" aria-label="${p.番} ${esc(p.名前)}"><circle cx="${p.印[0].toFixed(1)}" cy="${p.印[1].toFixed(1)}" r="12"/><text x="${p.印[0].toFixed(1)}" y="${(p.印[1]+4.8).toFixed(1)}">${p.番}</text></a>`).join('')}
<circle class="yado" cx="${C.c[0]}" cy="${C.c[1]}" r="15"/><text class="yt" x="${C.c[0]}" y="${C.c[1]+6}" text-anchor="middle">${T.yado}</text>
<text class="yl" x="${C.c[0]}" y="${C.c[1]-24}" text-anchor="middle">M STAY FUKUI</text></svg></div>`};
const BOX=matchMedia('(max-width:860px)').matches?'130 330 1010 700':'130 250 1010 890';
const fit=(ps,pad=70)=>{const xs=[C.c[0],...ps.map(p=>p.印[0])],ys=[C.c[1],...ps.map(p=>p.印[1])];let x0=Math.min(...xs)-pad,x1=Math.max(...xs)+pad,y0=Math.min(...ys)-pad,y1=Math.max(...ys)+pad;let w=x1-x0,h=y1-y0;if(w<h*1.9){const n=h*1.9;x0-=(n-w)/2;w=n}if(h<w/2.4){const n=w/2.4;y0-=(n-h)/2;h=n}if(w>C.w){w=C.w;h=Math.max(h,w/2.4)}x0=Math.min(Math.max(x0,0),C.w-w);y0=Math.min(Math.max(y0,0),C.h-h);return [x0,y0,w,h].map(Math.round).join(' ')};
const keyList=(t,ps)=>ps.length?`<div><h3>${t}</h3><ul class="key">${ps.map(p=>`<li><a href="${H(pageOf(p))}" data-to="b-${p.id}"><b>${p.番}</b>${esc(p.名前)}</a></li>`).join('')}</ul></div>`:'';

const yoku=s=>{const m=/^(\d+):(\d+)/.exec(s||'');return !m?'':+m[1]>=24?T.yoku(+m[1]-24,m[2]):s};
const hm=s=>{const m=/^(\d+):(\d+)/.exec(s||'');return m?+m[1]*60+ +m[2]:0};
const wamei=p=>p.和名&&p.和名!==p.名前?`<span class="wamei" lang="ja">${esc(p.和名)}</span>`:'';
const mcard=(m,o={})=>`<article class="m${o.late?' yo':''}" id="b-${m.id}" data-t="${m.使い方.join(' ')}">${o.late?`<p class="made">${m.閉店?T.made(yoku(m.閉店)):`<small>${T.mise}</small>`}</p>`:''}${no(m)}<div class="n"><h3>${esc(m.名前)}${wamei(m)}</h3>${o.tag?`<p class="kind">${m.使い方.filter(t=>o.tag.includes(t)).map(t=>T.tag[t]).join(T.sep)}</p>`:''}${m.説明?`<p>${esc(m.説明)}</p>`:''}${m.ひとり?`<p class="small">${T.hitori}${esc(m.ひとり)}</p>`:''}${voice(m.id)}</div>
<div class="h">${esc(m.時間)||`<span class="small">${T.jikanK}</span>`}${m.休み?`<br>${T.yasumi}${esc(m.休み)}`:''}${closed(m)?`<br><span class="rest">${T.kyo}</span>`:''}${wait(m.確認中)}</div>
<div class="c">${aruki(m)?esc(aruki(m))+'<br>':''}${m.電話?`<a href="tel:${m.電話.replace(/-/g,'')}">${esc(m.電話)}</a><br>`:''}${m.支払い?esc(m.支払い)+'<br>':''}<a href="${michi((m.和名||m.名前)+' '+(m.住所||'福井市'))}">${T.michi}</a>${m.出典?`　<a href="${esc(m.出典)}">${T.annai}</a>`:''}${fbOn?'<br>':''}${chg(m.id)}</div></article>`;
const food=(tags,o={})=>{const ms=S.店.filter(m=>m.使い方.some(t=>tags.includes(t))).sort(o.late?(a,b)=>hm(b.閉店)-hm(a.閉店)||(a.m??9e9)-(b.m??9e9):(a,b)=>(a.m??9e9)-(b.m??9e9));const ps=ms.filter(m=>m.番);
return (ps.length?map(ps,fit(ps),o):'')+(tags.length>1?`<div class="sel" role="group" aria-label="${T.shibori}">${['すべて',...tags].map((t,i)=>`<button type="button" data-f="${t}" aria-pressed="${!i}">${T.tag[t]}</button>`).join('')}</div>`:'')+`<div class="mise">${ms.map(m=>mcard(m,{...o,tag:tags.length>1?tags:0})).join('')}</div>`};
const spot=s=>`<article class="basho${s.番?'':' nn'}" id="b-${s.id}">${s.番?no(s):''}<div><h3>${esc(s.名前)}${wamei(s)}</h3><p class="d">${[s.範囲==='歩く'?aruki(s):s.所要,s.時間&&T.jikan+s.時間,s.休み&&T.yasumi+s.休み,s.料金&&T.ryokin+s.料金,s.予約&&T.yoyaku+s.予約].filter(Boolean).map(esc).join('<br>')}</p><p>${esc(s.説明)}</p>${s.行き方?`<p><b>${T.ikikata}</b>　${esc(s.行き方)}</p>`:''}${voice(s.id)}${wait(s.確認中)}<p class="small"><a href="${michi((s.和名||s.名前)+(s.住所?' '+s.住所:''))}">${T.michi}</a>${s.出典?`　<a href="${esc(s.出典)}">${T.annaiS}</a>`:''}${fbOn?'　':''}${chg(s.id)}</p></div></article>`;

// いまの時間に合わせた入口
const ima=()=>{const h=jst.getHours()+jst.getMinutes()/60;
const [ttl,tags,pg,late]=h>=5&&h<10?[T.ima[0],['朝'],'asa']:h<14.5?[T.ima[1],['昼'],'hiru']:h<17?[T.ima[2],['甘いもの'],'kau']:h<21?[T.ima[3],['夜'],'yoru']:[T.ima[4],['2軒目','しめ'],'night',1];
let ms=S.店.filter(m=>m.使い方.some(t=>tags.includes(t))&&!closed(m));
ms=late?ms.filter(m=>m.閉店).sort((a,b)=>hm(b.閉店)-hm(a.閉店)):ms.sort((a,b)=>(a.m??9e9)-(b.m??9e9));ms=ms.slice(0,4);
if(!ms.length)return '';
return `<section class="ima"><div><h2>${ttl}</h2><p class="when">${T.now(jst.getHours()+':'+String(jst.getMinutes()).padStart(2,'0'))}${late?T.osoi:T.chikai}<br>${T.teikyu}</p><p style="margin:10px 0 0"><a href="${H(pg)}">${T.zenbu}</a></p></div><ol>${ms.map(m=>`<li>${no(m)}<a href="${H(pageOf(m))}" data-to="b-${m.id}">${esc(m.名前)}</a><span class="t">${late&&m.閉店?T.madeS(yoku(m.閉店)):esc(aruki(m))}</span><p class="d">${esc(m.時間)}</p></li>`).join('')}</ol></section>`};

// 案内図の印を、いまの言葉（日本語／英語）の名前で出す
const PINS=()=>{const by=new Map([...S.場所,...S.店].map(x=>[x.id,x]));return pins.map(p=>by.get(p.id)||p)};
const V={
top(){const n=S.お知らせ.filter(n=>!n.終了日||n.終了日>=today);const pins=PINS();const mi=pins.filter(p=>!mise.has(p.id)),ta=pins.filter(p=>mise.has(p.id)&&pageOf(p)!=='night'),yo=pins.filter(p=>pageOf(p)==='night');
return map(pins,BOX)+`<ul class="legend"><li class="lh"><i></i>HOTEL M STAY FUKUI</li><li class="lm"><i></i>${T.taberu}</li><li><i></i>${T.miru}</li><li>${T.bango}</li></ul>`+ima()+
`<div class="keys">${keyList(T.taberu,ta)}${keyList(T.yoruK,yo)}${keyList(T.miru,mi)}</div>
<div class="cols"><section><h2>${T.jiki}</h2><dl class="news">${n.map(x=>`<dt>${x.リンク?`<a href="${H(x.リンク.slice(1))}">${esc(x.見出し)}</a>`:esc(x.見出し)}</dt><dd>${esc(x.本文)}</dd>`).join('')}</dl></section>
<section><h2>${T.jikanY}</h2>${tbl(0,[...S.場所.filter(s=>s.範囲==='歩く'&&fun(s)).sort((a,b)=>fun(a)-fun(b)).slice(0,7).map(s=>[`<a href="${H('miru')}" data-to="b-${s.id}">${esc(s.名前)}</a>`,T.arukiS(fun(s))]),...S.場所.filter(s=>s.範囲==='のばす'&&s.所要).slice(0,5).map(s=>[`<a href="${H('nobasu')}" data-to="b-${s.id}">${esc(s.名前)}</a>`,esc(s.所要)])],'w')}<p class="small" style="margin-top:8px">${T.mitsumori}</p></section></div>`},
asa:()=>`<h1>${T.p.asa}</h1><p class="txt">${esc(S.文.朝)}</p>${food(['朝'])}`,
hiru:()=>`<h1>${T.p.hiru}</h1><p class="txt">${esc(S.文.昼)}</p>${food(['昼'])}`,
yoru:()=>`<h1>${T.p.yoru}</h1><p class="txt">${esc(S.文.夜)}</p>${food(['夜'])}<p class="txt" style="margin-top:22px">${T.ato(H('night'))}</p>`,
night:()=>`<h1>${T.nightH}</h1><p class="txt">${esc(S.文.ナイト)}</p>${food(['2軒目','しめ','はしご','深夜の買い物'],{yoru:1,late:1})}<h2>${T.yomichi}</h2><div class="txt">${S.文.夜道.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`,
kau:()=>`<h1>${T.p.kau}</h1><p class="txt">${esc(S.文.買う)}</p>${food(['甘いもの','みやげ'])}`,
miru(){const ps=PINS().filter(p=>!mise.has(p.id));return `<h1>${T.p.miru}</h1><p class="txt">${esc(S.文.見る)}</p>${map(ps,fit(ps,90))}${S.場所.filter(s=>s.範囲==='歩く').sort((a,b)=>(fun(a)||99)-(fun(b)||99)).map(spot).join('')}`},
nobasu:()=>`<h1>${T.p.nobasu}</h1><p class="txt">${esc(S.文.のばす)}</p>${S.場所.filter(s=>s.範囲==='のばす').map(spot).join('')}`,
kisetsu:()=>`<h1>${T.p.kisetsu}</h1>${S.季節.map(k=>`<h2>${esc(k.名)}<span class="small">　${esc(k.月)}</span></h2><table class="w st"><tbody>${k.項目.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`).join('')}`,
sugoshikata:()=>`<h1>${T.p.sugoshikata}</h1><p class="txt">${esc(S.文.過ごし方)}</p>${S.過ごし方.map(p=>`<h2>${esc(p.題)}</h2><p class="txt">${esc(p.説明)}</p><table><tbody>${p.流れ.map(([t,x])=>`<tr><td style="white-space:nowrap">${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>`).join('')}`,
kotsu(){const k=S.交通,K=T.k;return `<h1>${T.p.kotsu}</h1><div class="cols"><section><h2>${K[0]}</h2><p>${esc(k.駅から宿)}</p><h2>${K[1]}</h2><p>${esc(k.路面電車)}</p><h2>${K[2]}</h2><p>${esc(k.新幹線)}</p><p>${esc(k.空港)}</p><h2>${K[3]}</h2><p>${esc(Y.駐車場)}</p></section>
<section><h2>${K[4]}</h2>${tbl(0,[[K[5],esc(Y.チェックイン)],[K[6],esc(Y.チェックアウト)],[K[7],esc(Y.フロント)],[K[8],Y.電話?`<a href="tel:${Y.電話.replace(/-/g,'')}">${esc(Y.電話)}</a>`:''],[K[9],esc(Y.住所)]].filter(r=>r[1]),'w')}${wait(Y.確認中)}<h2>${K[10]}</h2>${tbl(0,k.切符.map(c=>[`<b>${esc(c.名前)}</b><br><span class="small">${esc(c.内容)}</span>`,`<span style="white-space:nowrap">${esc(c.値段)}</span>`+(c.出典?`<br><a class="small" href="${esc(c.出典)}">${K[11]}</a>`:'')]),'w')}</section></div>
<h2>${K[12]}</h2>${tbl(0,S.役立つ.map(y=>[esc(y.種類),`<a href="${michi((y.和名||y.名前)+' '+(y.和所||y.住所))}">${esc(y.名前)}</a>`,esc(y.住所),esc(y.時間)+(y.確認中?`<br><span class="wait">${T.kakunin}${esc(y.確認中)}</span>`:'')]),'w st')}`},
osusume:()=>`<h1>${T.p.osusume}</h1><p class="txt">${esc(S.文.スタッフ)}</p><table class="w st koe"><thead><tr>${T.koe.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${S.おすすめ.map(o=>`<tr><td>${esc(o.題)}</td><td>${esc(o.場所)}</td><td>${o.ひとこと?esc(o.ひとこと):`<span class="small">${T.kikitori}</span>`}</td><td>${esc([o.担当,o.名前].filter(Boolean).join(' '))}</td></tr>`).join('')}</tbody></table>`,
chigau(){const F=T.fb,all=[...S.店,...S.場所],x=all.find(a=>a.id===fbId);
if(fbSent){fbSent=false;return `<h1>${F.thanksH}</h1><p class="txt">${F.thanks}</p><p><a href="${H('top')}">${F.back}</a></p>`}
return `<h1>${F.h}</h1><p class="txt">${F.lead}</p>${denwa(1)}<form class="fb" novalidate>
<label class="fl" for="fb-w">${F.where}</label><select id="fb-w" name="w">${x?'':`<option value="">${F.pick}</option>`}${all.map(a=>`<option value="${a.id}"${a.id===fbId?' selected':''}>${esc(a.名前)}</option>`).join('')}<option value="-">${F.page}</option></select>
<fieldset><legend class="fl">${F.what}</legend><div class="chips">${F.ten.map((t,i)=>`<label><input type="checkbox" name="t" value="${esc(TJ.fb.ten[i])}"><span>${t}</span></label>`).join('')}</div></fieldset>
<label class="fl" for="fb-m">${F.memo}</label><input id="fb-m" name="m" maxlength="120" autocomplete="off" placeholder="${F.memoP}">
<p class="small">${F.note}</p>${FB.デモ&&!FB.送り先?`<p class="wait">${F.demo}</p>`:''}<p class="wait" id="fb-e" role="alert" hidden>${F.err}</p>
<button type="submit">${F.send}</button></form>`},
about(){const v=S.サービス,A=T.a;return `<h1>${A[0]}</h1><p class="txt">${esc(v.説明)}</p><h2>${A[1]}</h2>${tbl(0,v.宿.map(y=>[`<a href="${H('top')}">${esc(y.名前)}</a>`,esc(y.場所)]))}<h2>${A[2]}</h2>${tbl(0,Object.entries(v.運営).map(([a,b])=>[esc(a),esc(b)||`<span class="wait">${A[3]}</span>`]))}<h2>${A[4]}</h2><p class="txt">${A[5]}</p><h2>${A[6]}</h2><p class="txt">${A[7]}</p><h2>${A[8]}</h2><p class="txt">${A[9]}</p>`}
};
const TJ={tel:['宿へのお電話　','お急ぎのときは、宿へお電話ください　','　受付 '],fb:{link:'情報がちがっていたら',h:'ちがっていたら、教えてください',lead:'行ってみたら閉まっていた、時間がちがった。そんなときは、あてはまるものを選んで送ってください。次に泊まる方のために直します。',where:'どの店・場所ですか',pick:'選んでください',page:'このページのほかの所',what:'どうちがいましたか（いくつでも）',ten:['閉まっていた','開いている時間がちがう','休みの日がちがう','場所がちがう','店がなくなっていた','値段・支払いがちがう','そのほか'],memo:'ひとこと（書かなくても送れます）',memoP:'例：水曜も休みでした',note:'お名前や連絡先は書かないでください。お返事はしていません。',demo:'これは見本です。「送る」を押しても、どこにも送られません。',err:'場所と、どうちがったかを選んでください。',send:'送る',thanksH:'ありがとうございます',thanks:'受け取りました。たしかめて、ページを直します。',back:'地図へもどる'},soba:'宿のすぐそば',aruki:f=>`宿から歩いて約${f}分`,arukiS:f=>`歩いて約${f}分`,kakunin:'確認中：',q:['「','」'],map:'宿のまわりの案内図',mapN:'夜の案内図',ring:n=>`歩いて${n}分`,kita:'北',yado:'宿',yoku:(h,m)=>`翌${h}:${m}`,made:t=>`${t}<small>まで</small>`,madeS:t=>`${t} まで`,mise:'時間は店へ',sep:'、',hitori:'ひとりで　',jikanK:'時間は確認中',jikan:'時間　',yasumi:'休み　',ryokin:'料金　',yoyaku:'予約　',ikikata:'行き方',kyo:'今日は定休日',michi:'道順',annai:'店の案内',annaiS:'施設の案内',shibori:'絞り込み',
tag:{すべて:'すべて',朝:'朝',昼:'昼',夜:'夜','2軒目':'2軒目',しめ:'しめ',はしご:'はしご',深夜の買い物:'深夜の買い物',甘いもの:'甘いもの',みやげ:'みやげ'},
ima:['朝ごはんなら','お昼なら','ひと休みなら','今夜の一軒め','遅くまで開いている店'],now:t=>`いま ${t}。`,osoi:'閉まるのが遅い順です。',chikai:'宿に近い順です。',teikyu:'定休日の店は外しています。臨時の休みもあるので、お出かけ前にお店へ。',zenbu:'ぜんぶ見る',
taberu:'食べる・買う',miru:'見る',yoruK:'夜の二軒め・しめ',bango:'番号は宿に近い順。位置はおおよそです。',jiki:'この時期のこと',jikanY:'宿からの時間',mitsumori:'歩く時間は、地図上のまっすぐの距離から見積もったものです。',
p:{top:'地図',asa:'朝ごはん',hiru:'昼ごはん',yoru:'夜ごはん',night:'ナイトマップ',kau:'甘いもの・みやげ',miru:'歩いて見る',nobasu:'電車・車で',kisetsu:'季節',sugoshikata:'過ごし方',kotsu:'交通・宿のこと',osusume:'スタッフから'},
nightH:'福井駅前ナイトマップ',yomichi:'夜道のこと',ato:h=>`食べたあとは、<a href="${h}">ナイトマップ</a>へ。`,
k:['駅から宿まで','路面電車','遠くから','車で','宿のこと','チェックイン','チェックアウト','フロント','電話','住所','お得なきっぷ','案内','近くの役に立つ所'],
koe:['たずねたこと','どこを','ひとこと','だれが'],kikitori:'聞き取りのあとに書きます',
a:['tripjpn について','ご案内している宿','運営者','公開前に記入','宿とのかかわり','このページは tripjpn が作り、更新しています。宿のご予約や館内のことは、宿へ直接お問い合わせください。','載せている店について','各店や観光連盟などが公開している案内をもとに並べています。','地図','建物と道の形は <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> のデータ（© OpenStreetMap contributors）によります。'],
title:'M STAY FUKUI からの歩きかた',name:'M STAY FUKUI<br>からの歩きかた',who:'福井駅西口・順化のホテルにお泊まりの方へ',other:'English',
foot:d=>[`<a href="#about">tripjpn について・運営者</a>`,`HOTEL M STAY FUKUI　〒910-0023 福井県福井市順化1-14-7　電話 <a href="tel:0776762138">0776-76-2138</a>　<a href="https://mstay.jp/">宿の公式サイト</a>`,`時刻・料金・定休日は${d}に調べたものです。お出かけ前に各店・各施設の案内をご確認ください。`,`これは試作版です。tripjpn が作る案内ページで、HOTEL M STAY FUKUI の公式サイトではありません。地図 © OpenStreetMap contributors`]};
const TE={tel:['Call the hotel: ','If it is urgent, please call the hotel: ',' Answered '],fb:{link:'Something wrong here?',h:'Tell us if something was wrong',lead:'The shop was shut, or the hours were different? Tick what applies and send. We will fix the page for the next guest.',where:'Which shop or place?',pick:'Please choose',page:'Something else on this page',what:'What was different? (tick any)',ten:['It was closed','Opening hours are different','Closing days are different','The location is wrong','It has closed for good','Prices or payment are different','Something else'],memo:'A few words (optional)',memoP:'e.g. Also closed on Wednesdays',note:'Please do not write your name or contact details. We do not send replies.',demo:'This is a demo. Nothing is sent when you press Send.',err:'Please choose the place and what was different.',send:'Send',thanksH:'Thank you',thanks:'We have received it. We will check and correct the page.',back:'Back to the map'},soba:'Next to the hotel',aruki:f=>`About ${f} min on foot from the hotel`,arukiS:f=>`About ${f} min on foot`,kakunin:'To be confirmed: ',q:['“','”'],map:'Map of the area around the hotel',mapN:'Night map',ring:n=>`${n} min on foot`,kita:'N',yado:'H',yoku:(h,m)=>`${h}:${m} a.m.`,made:t=>`<small>Until </small>${t}`,madeS:t=>`Until ${t}`,mise:'Ask the shop',sep:', ',hitori:'Solo diners: ',jikanK:'Hours to be confirmed',jikan:'Hours: ',yasumi:'Closed: ',ryokin:'Admission: ',yoyaku:'Booking: ',ikikata:'Getting there',kyo:'Closed today',michi:'Directions',annai:'Shop page (Japanese)',annaiS:'Official page (Japanese)',shibori:'Filter',
tag:{すべて:'All',朝:'Breakfast',昼:'Lunch',夜:'Dinner','2軒目':'Second stop',しめ:'Last bite',はしご:'Food halls',深夜の買い物:'Late-night shop',甘いもの:'Sweets',みやげ:'Gifts'},
ima:['For breakfast','For lunch','For a break','For dinner tonight','Open late'],now:t=>`It is ${t} in Fukui. `,osoi:'Listed by closing time, latest first.',chikai:'Listed by distance from the hotel.',teikyu:'Places with a regular closing day today are left out. Shops sometimes close without notice, so check before you go.',zenbu:'See all',
taberu:'Eat and shop',miru:'See',yoruK:'Second stop and last bite',bango:'Numbers run from nearest to farthest. Positions are approximate.',jiki:'This season',jikanY:'Time from the hotel',mitsumori:'Walking times are estimated from the straight-line distance on the map.',
p:{top:'Map',asa:'Breakfast',hiru:'Lunch',yoru:'Dinner',night:'Night map',kau:'Sweets and gifts',miru:'On foot',nobasu:'By train or bus',kisetsu:'Seasons',sugoshikata:'Sample days',kotsu:'Transport and hotel',osusume:'From the staff'},
nightH:'Fukui Station night map',yomichi:'Walking at night',ato:h=>`After dinner, see the <a href="${h}">night map</a>.`,
k:['From the station','Tram','From farther away','By car','The hotel','Check-in','Check-out','Front desk','Phone','Address','Passes','Details (Japanese)','Useful places nearby'],
koe:['We asked','Where','In their words','Who'],kikitori:'To be filled in after we ask the staff',
a:['About tripjpn','Hotels we cover','Operator','To be filled in before launch','Relationship with the hotel','tripjpn makes and updates this page. For bookings and questions about the hotel itself, please contact the hotel.','About the listings','Listings are based on information published by each shop and by local tourism bodies.','Map','Building and street shapes come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> data (© OpenStreetMap contributors).'],
title:'Walks from M STAY FUKUI',name:'Walks from<br>M STAY FUKUI',who:'For guests of the hotel by Fukui Station’s west exit',other:'日本語',
foot:d=>[`<a href="#en-about">About tripjpn</a>`,`HOTEL M STAY FUKUI, 1-14-7 Junka, Fukui 910-0023　Phone <a href="tel:0776762138">0776-76-2138</a>　<a href="https://mstay.jp/">Hotel website</a>`,`Hours, prices and closing days were checked on ${d}. Please confirm with each shop or venue before you go.`,`This is a prototype made by tripjpn. It is not the official website of HOTEL M STAY FUKUI. Map © OpenStreetMap contributors`]};
// 英語版：content/en.js に書いた分だけ上書きし、位置・電話・定休などは日本語版から引きつぎます。
const mg=(a,o,k)=>a.map((x,i)=>({...x,...((k?o?.[x.id]:o?.[i])||{}),和名:x.名前,和所:x.住所}));
const EN=E.宿?{...JA,...E,宿:{...JA.宿,...E.宿},店:mg(JA.店,E.店,1),場所:mg(JA.場所,E.場所,1),お知らせ:mg(JA.お知らせ,E.お知らせ),役立つ:mg(JA.役立つ,E.役立つ),おすすめ:mg(JA.おすすめ,E.おすすめ),交通:{...E.交通,切符:mg(JA.交通.切符,E.交通.切符)}}:JA;
let to='',cur='';
const use=l=>{L=l;P=l==='en'?'en-':'';S=l==='en'?EN:JA;Y=S.宿;T=l==='en'?TE:TJ;cur=l;document.documentElement.lang=l;
$('#nav').innerHTML=PAGES.map(p=>`<a href="${H(p)}">${T.p[p]}</a>`).join('');
$('.name').innerHTML=T.name;$('.name').href=H('top');$('.sv').href=H('about');$('#who').textContent=T.who;
$('footer').innerHTML=denwa(0)+T.foot(S.確認日).map(x=>`<p>${x}</p>`).join('')+(fbOn?`<p><a href="${H('chigau')}">${T.fb.link}</a></p>`:'')};
const show=first=>{let k=location.hash.slice(1);const l=k.startsWith('en-')&&E.宿?'en':'ja';if(l==='en')k=k.slice(3);const p=V[k]?k:'top';if(l!==cur)use(l);
document.title=p==='about'?T.a[0]:T.title;$('#main').innerHTML=V[p]();
const o=$('#lang');o.textContent=T.other;o.href='#'+(l==='en'?'':'en-')+p;o.lang=l==='en'?'ja':'en';
document.querySelectorAll('nav a').forEach(a=>a.hash===H(p)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const na=$('nav a[aria-current]');if(na)$('nav').scrollLeft=na.offsetLeft-$('nav').clientWidth/2+na.offsetWidth/2;
const m=$('.map');if(m&&m.scrollWidth>m.clientWidth){const v=$('svg',m).viewBox.baseVal;m.scrollLeft=(C.c[0]-v.x)*m.scrollWidth/v.width-m.clientWidth/2}
const t=to&&document.getElementById(to);to='';
if(t)t.scrollIntoView({block:'center'});else if(first!==true){scrollTo(0,0);$('#main').focus({preventScroll:true})}};
document.addEventListener('click',e=>{
const b=e.target.closest('[data-fb]');if(b)fbId=b.dataset.fb;
const a=e.target.closest('[data-to]');if(a){to=a.dataset.to;if(a.hash===location.hash||(!location.hash&&a.hash==='#top')){const t=document.getElementById(to);to='';if(t){e.preventDefault();t.scrollIntoView({block:'center'})}}}
const f=e.target.closest('[data-f]');if(f){document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b===f));document.querySelectorAll('.mise .m').forEach(x=>x.hidden=f.dataset.f!=='すべて'&&!x.dataset.t.split(' ').includes(f.dataset.f))}});
document.addEventListener('submit',e=>{const f=e.target.closest('form.fb');if(!f)return;e.preventDefault();
const w=f.w.value,ten=[...f.querySelectorAll('[name=t]:checked')].map(c=>c.value);if(!w||!ten.length){$('#fb-e').hidden=false;return}
const x=[...JA.店,...JA.場所].find(a=>a.id===w),K=FB.項目||{},d=new URLSearchParams();
d.append(K.宿,JA.宿.名前);d.append(K.場所,x?x.名前:'（ページのほかの所）');ten.forEach(t=>d.append(K.要点,t));if(f.m.value.trim())d.append(K.メモ,f.m.value.trim());
if(FB.送り先)fetch(FB.送り先,{method:'POST',mode:'no-cors',body:d}).catch(()=>{});
fbSent=true;fbId='';show()});
addEventListener('hashchange',show);show(true);
}
