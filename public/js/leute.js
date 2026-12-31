// Leute, die an den Orten leben, warten, arbeiten oder krank im Bett liegen. Texte stehen in gespraeche.js
import {LEUTE} from './menschen.js';import {S,rel} from './stand.js';import {N,D,spiel} from './regie.js';import {schnack} from './gespraeche.js';
Object.assign(LEUTE,{
 // Besuch in der Sprechstunde
 spBauer:{jacke:'arbeit',hosen:'cargo',hose:'#3d3a30',schuhe:'stiefel',schnitt:0,bartl:.7,w:1.12,taille:.206,saum:.8,mantel:'#4d5a3c',hemd:'#8a4a36',haut:'#c08a70',haar:'#8c8478',bart:'#8c8478',muetze:'#4a4436'},
 spMaedchen:{jacke:'daune',hosen:'jeans',hose:'#4a5a78',schuhe:'leinen',schuh:'#d8b04a',pulli:1,frau:1,kind:1,w:.82,taille:.138,s:.72,saum:.8,mantel:'#a8483a',hemd:'#e6d8b8',guertel:0,haut:'#d6ae96',haar:'#b8864a',fr:'zopf'},
 spSoldat:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',w:1.0,schnitt:1,saum:.84,mantel:'#454b38',hose:'#454b38',haar:'#6a4c34',haut:'#cba088'},
 spZuechter:{jacke:'sakko',hosen:'anzug',hose:'#2a2c34',schuhe:'derby',schnitt:1,w:1.0,taille:.182,saum:.82,mantel:'#5a4636',hemd:'#e2ddd0',haut:'#c8987e',haar:'#2c241e',brille:1},
 spSchaefer:{jacke:'mantel',hosen:'stoff',hose:'#3a362e',schuhe:'wander',schnitt:0,bartl:1.2,w:1.0,taille:.184,saum:.5,mantel:'#4b4a3c',hemd:'#7c7258',haut:'#b9876c',haar:'#a49c90',bart:'#a49c90',muetze:'#38352c'},
 spJunge:{jacke:'hoodie',hosen:'jeans',hose:'#38445a',schuhe:'lauf',schuh:'#3f7a8a',kind:1,w:.84,taille:.142,s:.74,saum:.82,mantel:'#8a7a3a',hemd:'#d0c8b0',guertel:0,haar:'#6a4326',haut:'#d2a88e'},
 spFahrer:{jacke:'jeans',hosen:'jeans',hose:'#2e3a4c',schuhe:'wander',schnitt:0,bartl:.9,w:1.12,taille:.214,saum:.82,mantel:'#39424c',hemd:'#8f3c34',haut:'#c4937a',haar:'#4a3526',bart:'#5a3e2a',muetze:'#2f4a63'},
 spNitschke:{jacke:'strick',hosen:'stoff',hose:'#4a443a',schuhe:'halb',schnitt:1,w:.92,taille:.17,s:.96,saum:.72,mantel:'#6a5f4c',hemd:'#d8d2c2',guertel:0,haut:'#cda58e',haar:'#cfcac0',brille:1,traurig:1},
 // Menschen in der Menge: eigene Gesichter und Kleidung, damit niemand aus der Handlung doppelt herumsteht
 passant1:{jacke:'daune',hosen:'jeans',hose:'#2f3b50',schuhe:'wander',schnitt:0,bartl:.4,w:1.04,taille:.186,saum:.82,mantel:'#2f4a63',hemd:'#8c8778',guertel:0,haut:'#c79a80',haar:'#6a4a32',bart:'#6a4a32'},
 passant2:{jacke:'mantel',hosen:'stoff',hose:'#33302c',schuhe:'halb',schnitt:0,w:1.0,taille:.184,saum:.6,mantel:'#4a4d46',hemd:'#cfc7b4',guertel:0,haut:'#cba08a',haar:'#a7a29a',muetze:'#3b3a36'},
 passant3:{jacke:'regen',hosen:'cargo',hose:'#4a4a3c',schuhe:'sneaker',pulli:1,schnitt:1,w:.97,taille:.17,saum:.76,mantel:'#7a5a26',hemd:'#3b444c',guertel:0,haut:'#8a6146',haar:'#17130f'},
 passant4:{jacke:'jeans',hosen:'stoff',hose:'#2a2a2e',schuhe:'chelsea',schnitt:0,bartl:.9,w:1.07,taille:.192,saum:.84,mantel:'#3d5068',hemd:'#8a4036',guertel:0,haut:'#c08f74',haar:'#1f1a16',bart:'#2b221c'},
 passantin1:{jacke:'mantel',hosen:'eng',hose:'#26262c',schuhe:'stiefelette',frau:1,w:.89,taille:.152,s:.94,saum:.56,mantel:'#7d2f34',hemd:'#d8d0c0',haut:'#cda690',haar:'#3a2a20',fr:'bob'},
 passantin2:{jacke:'daune',hosen:'jeans',hose:'#3a4a60',schuhe:'lauf',frau:1,w:.95,taille:.17,s:.95,saum:.8,mantel:'#4f6a5a',hemd:'#b7ad9a',guertel:0,haut:'#c79a84',haar:'#b2875a',fr:'zopf'},
 passantin3:{jacke:'strick',hosen:'stoff',hose:'#3a3334',schuhe:'halb',frau:1,w:.97,taille:.172,s:.93,saum:.72,mantel:'#6a5a78',hemd:'#d6cfbf',guertel:0,haut:'#cda892',haar:'#bdb8b0',fr:'dutt'},
 passantin4:{jacke:'parka',hosen:'cargo',hose:'#4b4638',schuhe:'wander',pulli:1,frau:1,w:.91,taille:.156,s:.95,saum:.72,mantel:'#39424c',hemd:'#a8573a',guertel:0,haut:'#7d5640',haar:'#14100e',fr:'lang'},
 postbote:{jacke:'regen',hosen:'stoff',hose:'#232c3e',schuhe:'wander',pulli:1,schnitt:1,bartl:.45,w:1.02,taille:.182,saum:.8,mantel:'#d2a51c',hemd:'#2a3448',guertel:0,haut:'#c49880',haar:'#5a3d28',bart:'#5a3d28',muetze:'#232c3e'},
 ronny:{jacke:'arbeit',hosen:'jeans',hose:'#35425a',schuhe:'wander',pulli:1,schnitt:1,bartl:.5,w:1.06,taille:.188,saum:.84,mantel:'#4a5a3e',hemd:'#8f8b80',guertel:0,haut:'#c4957c',haar:'#7a5a3a',bart:'#7a5a3a'},
 pietsch:{jacke:'strick',hosen:'stoff',hose:'#22262e',schuhe:'halb',schnitt:0,bartl:.4,w:1.1,taille:.204,saum:.82,mantel:'#2c3f58',hemd:'#c8d0d8',krawatte:'#7a2f28',guertel:0,haut:'#c99a80',haar:'#8f8a80',bart:'#8f8a80',muetze:'#22304a'},
 nadja:{jacke:'regen',hosen:'jeans',hose:'#2f3d52',schuhe:'lauf',pulli:1,frau:1,w:.88,taille:.146,s:.95,saum:.72,mantel:'#b8902c',hemd:'#3a4248',guertel:0,haut:'#c79e86',haar:'#c0a070',fr:'zopf'},
 wartefrau:{jacke:'mantel',hosen:'stoff',hose:'#3a3034',schuhe:'halb',frau:1,w:.95,taille:.164,s:.94,saum:.58,mantel:'#59404a',hemd:'#c6bca8',guertel:0,haut:'#c9a08a',haar:'#8a6a4a',fr:'bob'},
 domaschke:{jacke:'mantel',hosen:'anzug',hose:'#3f3b34',schuhe:'derby',schuh:'#5a3420',schnitt:0,w:1.0,taille:.18,saum:.55,mantel:'#6a5a44',hemd:'#d8d0bc',krawatte:'#4a5a3a',haut:'#c8a08a',haar:'#d0ccc4',fr:'kranz',brille:1},
 rieger:{jacke:'daune',hosen:'stoff',hose:'#3a3440',schuhe:'sneaker',frau:1,w:.98,taille:.176,s:.94,saum:.74,mantel:'#7a3a4e',hemd:'#d4cbb8',guertel:0,haut:'#cba58e',haar:'#6a4a34',fr:'bob',brille:1,koffer:'beutel'},
 student:{jacke:'hoodie',hosen:'eng',hose:'#2a3040',schuhe:'leinen',schuh:'#d8d4c8',pulli:1,schnitt:1,bartl:.3,w:.94,taille:.162,saum:.8,mantel:'#5a6a4a',hemd:'#2a2e33',guertel:0,haut:'#cba48c',haar:'#5a4028',bart:'#6a4c34',brille:1,hörer:'#a8402e'},
 nachbar:{jacke:'leder',hosen:'jeans',hose:'#3a4454',schuhe:'sneaker',pulli:1,schnitt:1,bartl:.9,w:1.08,taille:.194,saum:.82,mantel:'#3a3230',hemd:'#7a5a3a',guertel:0,haut:'#8e6448',haar:'#1c1816',bart:'#1c1816'},
 gurkenfrau:{jacke:'strick',hosen:'stoff',hose:'#4a463c',schuhe:'gummi',schuh:'#3a4a3a',frau:1,w:1.0,taille:.182,s:.93,saum:.72,mantel:'#5a7050',hemd:'#e0d8c4',guertel:0,schürze:'#c9c2a8',haut:'#cf9f86',haar:'#a0988a',fr:'dutt'},
 barfrau:{jacke:'hemd',hosen:'eng',hose:'#17181c',schuhe:'stiefelette',frau:1,w:.88,taille:.146,s:.97,saum:.8,mantel:'#1f2126',hemd:'#e2dcd0',guertel:0,haut:'#b98a70',haar:'#17120f',fr:'bob'},
 sobota:{jacke:'strick',hosen:'stoff',hose:'#4a463c',schuhe:'halb',schnitt:0,w:.98,taille:.184,saum:.76,mantel:'#6a6a52',hemd:'#dcd8c8',krawatte:'#5a3a34',guertel:0,haut:'#c79c84',haar:'#6a645a',fr:'kranz',brille:1},
 wuttke:{jacke:'arbeit',hosen:'arbeit',hose:'#4a4a3a',schuhe:'gummi',pulli:1,schnitt:0,bartl:1.1,w:1.04,taille:.194,saum:.8,mantel:'#4a5238',hemd:'#8a7a5a',guertel:0,haut:'#c08a72',haar:'#b0aca4',bart:'#b8b4ac',muetze:'#4a4032'},
 nadine:{jacke:'parka',hosen:'legging',hose:'#2a2c34',schuhe:'sneaker',schuh:'#c8c4bc',pulli:1,frau:1,w:.88,taille:.15,s:.95,saum:.72,mantel:'#6a7a70',hemd:'#c8a0a0',guertel:0,haut:'#d0a890',haar:'#b8885a',fr:'zopf'},
 baum:{jacke:'strick',hosen:'stoff',hose:'#2f3a44',schuhe:'halb',frau:1,w:.98,taille:.174,s:.94,saum:.78,mantel:'#3f6a74',hemd:'#eceade',guertel:0,haut:'#cba28a',haar:'#4a3428',fr:'bob',brille:1},
 kossack:{jacke:'hemd',hosen:'stoff',hose:'#8a9aa0',schuhe:'halb',pulli:0,schnitt:1,bartl:.9,w:1.04,taille:.19,saum:.8,mantel:'#a8b8bc',hemd:'#dfe6e4',guertel:0,haut:'#c89a84',haar:'#9a948a',bart:'#a8a298'},
 kranker:{jacke:'hemd',hosen:'stoff',hose:'#8a9aa0',schuhe:'halb',schnitt:0,w:.98,taille:.178,saum:.8,mantel:'#b4c0c2',hemd:'#dfe6e4',guertel:0,haut:'#d0aa98',haar:'#c8c4bc',fr:'kranz'},
 kranker2:{jacke:'hemd',hosen:'stoff',hose:'#8a9aa0',schuhe:'halb',schnitt:1,bartl:.6,w:1.02,saum:.8,mantel:'#a8b4b8',hemd:'#dfe6e4',guertel:0,haut:'#a87a5e',haar:'#1a1614',bart:'#1a1614'},
 kranke:{jacke:'hemd',hosen:'stoff',hose:'#8a9aa0',schuhe:'halb',frau:1,w:.9,taille:.156,s:.94,saum:.8,mantel:'#c4b8bc',hemd:'#eae4e0',guertel:0,haut:'#d4b09c',haar:'#7a5236',fr:'lang'},
 pfleger:{jacke:'kasack',hosen:'stoff',schuhe:'clog',schnitt:1,bartl:.7,w:1.02,taille:.176,saum:.84,mantel:'#3f6a74',hose:'#3f6a74',zu:1,guertel:0,haut:'#a8785a',haar:'#17120f',bart:'#17120f'},
 petzold:{jacke:'sakko',hosen:'eng',hose:'#2c2f38',schuhe:'stiefelette',pulli:1,frau:1,w:.92,taille:.156,s:.96,saum:.8,mantel:'#8a5a34',hemd:'#e4dccc',guertel:0,haut:'#d0a68e',haar:'#a8542c',fr:'dutt'},
 krautz:{jacke:'mantel',hosen:'stoff',hose:'#3a3a34',schuhe:'halb',schnitt:0,bartl:.5,w:.94,taille:.172,s:.97,saum:.56,mantel:'#3f4a44',hemd:'#c8c0ac',haut:'#c49a84',haar:'#dcd8d0',bart:'#dcd8d0',muetze:'#2f3634'},
 zschornack:{jacke:'sakko',hosen:'anzug',hose:'#2a1f24',schuhe:'derby',schnitt:0,w:.92,taille:.166,saum:.8,mantel:'#5a2430',hemd:'#e8e2d2',krawatte:'#1c1c20',guertel:0,haut:'#cda690',haar:'#a8a298',fr:'kranz'},
 estelle:{jacke:'leder',hosen:'eng',hose:'#1c1e24',schuhe:'stiefelette',frau:1,pulli:1,w:.84,taille:.138,s:.97,saum:.8,mantel:'#5a3420',hemd:'#e4dccc',guertel:0,haut:'#c89a7c',haar:'#2a1c16',fr:'bob',schal:'#a8322a'},
 mrosk:{jacke:'strick',hosen:'stoff',hose:'#3a2f34',schuhe:'halb',frau:1,w:1.02,taille:.186,s:.92,saum:.76,mantel:'#8a6a2c',hemd:'#e0d4bc',guertel:0,haut:'#c89a80',haar:'#c4beb4',fr:'bob',brille:1},
 horst:{jacke:'arbeit',hosen:'stoff',hose:'#3a3f48',schuhe:'halb',schnitt:0,bartl:.6,w:1.08,taille:.2,saum:.82,mantel:'#4a5a6a',hemd:'#c8b48a',guertel:0,haut:'#c08c74',haar:'#a8a49a',fr:'kranz',bart:'#b0aca4'},
 hilde:{jacke:'strick',hosen:'stoff',hose:'#4a4450',schuhe:'halb',frau:1,w:.92,taille:.166,s:.88,saum:.66,mantel:'#7a5a86',hemd:'#ece4d4',guertel:0,haut:'#d0ac98',haar:'#e0dcd4',fr:'dutt',brille:1},
 timo:{jacke:'daune',hosen:'jeans',hose:'#3a4a60',schuhe:'lauf',schuh:'#3f7a4a',kind:1,w:.86,taille:.148,s:.74,saum:.8,mantel:'#b84a2c',hemd:'#d8d0b8',guertel:0,haut:'#d0a68e',haar:'#c09458'},
 giovanni:{jacke:'hemd',hosen:'stoff',hose:'#23262c',schuhe:'derby',schnitt:0,bartl:.7,w:1.06,taille:.198,saum:.82,mantel:'#e4e0d6',hemd:'#e4e0d6',guertel:0,schürze:'#8a2f2a',haut:'#b8845e',haar:'#8a867e',bart:'#9a968e'},
 wojcik:{jacke:'parka',hosen:'cargo',hose:'#3a4238',schuhe:'wander',pulli:1,frau:1,w:.92,taille:.156,s:.97,saum:.7,mantel:'#3a4f6a',hemd:'#c84a34',guertel:0,haut:'#d0a88e',haar:'#c8b088',fr:'zopf',koffer:0},
 jasmin:{jacke:'jeans',hosen:'cargo',hose:'#4a3a2a',schuhe:'lauf',pulli:1,frau:1,w:.88,taille:.148,s:.96,saum:.82,mantel:'#a8642c',hemd:'#e0c050',guertel:0,haut:'#8e6044',haar:'#120e0c',fr:'zopf',muetze:'#4a2f1c'},
 kubitz:{jacke:'mantel',hosen:'stoff',hose:'#3a3640',schuhe:'halb',frau:1,w:.9,taille:.168,s:.86,saum:.46,mantel:'#7a7264',hemd:'#e0d8c8',guertel:0,haut:'#d4b09c',haar:'#ece8e0',fr:'bob',schal:'#a85a6a'},
 karsten:{jacke:'arbeit',hosen:'arbeit',hose:'#22283a',schuhe:'stiefel',schnitt:1,bartl:.8,w:1.1,taille:.194,saum:.8,mantel:'#22283a',hemd:'#8a2f2a',guertel:0,haut:'#c4957c',haar:'#4a3222',bart:'#5a3c28'},
 mihai:{jacke:'hoodie',hosen:'arbeit',hose:'#4a4a3c',schuhe:'gummi',pulli:1,schnitt:1,bartl:.4,w:.96,taille:.166,saum:.8,mantel:'#5a3f3a',hemd:'#8a8a7a',guertel:0,haut:'#b88a6a',haar:'#1a1512',bart:'#2a201a',muetze:'#6a6a5a'},
 samira:{jacke:'daune',hosen:'jeans',hose:'#22262e',schuhe:'sneaker',schuh:'#e0dcd2',pulli:1,frau:1,w:.84,taille:.14,s:.93,saum:.8,mantel:'#2c2c34',hemd:'#8ab0a0',guertel:0,haut:'#a8785a',haar:'#17110e',fr:'lang'},
 boehme:{jacke:'parka',hosen:'jeans',hose:'#33435c',schuhe:'sneaker',pulli:1,frau:1,w:.96,taille:.168,s:.95,saum:.7,mantel:'#5a4a6a',hemd:'#d0c0a0',guertel:0,haut:'#cfa48c',haar:'#8a5a38',fr:'dutt'},
 gast1:{jacke:'sakko',hosen:'jeans',hose:'#3a4454',schuhe:'derby',schnitt:1,w:1,taille:.18,saum:.8,mantel:'#5a5f5a',hemd:'#c8ccc4',guertel:0,haut:'#c49a82',haar:'#3a2c22',brille:1},
 gast2:{jacke:'strick',hosen:'stoff',hose:'#2f3440',schuhe:'halb',frau:1,w:.92,taille:.158,s:.95,saum:.74,mantel:'#8a7a52',hemd:'#e4dccc',guertel:0,haut:'#a87a5c',haar:'#1c1613',fr:'lang'},
 gast3:{jacke:'mantel',hosen:'jeans',hose:'#3a4048',schuhe:'wander',pulli:1,schnitt:0,bartl:1,w:1.06,taille:.196,saum:.56,mantel:'#3a4246',hemd:'#7a4a34',haut:'#c89c86',haar:'#8a8680',bart:'#8a8680'},
});
LEUTE.junaB={...LEUTE.juna,jacke:'hemd',pulli:0,mantel:'#a8bcc8',hemd:'#e4e8e4',schal:0,saum:.8};
// Wer wo ist. sitzt: auf einem Stuhl, bett: liegt im Klinikbett (x, z des Betts)
const still={sitzt:1,still:1,rad:.4},R=-1.57;
export function figurenL(o){const s=S.st,p=S.ph,L=[],F=(id,l,x,z,r,x2={})=>L.push({id,l,x,z,r,tun:x2.sag?()=>spiel(...[].concat(x2.sag)):()=>schnack(id),...x2});const wach=p<3,krieg=s>10&&S.k?.krieg;
 if(o=='amt'){F('am1','sobota',11.3,2.3,0,{lauf:0});const b=(i,x=18.17)=>[x,3.1+(i-2)*.56];if(p<2){F('am2','wuttke',...b(0),R,{...still,dabei:['hahnkarton',.56,.452,.02,1.6]});F('am3','nadine',...b(4),R,still)}F('b4','wartefrau',...b(2),R,still)}
 if(o=='rathaus'){F('ra1','petzold',15.4,2.15,0,{lauf:0});if(p<2)F('ra2','krautz',19.92,4.52,R,still)}
 if(o=='klinik'){F('kl1','baum',21.5,1.45,0);F('kl3','pfleger',14.2,7.6,-1.2,{lauf:.6});const B=(id,l,x,wach_,sag)=>F(id,l,x,2.1,0,{bett:1,wach:wach_,sag,still:1,lauf:0,rad:.3});
  if(s<11){B('pt1','kranker',1.4,0,'Er schläft mit offenem Mund. Auf dem Nachttisch steht ein Glas Wasser, das niemand angerührt hat.');B('pt2','kranker2',4.3,0,'Er redet im Schlaf, sehr leise. Du verstehst nur „warm“ und eine Zahl.');B('pt4','kranke',10.1,0,'Sie antwortet im Schlaf auf etwas, das niemand gefragt hat. Der Monitor zählt mit.')}B('kl2','kossack',7.2,1);
  if(p<3&&s<12){F('x1','gast3',18.18,3.04,1.57,{...still,sag:'Er hustet in die Armbeuge und hebt entschuldigend die Hand.'});F('x2','gast2',25.52,5.28,R,{...still,sag:'Auf ihrem Schoß liegt eine Tasche mit einem Schlafanzug. Sie hält sie fest wie etwas, das weglaufen könnte.'})}}
 if(o=='hotel'){F('ho1','zschornack',17,1.4,0);if(s>=1)F('ho2','estelle',16.14,5.2,R,still);if(p>=2)F('x3','gast1',10.0,7.44,R,{...still,x:9.94,sag:'Er liest dieselbe Seite der Zeitung, seit du hereingekommen bist.'})}
 if(o=='gasthof'&&p>=1){F('ga1','mrosk',4.6,7.16,0,still);F('ga2','horst',5.74,8,R,still)}
 if(o=='platte'){F('pl1','hilde',7.4,5.6,-.4,{lauf:.6});if(p<3)F('pl2','timo',9.45,7.7,-1.2,{lauf:0})}
 if(o=='laden'&&p<3)F('la1','boehme',8.4,6.1,-2.4,{lauf:.6});
 if(o=='landtag'&&s==10){const sag='Jemand auf den Zuschauerplätzen hält den Finger vor die Lippen. Es geht gleich los.';[['x4','gast1',4.44,7.64],['x5','gast2',2.76,9.04],['x6','gast3',11.56,7.64],['x7','boehme',13.24,9.04]].forEach(([i,l,x,z])=>F(i,l,x,z,3.14,{...still,sag}))}
 if(o=='goernitz'){if(p<3)F('go1','giovanni',...PLATZ.go1,0,{lauf:.6});F('go2','wojcik',...PLATZ.go2,1,{lauf:1});if(p<2)F('go3','jasmin',...PLATZ.go3,2,{lauf:1})}
 if(o=='kaltenbruck'){if(p<2)F('kb1','kubitz',...PLATZ.kb1,-.6,{lauf:.6});F('kb2','karsten',...PLATZ.kb2,.4,{lauf:1})}
 if(o=='bahnhof'){if(p<3&&s<10)F('bf2','jentsch',19.0,10.42,0,still);if(p<3)F('x8','reisende',46.95,10.37,0,{...still,sag:'Sie hat ein Buch auf dem Schoß und liest es rückwärts. Anders wäre sie schon durch.'});if(s>=4)F('x9','soldat',28.4,24.7,0,{lauf:0,sag:'Er zählt die Wagen. Es sind jedes Mal vier, und jedes Mal wirkt er erleichtert.'})}
 if(o=='hochwald'&&p<3)F('hw1','mihai',...PLATZ.hw1,1,{lauf:1});
 if(o=='sued'&&s!=3)F('sd1','samira',...PLATZ.sd1,2,{lauf:1});
 return L}
export const PLATZ={go1:[42.2,10.8],go2:[31,22.4],go3:[12,17],kb1:[39.8,17],kb2:[15.6,18.4],hw1:[37,11.6],sd1:[25,19]};
// Leute unterwegs, an den Straßen zwischen den Orten
Object.assign(LEUTE,{
 kretsch:{jacke:'arbeit',hosen:'arbeit',hose:'#3f4a3a',schuhe:'gummi',schuh:'#2f3a30',pulli:1,schnitt:0,bartl:1.0,w:1.12,taille:.206,saum:.84,mantel:'#3f4a3a',hemd:'#a8583a',guertel:0,haut:'#c08468',haar:'#a8a298',bart:'#b0a89c',muetze:'#4a4a3a'},
 dani:{jacke:'arbeit',hosen:'jeans',hose:'#2f3a4c',schuhe:'sneaker',schuh:'#d8d4c8',pulli:1,frau:1,w:.96,taille:.166,s:.96,saum:.82,mantel:'#a83a2a',hemd:'#23262a',guertel:0,haut:'#c99a80',haar:'#7a2f24',fr:'zopf'},
 hanschke:{jacke:'mantel',hosen:'stoff',hose:'#4a4440',schuhe:'halb',frau:1,w:.9,taille:.168,s:.86,saum:.5,mantel:'#6a3a44',hemd:'#ece4d4',guertel:'#4e2a32',haut:'#d2ac96',haar:'#e4e0d8',fr:'dutt',brille:1,schal:'#c9b88a'},
 nowotnik:{fernglas:[[.079,1.29],[.079,1.38],[.083,1.45,.088],[.089,1.505,.035],[.084,1.525,-.035],[.052,1.515,-.088],[0,1.508,-.108]],jacke:'parka',hosen:'stoff',hose:'#4a4a3c',schuhe:'wander',pulli:1,schnitt:0,bartl:.8,w:.96,taille:.178,s:.97,saum:.7,mantel:'#5a6248',hemd:'#8a8a78',guertel:0,haut:'#c0927a',haar:'#d4d0c8',bart:'#d8d4cc',muetze:'#4a5038'},
 elli:{jacke:'strick',hosen:'stoff',hose:'#33383f',schuhe:'halb',frau:1,w:1.08,taille:.204,s:.95,saum:.76,mantel:'#c05a3a',hemd:'#f0e8d8',guertel:0,schürze:'#e4dcc8',haut:'#d0a088',haar:'#c9a060',fr:'dutt'},
 marlies:{jacke:'strick',hosen:'jeans',hose:'#2f3440',schuhe:'halb',frau:1,w:1.0,taille:.188,s:.95,saum:.76,mantel:'#3f5f6a',hemd:'#e8dcc8',guertel:0,schürze:'#a8342a',haut:'#c89a80',haar:'#8a2f24',fr:'dutt',schal:'#d8c48a'},
 jentsch:{jacke:'mantel',hosen:'stoff',hose:'#3a3c44',schuhe:'halb',schnitt:0,bartl:.7,w:.96,taille:.182,s:.96,saum:.56,mantel:'#3c4654',hemd:'#d8d4c8',krawatte:'#6a2a2a',haut:'#caa08c',haar:'#d0ccc4',bart:'#d0ccc4',muetze:'#2a3240',brille:1},
 reisende:{jacke:'mantel',hosen:'jeans',hose:'#2c3850',schuhe:'wander',pulli:1,frau:1,w:.92,taille:.158,s:.96,saum:.6,mantel:'#8a5a3a',hemd:'#c9c4b0',guertel:0,haut:'#b98a6c',haar:'#2a1c16',fr:'bob',schal:'#5a7a72'},
 fine:{jacke:'regen',hosen:'arbeit',hose:'#4a5240',schuhe:'gummi',schuh:'#5a3a2a',pulli:1,frau:1,w:.9,taille:.152,s:.97,saum:.7,mantel:'#c9a03a',hemd:'#5a6a7a',guertel:0,haut:'#cb9c80',haar:'#8a4a2a',fr:'zopf',muetze:'#3f5a5a'},
 quast:{jacke:'mantel',hosen:'stoff',hose:'#5a5444',schuhe:'wander',schnitt:0,bartl:.5,w:.92,taille:.166,s:.98,saum:.6,mantel:'#8a7a5a',hemd:'#dcd8c8',krawatte:'#5a3a2a',haut:'#caa08a',haar:'#dcd8d0',bart:'#dcd8d0',fr:'kranz',brille:1},
 kunze:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',pulli:0,schnitt:0,bartl:.9,w:1.16,taille:.214,saum:.84,mantel:'#454b38',hose:'#454b38',zu:1,schürze:'#d8d4c8',haut:'#c88c72',haar:'#5a4030',bart:'#6a4a36',muetze:'#3f4534'},
 lippert:{jacke:'strick',hosen:'stoff',hose:'#5a5648',schuhe:'clog',schuh:'#3f6a4a',schnitt:0,bartl:.3,w:1.02,taille:.194,s:.98,saum:.76,mantel:'#4f6a5a',hemd:'#d8c8a0',guertel:0,haut:'#cf9a80',haar:'#b8b2a8',fr:'kranz',brille:1},
 // Polnisches Heer: kräftiges Grün, eigener Zuschnitt
 mazur:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',schnitt:0,bartl:1.0,w:1.16,taille:.2,s:1.02,saum:.84,mantel:'#4a5a34',hose:'#4a5a34',weste:'#39442a',zu:1,haut:'#b9826a',haar:'#4a3a2e',bart:'#4e3c30',helm:'#50603a',helmzeug:'halter',flagge:['#e8e6e0','#c0202c'],gewehr:1},
 baran:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',schnitt:1,bartl:.8,w:1.12,taille:.196,s:1.0,saum:.84,mantel:'#4a5a34',hose:'#4a5a34',weste:'#39442a',zu:1,haut:'#c4937c',haar:'#8a6a44',bart:'#8a6a48',helm:'#50603a',helmzeug:'schutzbrille',flagge:['#e8e6e0','#c0202c'],gewehr:1},
 plsoldat:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',schnitt:1,bartl:.5,w:1.08,saum:.84,mantel:'#4a5a34',hose:'#4a5a34',weste:'#39442a',zu:1,haut:'#b98a72',haar:'#2a2220',bart:'#2e2623',helm:'#50603a',helmzeug:'halter',flagge:['#e8e6e0','#c0202c'],gewehr:1},
 plsoldat2:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',schnitt:0,bartl:1.2,w:1.18,taille:.21,s:1.03,saum:.84,mantel:'#4a5a34',hose:'#4a5a34',weste:'#39442a',zu:1,haut:'#c08a74',haar:'#6a4a34',bart:'#7a5a40',helm:'#50603a',flagge:['#e8e6e0','#c0202c']},
 wilk:{jacke:'uniform',hosen:'tarn',schuhe:'stiefel',schnitt:1,w:.98,taille:.168,s:.98,saum:.84,mantel:'#4a5a34',hose:'#4a5a34',zu:1,haut:'#d0a48c',haar:'#a8804a',muetze:'#46552f'},
});
