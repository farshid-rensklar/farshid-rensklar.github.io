/* Passer tøjet på fotoet med bestillingen? (Farshid 29. dec 2026)
   AI'en skriver kun, hvad den ser (garments.ai_code/ai_also/ai_sure). Her sammenlignes det med ordren. Prisen ændres aldrig af sig selv – chaufføren bestemmer. */
window.JDTjek=(function(){
var NO=/^(stain|wash-fold|curtains|fill-bag|rug|rug-hand)$/;
/* order.items + services + garments → [{f:bestilt vare,t:vare på fotoet,g:garment,diff}] */
function find(o,services,garments,cat){
 var by={},id={};services.forEach(function(s){by[s.code]=s;id[+s.id]=s});
 var units=[];(o.items||[]).forEach(function(x){var s=id[+x.id];if(!s||NO.test(s.code))return;var pack=s.code==='shirt-5',n=(+x.qty||0)*(pack?5:1);for(var i=0;i<Math.min(n,60);i++)units.push({s:s,code:pack?'shirt':s.code,pack:pack,price:pack?s.price/5:+x.price||+s.price})});
 var G=garments.filter(function(g){return g.photos>0&&g.category!=='rug'}),left=[];
 function take(ok){for(var i=0;i<units.length;i++)if(ok(units[i])){return units.splice(i,1)[0]}return null}
 G.filter(function(g){return g.ai_code&&!take(function(u){return u.code===g.ai_code})}).forEach(function(g){if(!take(function(u){return (g.ai_also||[]).indexOf(u.code)>=0}))left.push(g)});
 var out=[];
 left.filter(function(g){return g.ai_sure&&by[g.ai_code]}).forEach(function(g){var c=cat(g.ai_code),t=by[g.ai_code];
  var u=take(function(u){return cat(u.code)===c})||take(function(){return true});if(!u||u.pack)return;
  if(u.code==='suit'&&/^(blazer|trousers|tux-jacket|tux-trousers|waistcoat)$/.test(t.code))return; /* kun den ene del ses på fotoet */
  var d=+t.price-u.price;if(d)out.push({f:u.s,t:t,g:g,diff:d})});
 return out}
/* små forskelle vises ikke */
var LILLE=50,STOR=500;
function worth(L,total){var up=L.filter(function(x){return x.diff>0}),sum=up.reduce(function(a,x){return a+x.diff},0);return total>=STOR&&sum<=LILLE?L.filter(function(x){return x.diff<0}):L}
/* venter vi stadig på svar for nogle fotos? */
function wait(garments){return garments.filter(function(g){return g.photos>0&&g.category!=='rug'&&!g.ai_at}).length}
return{find:find,worth:worth,wait:wait}})();
