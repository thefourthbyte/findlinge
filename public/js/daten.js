// Wesen, Attacken, Gegenstände. Fünf Elemente, jedes schlägt genau zwei und unterliegt genau zwei.
export const EL=['Glut','Kraut','Wasser','Erde','Strom'],EF={Glut:'#ff8a3a',Kraut:'#9ab85a',Wasser:'#6fb0c8',Erde:'#b8a07a',Strom:'#8fe0ff',Körper:'#c3c8c6'};
export const wirkt=(a,b)=>{const i=EL.indexOf(a),j=EL.indexOf(b);if(i<0||j<0||i==j)return 1;const d=(j-i+5)%5;return d==1||d==3?1.45:.7};
// art: schnell, normal, schwer, stör
export const ATT={
 Glut:[['Funkenbiss',9],['Glutstoß',15],['Schlackewurf',27],['Ascheschleier','Der nächste Treffer des Gegners wird schwächer.']],
 Kraut:[['Dornhieb',9],['Wurzelstoß',15],['Stammbruch',27],['Harzfessel','Der Gegner kann zwei Runden nicht weit ausholen.']],
 Wasser:[['Schnapper',9],['Strudelhieb',15],['Grundwelle',27],['Unterkühlen','Kostet den Gegner drei Ausdauer.']],
 Erde:[['Steinschlag',9],['Grabhieb',15],['Abbruch',27],['Verschanzen','Zwei Runden lang ein Drittel weniger Schaden.']],
 Strom:[['Zucken',9],['Kabelbiss',15],['Überspannung',27],['Kriechstrom','Der Gegner setzt mit etwas Glück eine Runde aus.']],
};
export const KOST=[2,3,5,3],ARTN=['schnell','normal','schwer','stört'];
// hp, Angriff, Abwehr, Tempo · tr = Gemüt (angst, hunger, revier, schmerz) · zu = [Reifeform, Vertrauen, Stufe]
const w=(n,el,hp,a,d,t,tr,cov,txt,zu)=>({n,el,hp,a,d,t,tr,cov,txt,zu});
export const WESEN={
 glimmolch:w('Glutmolch','Glut',44,11,9,10,'angst','Erde','Feuersalamander, dessen Drüsen Schwelgas speichern. Legt sich zum Schlafen auf Heizungsrohre.',['schlackwaran',62,2]),
 schlackwaran:w('Schlackwaran','Glut',68,14,13,8,'revier','Erde','Trägt erkaltete Schlacke als Panzer. Wächst nur, wenn er sich sicher fühlt.'),
 fliessotter:w('Fließotter','Wasser',42,10,9,13,'hunger','Kraut','Lebt in den Spreewaldfließen. Trägt immer denselben Stein bei sich.',['grubenotter',62,2]),
 grubenotter:w('Grubenotter','Wasser',66,14,11,12,'revier','Strom','Taucht bis in geflutete Stollen. Die Leuchtstreifen weisen den Weg zurück.'),
 harzigel:w('Harzigel','Kraut',46,9,12,8,'angst','Erde','Kiefernnadeln statt Stacheln. Verklebt Wunden mit eigenem Harz.',['kiefernrücken',62,2]),
 kiefernrücken:w('Kiefernrücken','Kraut',74,13,15,6,'revier','Erde','Auf dem Rücken wächst eine Schonung. Förster zählen ihn zum Bestand.'),
 drahtmarder:w('Drahtmarder','Strom',38,11,8,14,'hunger','Körper','Nagt Kabel an und wickelt sie um. Schuld an jedem dritten Stromausfall im Kreis.',['trafoluchs',58,3]),
 trafoluchs:w('Trafoluchs','Strom',62,15,10,13,'revier','Kraut','Schläft in Umspannwerken. Man hört ihn brummen, bevor man ihn sieht.'),
 findel:w('Findel','Erde',50,9,13,5,'angst','Körper','Ein Stein, der eines Morgens anderswo lag. Davon haben alle ihren Namen.',['hünling',60,3]),
 hünling:w('Hünling','Erde',82,13,16,4,'revier','Kraut','Eiszeitliche Blöcke, lose gehalten von etwas, das keiner messen kann.'),
 russling:w('Rußling','Glut',34,10,7,14,'hunger','Körper','Brütet in stillgelegten Schornsteinen. Sammelt Glühwürmchen und Kippen.',['schlotkrähe',55,3]),
 schlotkrähe:w('Schlotkrähe','Glut',56,15,9,13,'revier','Strom','Kreist, wo es bald brennt. Die Feuerwehr hört inzwischen auf sie.'),
 nebelunk:w('Nebelunk','Wasser',48,9,11,6,'angst','Erde','Sein Ruf wird zu Nebel. Verstummt, wenn das Wasser kippt.',['moorunke',60,3]),
 moorunke:w('Moorunke','Wasser',78,12,15,5,'revier','Kraut','Trägt ein Schilfbeet auf dem Rücken. Die Alten sagen, sie bewacht, was darunter liegt.'),
 moosreh:w('Moosreh','Kraut',42,9,9,14,'angst','Wasser','Steht so still, dass Moos darauf wächst. Sieht dich immer zuerst.',['birkhirsch',62,3]),
 birkhirsch:w('Birkhirsch','Kraut',70,14,12,11,'revier','Erde','Sein Geweih treibt im April aus. Wer ihn schießt, dem gehen die Bäume ein, heißt es.'),
 abraummull:w('Abraummull','Erde',44,11,11,7,'hunger','Körper','Hat nie Sonne gesehen, bis der Bagger kam.',['baggerdachs',58,3]),
 baggerdachs:w('Baggerdachs','Erde',70,15,14,7,'revier','Glut','Streitet sich mit Maschinen um Boden. Bisher unentschieden.'),
 flechtwolf:w('Flechtwolf','Kraut',58,13,10,12,'schmerz','Körper','Die Flechten auf seinem Rücken zeigen saubere Luft an. Bei diesem hier werden sie grau.'),
 restkarpf:w('Restkarpf','Wasser',60,10,13,4,'hunger','Erde','Lebt im sauren See, in dem nichts leben kann.'),
 brikettel:w('Brikettel','Glut',46,10,14,5,'angst','Erde','Riecht nach Wohnzimmer 1983.'),
 milanode:w('Milanode','Strom',48,14,8,15,'schmerz','Körper','Überlebte ein Windrad. Trägt seitdem Metall in den Schwingen.'),
 drohnwesp:w('Drohnwesp','Strom',44,14,8,15,'revier','Glut','Kein Findling. Seriennummer auf dem Bauch.'),
 kettenhund:w('Kettenhund','Erde',66,15,13,10,'schmerz','Glut','Gezüchtet für ein Lastenheft. Reagiert auf eine Trillerpfeife, sonst auf nichts mehr.'),
 lutk:w('Lutk','Erde',46,11,11,9,'hunger','Glut','Die Lutki backten den Sorben Brot, bis die Kirchenglocken sie vertrieben. Jetzt läuten keine mehr.'),
 nyks:w('Nyks','Wasser',64,13,12,9,'revier','Kraut','Wódny muž, der Wassermann. Fragt nie zweimal.'),
 mittagsfrau:w('Mittagsfrau','Kraut',60,16,10,11,'revier','Glut','Přezpołdnica. Wer mittags arbeitet, muss ihr eine Stunde lang vom Flachs erzählen.'),
 plon:w('Plon','Glut',64,14,11,13,'hunger','Strom','Der Hausdrache. Bringt Getreide und Geld. Woher, fragt man besser nicht.'),
 mutterflöz:w('Das Flöz','Glut',190,15,15,4,'schmerz','Erde','Älter als die Kohle.'),
};
// Artikel zur Art: mit(a,männlich,weiblich,sächlich)
const WEIB=new Set('schlotkrähe moorunke milanode mittagsfrau nadelmaus heidelerche kreuzspinnerin ameisenbär kippenkröte baggerkrabbe zechenziege glühmade teerente kellerassel briefkastenmeise regentaube ampelmaus friedhofskatze heizkörperechse aktenmotte fließnatter erlenkönigin nebelkuh gurkenkröte moorleuchte trafomotte reifenschlange minenspürratte funkfledermaus panzerassel schornsteinfegerin probe17 probe31 kornmuhme totenfrau frostmaus sturmsau sonnenechse gewitterkrähe schneeeule stapelratte trümmerkatze quellnatter kahnschnecke ziegelassel nachtfrau'.split(' ')),SÄCH=new Set('moosreh brikettel zunderreh heumännel rotorkitz suchscheinwerfer wassermannskind goldhuhn mammutkalb staubrind irrlicht klagehuhn mutterflöz'.split(' '));
export const mitArt=(a,m,f,n)=>WEIB.has(a)?f:SÄCH.has(a)?n:m;
// Fürwörter zur Art: die Sätze sind für „er“ geschrieben
const FW={f:{Er:'Sie',er:'sie',ihn:'sie',ihm:'ihr',Ihm:'Ihr',sein:'ihr',seiner:'ihrer'},n:{Er:'Es',er:'es',ihn:'es'}};
export const fw=(a,t,weib)=>{const q=weib?FW.f:mitArt(a,0,FW.f,FW.n);return q?t.replace(/[A-Za-zÄÖÜäöüß]+/g,w=>q[w]||w):t};
// „Die Gurkenkröte ist hungrig“
export const stimmung=(a,tr=WESEN[a].tr)=>{const n=WESEN[a].n;return(/^(Das |Letzter|Schwarzer|Probe)/.test(n)?'':mitArt(a,'Der ','Die ','Das '))+n+(tr=='angst'||tr=='hunger'?' ist ':' ')+fw(a,GEMÜT[tr][0])};
export const GEMÜT={angst:['ängstlich','Abstand halten'],hunger:['hungrig','Füttern'],revier:['verteidigt sein Revier','Standhalten'],schmerz:['hat Schmerzen','Behandeln']};
export const NAMEN='Bolle Kalle Oskar Paul Marko Gustav Bruno Emil Otto Fritz Willi Měto Hanzo Egon Kurt Erwin Rudi Hugo Alwin Bodo Ewald Ludwig Knut Theo Juro Handrij Schorsch Zwieback Murmel Knäcke Fips'.split(' ');
export const DINGE={
 futter:['Futter','Gibt einem Tier etwas Gesundheit zurück. Beruhigt im Kampf hungrige Tiere.',6],verband:['Verband','Heilt ein Tier um die Hälfte, auch im Kampf.',14],notfall:['Notfallset','Rettet ein zusammengebrochenes Tier nach dem Kampf.',38],
 impfstoff:['Impfstoff','Eine Dosis. Knapp und umstritten.',45],mittel:['Fiebermittel','Senkt dein Fieber oder das eines Tieres.',22],kaffee:['Kaffee','Gibt dir etwas Kraft.',3],maske:['Maske','Schützt dich beim Behandeln vor dem Fieber.',12],
 zange:['Bolzenschneider','Für Schlösser, die dich nichts angehen.'],ausweis:['Dienstausweis','Öffnet Türen des Kreises.'],foto:['Kinderfoto','Juna, sechs, mit Zahnlücke.'],kiste:['Frachtbrief 0417','Camp Tessa, 17. April 2018. Deine Unterschrift.'],
};
export const BELEGE={chip:['Transponder NW-K 0417','Aus dem Tier, das nachts in deiner Praxis starb.'],wolf:['Blutwerte der Wölfin','Antikörper, keine Erreger. Das Tier trug das Fieber nicht, es fing es ab.'],
 fass:['Fässer am Ufer von Altlieske','Nährlösung, Aufkleber der Neuwerk AG.'],liste:['Lieferliste Kettenhund','Empfänger: Beschaffungsamt. Stückzahl 240.'],labor:['Laborprotokoll Ebene 2','Stamm T-0417. Herkunft: Camp Tessa.'],frachtbrief:['Frachtbrief 0417','Die Kiste, die du 2018 ungeöffnet freigegeben hast.'],fahrten:['Fahrtenbuch M. Schubert','Jeden Mittwoch Tiere aus dem Hof des Veterinäramts. Offiziell Kadaver.'],proben:['Drei Wasserproben','Der Erreger kommt aus der Tiefe. Neuwerk füttert ihn, Findlinge fangen ihn ab.'],vertrag:['Verwertungsvertrag 2025','Landkreis an Neuwerk, elf Euro je „Tierkörper“. Unterschrift: Hollmann.'],klemmbrett:['Nacht in Altlieske','Dr. Voss zählt mit. 4011 Tiere seit August.'],probanden:['Namen von Ebene 1','Zweiundzwanzig Menschen, drei davon tot. Nummer vierzehn war Bäcker.']};
