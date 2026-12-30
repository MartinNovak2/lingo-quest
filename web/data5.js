// Slovenian course additions reviewed with the learner. Loaded after data4.js.
// Each entry keeps a short example for future phrase lessons; alternatives are accepted answers.
const SL_EXTRA=[
['yes','Da','Da, razumem.'],['no','Ne','Ne, hvala.'],['goodbye','Nasvidenje','Nasvidenje, se vidimo!'],['please','Prosim','Prosim, pomagaj mi.'],['good morning','Dobro jutro','Dobro jutro vsem!'],['good evening','Dober večer','Dober večer, kako ste?'],['sorry','Oprosti','Oprosti, zamudil sem.'],['excuse me','Oprostite','Oprostite, kje je postaja?'],["you’re welcome",'Ni za kaj','Hvala! – Ni za kaj.'],['good night','Lahko noč','Lahko noč, se vidimo jutri.'],['how are you?','Kako si?','Živjo, kako si?'],
['friend','Prijatelj / prijateljica','On je moj prijatelj.'],['family','Družina','Moja družina je velika.'],['house','Hiša','To je moja hiša.'],['school','Šola','Danes grem v šolo.'],['book','Knjiga','Berem zanimivo knjigo.'],
['bread','Kruh','Rad jem kruh.'],['milk','Mleko','Pijem mleko.'],['apple','Jabolko','Jem jabolko.'],['coffee','Kava','Zjutraj pijem kavo.'],['tea','Čaj','Rad pijem čaj.'],['juice','Sok','En sok, prosim.'],['cheese','Sir','Jem kruh in sir.'],['egg','Jajce','Za zajtrk jem jajce.'],['soup','Juha','Juha je topla.'],
['car','Avto','To je moj avto.'],['bus','Avtobus','Čakam na avtobus.'],['train','Vlak','Vlak prihaja.'],['street','Ulica','Živim v tej ulici.'],['city','Mesto','Ljubljana je lepo mesto.'],
['dog','Pes','Moj pes je prijazen.'],['cat','Mačka','Mačka spi.'],['bird','Ptica','Ptica leti.'],['horse','Konj','Konj teče.'],['fish','Riba','Riba plava v vodi.'],
['sun','Sonce','Danes sije sonce.'],['moon','Luna','Luna je svetla.'],['star','Zvezda','Na nebu je zvezda.'],['sky','Nebo','Nebo je modro.'],['rain','Dež','Zunaj pada dež.'],
['eat','Jesti','Rad jem jabolka.'],['drink','Piti','Pijem vodo.'],['sleep','Spati','Rad dolgo spim.'],['walk','Hoditi','Hodim v šolo.'],['run','Teči','Rad tečem v parku.'],
['big','Velik','To je velika hiša.'],['small','Majhen','To je majhen pes.'],['good','Dober','To je dobra ideja.'],['bad','Slab','To je slab dan.'],['beautiful','Lep','To je lep razgled.'],
['I understand','Razumem','Da, razumem.'],["I don’t understand",'Ne razumem','Oprosti, ne razumem.'],['what?','Kaj?','Kaj je to?'],['where?','Kje?','Kje je šola?'],['why?','Zakaj?','Zakaj pa ne?'],
['mother','Mama','Moja mama kuha.'],['father','Oče','Moj oče dela.'],['brother','Brat','Moj brat je doma.'],['sister','Sestra','Moja sestra bere knjigo.'],['child','Otrok','Otrok se igra.'],
['today','Danes','Danes je lep dan.'],['tomorrow','Jutri','Jutri grem v šolo.'],['yesterday','Včeraj','Včeraj sem bil doma.'],['morning','Jutro','Dobro jutro!'],['evening','Večer','Dober večer!'],
['one','En / ena / eno','Imam eno knjigo.'],['two','Dva / dve','Imam dva psa.'],['three','Tri','Imam tri jabolka.'],['four','Štiri','Imam štiri prijatelje.'],['five','Pet','Imam pet evrov.'],
['red','Rdeča','Rdeča hiša.'],['blue','Modra','Modro nebo.'],['green','Zelena','Zelena trava.'],['yellow','Rumena','Rumeno sonce.'],['black','Črna','Črna mačka.'],
['white','Bela','Bela mačka.'],['orange','Oranžna','Oranžna žoga.'],['purple','Vijolična','Vijolična roža.'],['pink','Roza','Roza majica.'],['brown','Rjava','Rjava miza.'],
['snow','Sneg','Pozimi pada sneg.'],['wind','Veter','Danes piha veter.'],['cloud','Oblak','Na nebu je oblak.'],['summer','Poletje','Poleti je toplo.'],['winter','Zima','Pozimi je mrzlo.'],
['window','Okno','Okno je odprto.'],['door','Vrata','Prosim, zapri vrata.'],['table','Miza','Knjiga je na mizi.'],['chair','Stol','Sedim na stolu.'],['bed','Postelja','Postelja je udobna.'],
['kitchen','Kuhinja','Kuhinja je čista.'],['bathroom','Kopalnica','Kopalnica je velika.'],['room','Soba','Moja soba je urejena.'],['garden','Vrt','Na vrtu rastejo rože.'],['key','Ključ','Kje je moj ključ?'],
['phone','Telefon','Moj telefon je na mizi.'],['computer','Računalnik','Uporabljam računalnik.'],['television','Televizija','Zvečer gledam televizijo.'],['bag','Torba','Moja torba je težka.'],['shoes','Čevlji','Moji čevlji so novi.'],
['socks','Nogavice','Moje nogavice so čiste.'],['belt','Pas','Potrebujem nov pas.'],['gloves','Rokavice','Pozimi nosim rokavice.'],['scarf','Šal','Moj šal je moder.'],['umbrella','Dežnik','Ko dežuje, uporabljam dežnik.'],
['breakfast','Zajtrk','Vsako jutro jem zajtrk.'],['lunch','Kosilo','Kosilo je pripravljeno.'],['dinner','Večerja','Večerja je ob sedmih.'],['hungry','Lačen / lačna','Lačen sem.'],['thirsty','Žejen / žejna','Žejna sem.']
];
const SL_ALTERNATIVES={
 'yes':['ja'],
 'pink':['rožnata'],
 'one':['ena','eno'],
 'two':['dve'],
 'three':['trije'],
 'four':['štirje']
};
W[0].t.sl='Živjo';W[0].alt=['Zdravo'];
const SL_WORDS=[];
SL_EXTRA.forEach(([en,sl,example])=>{
const existing=W.find(w=>w.en===en);
if(existing){existing.t.sl=sl;existing.example=example;existing.alt=SL_ALTERNATIVES[en]||existing.alt||[]}
else{SL_WORDS.push(W.length);W.push({en,em:'📘',t:{sl},r:{},example,alt:SL_ALTERNATIVES[en]||[]})}
});
