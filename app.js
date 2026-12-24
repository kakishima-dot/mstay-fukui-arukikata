{
const S=window.SITE,C=window.CHIZU,$=(q,r=document)=>r.querySelector(q);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jst=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'}));
const today=[jst.getFullYear(),String(jst.getMonth()+1).padStart(2,'0'),String(jst.getDate()).padStart(2,'0')].join('-');
const Y=S.宿;
const PAGES=[['top','地図'],['asa','朝ごはん'],['hiru','昼ごはん'],['yoru','夜ごはん'],['night','ナイトマップ'],['kau','甘いもの・みやげ'],0,['miru','歩いて見る'],['nobasu','電車・車で'],['kisetsu','季節'],['sugoshikata','過ごし方'],['kotsu','交通・宿のこと'],0,['osusume','スタッフから']];
const michi=q=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(Y.名前+' 福井市')}&destination=${encodeURIComponent(q)}&travelmode=walking`;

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
const aruki=p=>{const f=fun(p);return f?(f<=1?'宿のすぐそば':`宿から歩いて約${f}分`):''};
const pageOf=p=>!mise.has(p.id)?'miru':p.使い方.includes('朝')?'asa':p.使い方.includes('昼')?'hiru':p.使い方.includes('夜')?'yoru':p.使い方.some(t=>['2軒目','しめ','はしご'].includes(t))?'night':'kau';
const no=p=>p.番?`<span class="no">${p.番}</span>`:'<span class="no"></span>';
const wait=t=>t?`<p class="wait">確認中：${esc(t)}</p>`:'';
const voice=id=>S.おすすめ.filter(o=>o.ひとこと&&o.場所id===id).map(o=>`<p class="say">「${esc(o.ひとこと)}」<span class="small">${esc(o.担当)} ${esc(o.名前)}</span></p>`).join('');
const tbl=(h,r,c='')=>`<table class="${c}">${h?`<thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead>`:''}<tbody>${r.map(l=>`<tr>${l.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const closed=m=>(m.定休||[]).includes(jst.getDay());
const link=(u,t)=>u?`<a href="${esc(u)}">${t}</a>`:'';

const LABS=[[1046,884,'福井駅',''],[905,470,'福井城址（県庁）',''],[772,640,'中央公園','s'],[560,712,'大名町電停','s'],[700,950,'西武','s'],[1000,1010,'ハピリン','s'],[262,470,'片町','v'],[596,860,'フェニックス通り','v s'],[1010,792,'JR・新幹線','s'],[760,1105,'北の庄城址','s']];
const map=(ps,box,o={})=>{const [bx,by,bw,bh]=box.split(' ').map(Number),k=o.yoru?'yoru':'';
const inb=(x,y)=>x>bx+10&&x<bx+bw-10&&y>by+16&&y<by+bh-8;
return `<div class="map ${k}" tabindex="0" role="group" aria-label="${esc(o.label||'宿のまわりの案内図')}"><svg viewBox="${box}">
<path class="pk" d="${C.pk}"/><path class="wa" d="${C.wa}"/><path class="wl" d="${C.wl}"/>
<path class="r" stroke-width="5" d="${C.sml}"/><path class="r" stroke-width="10" d="${C.mid}"/><path class="r" stroke-width="17" d="${C.big}"/><path class="ped" d="${C.ped}"/>
<path class="rail" d="${C.rail}"/><path class="rail2" d="${C.rail}"/><path class="tram" d="${C.tram}"/>
<path class="b" d="${C.b}"/>
<circle class="ring" cx="${C.c[0]}" cy="${C.c[1]}" r="288"/><circle class="ring" cx="${C.c[0]}" cy="${C.c[1]}" r="577"/>
${[[288,'歩いて5分'],[577,'歩いて10分']].filter(r=>inb(C.c[0],C.c[1]-r[0]+20)).map(r=>`<text class="rl" x="${C.c[0]}" y="${C.c[1]-r[0]+19}" text-anchor="middle">${r[1]}</text>`).join('')}
<path class="sc" d="M${bx+22} ${by+bh-26}v8h200v-8"/><text class="rl" x="${bx+122}" y="${by+bh-30}" text-anchor="middle">200m</text>
<path class="kita" d="M${bx+bw-34} ${by+56}l-9 0 9-26 9 26z"/><text class="rl" x="${bx+bw-34}" y="${by+74}" text-anchor="middle">北</text>
${LABS.filter(l=>inb(l[0],l[1])).map(l=>`<text class="lab ${l[3]}" x="${l[0]}" y="${l[1]}">${l[2]}</text>`).join('')}
${ps.map(p=>`<a class="${o.yoru?'k-yoru':mise.has(p.id)?'k-mise':'k-miru'}" href="#${pageOf(p)}" data-to="b-${p.id}" aria-label="${p.番} ${esc(p.名前)}"><circle cx="${p.印[0].toFixed(1)}" cy="${p.印[1].toFixed(1)}" r="12"/><text x="${p.印[0].toFixed(1)}" y="${(p.印[1]+4.8).toFixed(1)}">${p.番}</text></a>`).join('')}
<circle class="yado" cx="${C.c[0]}" cy="${C.c[1]}" r="15"/><text class="yt" x="${C.c[0]}" y="${C.c[1]+6}" text-anchor="middle">宿</text>
<text class="yl" x="${C.c[0]}" y="${C.c[1]-24}" text-anchor="middle">M STAY FUKUI</text></svg></div>`};
const BOX=matchMedia('(max-width:860px)').matches?'130 330 1010 700':'130 250 1010 890';
const fit=(ps,pad=70)=>{const xs=[C.c[0],...ps.map(p=>p.印[0])],ys=[C.c[1],...ps.map(p=>p.印[1])];let x0=Math.min(...xs)-pad,x1=Math.max(...xs)+pad,y0=Math.min(...ys)-pad,y1=Math.max(...ys)+pad;let w=x1-x0,h=y1-y0;if(w<h*1.9){const n=h*1.9;x0-=(n-w)/2;w=n}if(h<w/2.4){const n=w/2.4;y0-=(n-h)/2;h=n}if(w>C.w){w=C.w;h=Math.max(h,w/2.4)}x0=Math.min(Math.max(x0,0),C.w-w);y0=Math.min(Math.max(y0,0),C.h-h);return [x0,y0,w,h].map(Math.round).join(' ')};
const keyList=(t,ps)=>ps.length?`<div><h3>${t}</h3><ul class="key">${ps.map(p=>`<li><a href="#${pageOf(p)}" data-to="b-${p.id}"><b>${p.番}</b>${esc(p.名前)}</a></li>`).join('')}</ul></div>`:'';

const yoku=s=>{const m=/^(\d+):(\d+)/.exec(s||'');return !m?'':+m[1]>=24?`翌${+m[1]-24}:${m[2]}`:s};
const hm=s=>{const m=/^(\d+):(\d+)/.exec(s||'');return m?+m[1]*60+ +m[2]:0};
const mcard=(m,o={})=>`<article class="m${o.late?' yo':''}" id="b-${m.id}" data-t="${m.使い方.join(' ')}">${o.late?`<p class="made">${m.閉店?yoku(m.閉店)+'<small>まで</small>':'<small>時間は店へ</small>'}</p>`:''}${no(m)}<div class="n"><h3>${esc(m.名前)}</h3>${o.tag?`<p class="kind">${m.使い方.filter(t=>o.tag.includes(t)).join('、')}</p>`:''}${m.説明?`<p>${esc(m.説明)}</p>`:''}${m.ひとり?`<p class="small">ひとりで　${esc(m.ひとり)}</p>`:''}${voice(m.id)}</div>
<div class="h">${esc(m.時間)||'<span class="small">時間は確認中</span>'}${m.休み?`<br>休み　${esc(m.休み)}`:''}${closed(m)?'<br><span class="rest">今日は定休日</span>':''}${wait(m.確認中)}</div>
<div class="c">${aruki(m)?esc(aruki(m))+'<br>':''}${m.電話?`<a href="tel:${m.電話.replace(/-/g,'')}">${esc(m.電話)}</a><br>`:''}${m.支払い?esc(m.支払い)+'<br>':''}<a href="${michi(m.名前+' '+(m.住所||'福井市'))}">道順</a>${m.出典?`　<a href="${esc(m.出典)}">店の案内</a>`:''}</div></article>`;
const food=(tags,o={})=>{const ms=S.店.filter(m=>m.使い方.some(t=>tags.includes(t))).sort(o.late?(a,b)=>hm(b.閉店)-hm(a.閉店)||(a.m??9e9)-(b.m??9e9):(a,b)=>(a.m??9e9)-(b.m??9e9));const ps=ms.filter(m=>m.番);
return (ps.length?map(ps,fit(ps),o):'')+(tags.length>1?`<div class="sel" role="group" aria-label="絞り込み">${['すべて',...tags].map((t,i)=>`<button type="button" data-f="${t}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`:'')+`<div class="mise">${ms.map(m=>mcard(m,{...o,tag:tags.length>1?tags:0})).join('')}</div>`};
const spot=s=>`<article class="basho" id="b-${s.id}">${no(s)}<div><h3>${esc(s.名前)}</h3><p class="d">${[s.範囲==='歩く'?aruki(s):s.所要,s.時間&&'時間　'+s.時間,s.休み&&'休み　'+s.休み,s.料金&&'料金　'+s.料金,s.予約&&'予約　'+s.予約].filter(Boolean).map(esc).join('<br>')}</p><p>${esc(s.説明)}</p>${s.行き方?`<p><b>行き方</b>　${esc(s.行き方)}</p>`:''}${voice(s.id)}${wait(s.確認中)}<p class="small"><a href="${michi(s.名前+(s.住所?' '+s.住所:''))}">道順</a>${s.出典?`　<a href="${esc(s.出典)}">施設の案内</a>`:''}</p></div></article>`;

// いまの時間に合わせた入口
const ima=()=>{const h=jst.getHours()+jst.getMinutes()/60;
const [ttl,tags,pg,late]=h>=5&&h<10?['朝ごはんなら',['朝'],'asa']:h<14.5?['お昼なら',['昼'],'hiru']:h<17?['ひと休みなら',['甘いもの'],'kau']:h<21?['今夜の一軒め',['夜'],'yoru']:['まだ開いている店',['2軒目','しめ'],'night',1];
let ms=S.店.filter(m=>m.使い方.some(t=>tags.includes(t))&&!closed(m));
ms=late?ms.sort((a,b)=>hm(b.閉店)-hm(a.閉店)):ms.sort((a,b)=>(a.m??9e9)-(b.m??9e9));ms=ms.slice(0,4);
if(!ms.length)return '';
return `<section class="ima"><div><h2>${ttl}</h2><p class="when">いま ${jst.getHours()}:${String(jst.getMinutes()).padStart(2,'0')}。${late?'閉まるのが遅い順です。':'宿に近い順です。'}<br>定休日の店は外しています。臨時の休みもあるので、お出かけ前にお店へ。</p><p style="margin:10px 0 0"><a href="#${pg}">ぜんぶ見る</a></p></div><ol>${ms.map(m=>`<li>${no(m)}<a href="#${pageOf(m)}" data-to="b-${m.id}">${esc(m.名前)}</a><span class="t">${late&&m.閉店?yoku(m.閉店)+' まで':esc(aruki(m))}</span><p class="d">${esc(m.時間)}</p></li>`).join('')}</ol></section>`};

const V={
top(){const n=S.お知らせ.filter(n=>!n.終了日||n.終了日>=today);const mi=pins.filter(p=>!mise.has(p.id)),ta=pins.filter(p=>mise.has(p.id)&&!['night'].includes(pageOf(p))),yo=pins.filter(p=>pageOf(p)==='night');
return map(pins,BOX)+`<ul class="legend"><li class="lh"><i></i>${esc(Y.名前)}</li><li class="lm"><i></i>食べる・買う</li><li><i></i>見る</li><li>番号は宿に近い順。位置はおおよそです。</li></ul>`+ima()+
`<div class="keys">${keyList('食べる・買う',ta)}${keyList('夜の二軒め・しめ',yo)}${keyList('見る',mi)}</div>
<div class="cols"><section><h2>この時期のこと</h2><dl class="news">${n.map(x=>`<dt>${x.リンク?`<a href="${esc(x.リンク)}">${esc(x.見出し)}</a>`:esc(x.見出し)}</dt><dd>${esc(x.本文)}</dd>`).join('')}</dl></section>
<section><h2>宿からの時間</h2>${tbl(0,[...S.場所.filter(s=>s.範囲==='歩く'&&fun(s)).sort((a,b)=>fun(a)-fun(b)).slice(0,7).map(s=>[`<a href="#miru" data-to="b-${s.id}">${esc(s.名前)}</a>`,`歩いて約${fun(s)}分`]),...S.場所.filter(s=>s.範囲==='のばす'&&s.所要).slice(0,5).map(s=>[`<a href="#nobasu" data-to="b-${s.id}">${esc(s.名前)}</a>`,esc(s.所要)])],'w')}<p class="small" style="margin-top:8px">歩く時間は、地図上のまっすぐの距離から見積もったものです。</p></section></div>`},
asa:()=>`<h1>朝ごはん</h1><p class="txt">${esc(S.文.朝)}</p>${food(['朝'])}`,
hiru:()=>`<h1>昼ごはん</h1><p class="txt">${esc(S.文.昼)}</p>${food(['昼'])}`,
yoru:()=>`<h1>夜ごはん</h1><p class="txt">${esc(S.文.夜)}</p>${food(['夜'])}<p class="txt" style="margin-top:22px">食べたあとは、<a href="#night">ナイトマップ</a>へ。</p>`,
night:()=>`<h1>福井駅前ナイトマップ</h1><p class="txt">${esc(S.文.ナイト)}</p>${food(['2軒目','しめ','はしご','深夜の買い物'],{yoru:1,late:1,label:'夜の案内図'})}<h2>夜道のこと</h2><div class="txt">${S.文.夜道.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`,
kau:()=>`<h1>甘いもの・みやげ</h1><p class="txt">${esc(S.文.買う)}</p>${food(['甘いもの','みやげ'])}`,
miru(){const ps=pins.filter(p=>!mise.has(p.id));return `<h1>歩いて見る</h1><p class="txt">${esc(S.文.見る)}</p>${map(ps,fit(ps,90))}${S.場所.filter(s=>s.範囲==='歩く').sort((a,b)=>(fun(a)||99)-(fun(b)||99)).map(spot).join('')}`},
nobasu:()=>`<h1>電車・車で</h1><p class="txt">${esc(S.文.のばす)}</p>${S.場所.filter(s=>s.範囲==='のばす').map(spot).join('')}`,
kisetsu:()=>`<h1>季節</h1>${S.季節.map(k=>`<h2>${esc(k.名)}<span class="small">　${esc(k.月)}</span></h2><table class="w"><tbody>${k.項目.map(([a,b])=>`<tr><td style="width:12em">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`).join('')}`,
sugoshikata:()=>`<h1>過ごし方</h1><p class="txt">${esc(S.文.過ごし方)}</p>${S.過ごし方.map(p=>`<h2>${esc(p.題)}</h2><p class="txt">${esc(p.説明)}</p><table><tbody>${p.流れ.map(([t,x])=>`<tr><td style="white-space:nowrap">${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>`).join('')}`,
kotsu(){const k=S.交通;return `<h1>交通・宿のこと</h1><div class="cols"><section><h2>駅から宿まで</h2><p>${esc(k.駅から宿)}</p><h2>路面電車</h2><p>${esc(k.路面電車)}</p><h2>遠くから</h2><p>${esc(k.新幹線)}</p><p>${esc(k.空港)}</p><h2>車で</h2><p>${esc(Y.駐車場)}</p></section>
<section><h2>宿のこと</h2>${tbl(0,[['チェックイン',esc(Y.チェックイン)],['チェックアウト',esc(Y.チェックアウト)],['フロント',esc(Y.フロント)],['電話',Y.電話?`<a href="tel:${Y.電話.replace(/-/g,'')}">${esc(Y.電話)}</a>`:''],['住所',esc(Y.住所)]].filter(r=>r[1]),'w')}${wait(Y.確認中)}<h2>お得なきっぷ</h2>${tbl(0,k.切符.map(c=>[`<b>${esc(c.名前)}</b><br><span class="small">${esc(c.内容)}</span>`,esc(c.値段)+(c.出典?`<br><a class="small" href="${esc(c.出典)}">案内</a>`:'')]),'w')}</section></div>
<h2>近くの役に立つ所</h2>${tbl(['','名前','場所','時間'],S.役立つ.map(y=>[esc(y.種類),`<a href="${michi(y.名前+' '+y.住所)}">${esc(y.名前)}</a>`,esc(y.住所),esc(y.時間)+(y.確認中?`<br><span class="wait">確認中：${esc(y.確認中)}</span>`:'')]),'w')}`},
osusume:()=>`<h1>スタッフから</h1><p class="txt">${esc(S.文.スタッフ)}</p><table class="w koe"><thead><tr><th>たずねたこと</th><th>どこを</th><th>ひとこと</th><th>だれが</th></tr></thead><tbody>${S.おすすめ.map(o=>`<tr><td>${esc(o.題)}</td><td>${esc(o.場所)}</td><td>${o.ひとこと?esc(o.ひとこと):'<span class="small">聞き取りのあとに書きます</span>'}</td><td>${esc([o.担当,o.名前].filter(Boolean).join(' '))}</td></tr>`).join('')}</tbody></table>`,
about(){const v=S.サービス;return `<h1>${esc(v.名前)} について</h1><p class="txt">${esc(v.説明)}</p><h2>ご案内している宿</h2>${tbl(0,v.宿.map(y=>[`<a href="${esc(y.リンク)}">${esc(y.名前)}</a>`,esc(y.場所)]))}<h2>運営者</h2>${tbl(0,Object.entries(v.運営).map(([a,b])=>[esc(a),esc(b)||'<span class="wait">公開前に記入</span>']))}<h2>宿とのかかわり</h2><p class="txt">このページは ${esc(v.名前)} が作り、更新しています。宿のご予約や館内のことは、宿へ直接お問い合わせください。</p><h2>載せている店について</h2><p class="txt">いまは、各店や観光連盟などが公開している案内をもとに並べています。広告のリンクはありません。載せるときは「広告」と書いて見分けがつくようにし、スタッフのおすすめとは分けます。</p><h2>地図</h2><p class="txt">建物と道の形は <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> のデータ（© OpenStreetMap contributors）によります。</p>`}
};
$('#nav').innerHTML=PAGES.filter(Boolean).map(p=>`<a href="#${p[0]}">${p[1]}</a>`).join('');$('#kakunin').textContent=S.確認日;
let to='';
const show=first=>{const k=location.hash.slice(1),p=V[k]?k:'top';document.title=p==='about'?'tripjpn について':'M STAY FUKUI からの歩きかた';$('#main').innerHTML=V[p]();
document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const m=$('.map');if(m&&m.scrollWidth>m.clientWidth){const v=$('svg',m).viewBox.baseVal;m.scrollLeft=(C.c[0]-v.x)*m.scrollWidth/v.width-m.clientWidth/2}
const t=to&&document.getElementById(to);to='';
if(t)t.scrollIntoView({block:'center'});else if(first!==true){scrollTo(0,0);$('#main').focus({preventScroll:true})}};
document.addEventListener('click',e=>{
const a=e.target.closest('[data-to]');if(a){to=a.dataset.to;if(a.hash===location.hash||(!location.hash&&a.hash==='#top')){const t=document.getElementById(to);to='';if(t){e.preventDefault();t.scrollIntoView({block:'center'})}}}
const f=e.target.closest('[data-f]');if(f){document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b===f));document.querySelectorAll('.mise .m').forEach(x=>x.hidden=f.dataset.f!=='すべて'&&!x.dataset.t.split(' ').includes(f.dataset.f))}});
addEventListener('hashchange',show);show(true);
}
