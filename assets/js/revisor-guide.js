/* Regnskab → «Sådan virker det»: klar forklaring til revisoren. Samme tekst vises på skærmen og gemmes som PDF (udskriv).
   Ingen beløb, navne eller konti her – filen er offentlig. */
(function(){
const T=[
 ['Salg','Hver ordre får et fakturanummer i én fortløbende række. Det gælder også ekspres. Salget kan hentes som CSV pr. måned, uden kundernes navne.','Løbende'],
 ['Betaling','Kunden betaler med kort, MobilePay, Apple Pay eller Google Pay gennem Stripe. Systemet sammenligner vores betalinger med Stripe og giver besked, hvis noget ikke passer.','Hver halve time'],
 ['Renseriet','Renseriets pris pr. stykke ligger i en fast prisliste. Månedens faktura kan holdes op mod ordrerne.','Hver måned'],
 ['Kvitteringer','Tages som foto eller lægges ind som PDF. Beløb, moms, leverandør og dato læses automatisk og kan rettes af ejeren.','Samme dag'],
 ['Abonnementer','Software, SMS, domæne, telefon og annoncer: hver faktura sendes i sin egen mail til jeres bilagsmail.','Den 1.'],
 ['Kørsel','Kørebogen skrives ud fra dagens stop: dato, adresser, formål og kilometer. Fotos af km-tælleren morgen og aften er kontrollen.','Hver nat'],
 ['Timer','Medarbejdere stempler selv ind og ud. Pauser trækkes fra.','Løbende'],
 ['Moms','Salgsmoms, købsmoms og udenlandske ydelser lægges sammen for kvartalet eller halvåret, klar til kontrol.','Løbende'],
 ['Månedsluk','Sidste måned lukkes, og en rapport med salg, køb, moms og liste over bilag sendes til jer.','Den 1.'],
 ['Backup','Databasen gemmes hver nat. Et helt år med bilag og CSV-filer kan hentes som én ZIP-fil.','Hver nat']];
const R=[
 ['Ejerens løn','I en enkeltmandsvirksomhed får ejeren ikke løn. Han hæver af overskuddet, og det er ikke en udgift.'],
 ['Ansatte','Vi leverer timerne. Lønseddel, skat, ATP, feriepenge og indberetning laves i lønsystemet.'],
 ['Kilometer','Kun dage, der er bekræftet, tælles med. Statens sats bruges, med lavere sats over 20.000 km om året. Månedens rapport er én PDF på én side.'],
 ['Driversnote','Bruges kun som ekstra kontrol. Kørebogen her er den, der gælder. Abonnementet er et almindeligt bilag.'],
 ['Claude og anden software','Købes på firmaets CVR-nummer. Kommer fakturaen fra udlandet uden dansk moms, mærkes den «udland», og momsen beregnes med omvendt betalingspligt.'],
 ['Telefon','Arbejdsnummeret er firmaets. En telefon, der også bruges privat, mærkes sådan, så I kan fordele den.'],
 ['Kortgebyrer','Stripe trækker gebyret, før pengene udbetales. Salget bogføres med det fulde beløb og gebyret som udgift.'],
 ['Køb med egne penge','Mærkes «egne penge», så det kan ses, hvad ejeren skal have tilbage.']];
const V=['Samler salg, betalinger, bilag, kørsel og timer','Beregner moms og lukker måneden','Sender rapport, kørebog og fakturaer','Svarer på spørgsmål direkte på bilaget'];
const I=['Bogfører i jeres registrerede bogføringssystem','Afstemmer banken','Kontrollerer momsen og indberetter den','Laver løn, hvis der er ansatte','Laver årsregnskab og skatteoplysninger'];
const N=['Kontoudtoget fra banken lægges ind af ejeren én gang om måneden.','Tilbagebetalinger til kunder ses i Stripe. De skal krediteres i bogføringen.','Beløb, der er læst automatisk fra et foto, kan være forkerte. Bilaget gælder altid.','Dette system er ikke et registreret bogføringssystem. Den officielle bogføring ligger hos jer.'];
const M=[['Den 1. om natten','Måneden lukkes, og rapporten sendes.'],['Den 1. om formiddagen','Kørebog og fakturaer sendes.'],['Derefter','I bogfører, markerer bilag som «Bogført» og stiller spørgsmål på bilaget.'],['Ved momsperiodens slut','I kontrollerer tallene under Moms og indberetter.']];
const css=`<style>.rg{display:grid;gap:14px;max-width:820px}.rg h2{margin-bottom:8px}.rg p{line-height:1.55}.rg ul{margin:0;padding-left:20px;display:grid;gap:6px}.rg dl{margin:0;display:grid}.rg dl>div{display:grid;grid-template-columns:170px minmax(0,1fr) 118px;gap:4px 16px;padding:10px 0;border-top:1px solid var(--line)}.rg dl>div:first-child{border-top:0}.rg dl.to>div{grid-template-columns:200px minmax(0,1fr)}.rg dt{font-weight:650}.rg dd{margin:0}.rg dd.w{color:var(--soft);text-align:right;font-size:14px}.rg .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:640px){.rg dl>div,.rg dl.to>div{grid-template-columns:minmax(0,1fr) auto}.rg dl>div dd:not(.w){grid-column:1/-1}.rg dl>div dd.w{grid-row:1;grid-column:2}.rg .two{grid-template-columns:1fr}}
@media print{:root{color-scheme:light!important}@page{size:A4;margin:12mm 15mm}body{background:#fff!important}#app>*:not(main):not(:has(.rg)),.top,#tabs,#monthbar,.rg .noprint,.toast{display:none!important}main{padding:0!important}.rg{max-width:none;gap:10px;font-size:10.5pt}.rg .card{border:0;border-top:1px solid #c9a45a;border-radius:0;padding:8px 0 0}.rg dl>div{break-inside:avoid;padding:4px 0}.rg h2{break-after:avoid}.rg .two>*{break-inside:avoid}}</style>`;
const dl=(rows,w)=>`<dl class="${w?'':'to'}">${rows.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd>${w?`<dd class="w">${r[2]}</dd>`:''}</div>`).join('')}</dl>`,ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
window.JDGuide={html:()=>`${css}<div class="rg"><div class="head" style="margin:0"><div><h1>JustDry: sådan virker regnskabet</h1><p>Til revisoren. Renseri med afhentning og levering, solgt online til kunder i Danmark.</p></div><button class="btn line noprint" type="button" data-act="guidepdf">Gem som PDF</button></div>
<p class="note" style="margin:0">Beskrivelsen gælder, når JustDry har sit eget CVR-nummer. Indtil da hører JustDry under Stjerne Skrædderi.</p>
<section class="card"><h2>Det sker automatisk</h2>${dl(T,1)}</section>
<section class="card"><h2>Reglerne</h2>${dl(R)}</section>
<div class="two"><section class="card"><h2>Det gør vi</h2>${ul(V)}</section><section class="card"><h2>Det gør I</h2>${ul(I)}</section></div>
<section class="card"><h2>Det skal I være opmærksomme på</h2>${ul(N)}</section>
<section class="card"><h2>Månedens gang</h2>${dl(M)}</section>
<section class="card"><h2>Jeres adgang</h2><p>I får jeres eget login med to-trins-kode. I kan se og hente alt, markere bilag som bogført, stille spørgsmål og skrive til ejeren. Kundernes navne vises ikke. Kørselsrapporten indeholder de adresser, en kørebog skal have.</p></section></div>`};
})();
