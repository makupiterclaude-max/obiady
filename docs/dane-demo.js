// Przykładowe dane podglądu. W gotowej aplikacji zastąpi je odpowiedź skryptu z arkusza Google.
// składnik: [nazwa, ilość, jednostka, dział, czy jest w domu]
const W='Warzywa i owoce',M='Mięso i ryby',N='Nabiał i jajka',P='Pieczywo',S='Produkty suche',K='Konserwy i przyprawy';
const DZIALY=[W,M,N,P,S,K];
const PRZEPISY={
r1:{n:'Krem z pieczonej papryki i pomidorów',t:'zupa',c:'#d9482b',g:'#fff3dc',min:40,s:'Piekarnik, Mr Cuisine',por:6,
 i:[['Papryka czerwona',5,'szt.',W],['Pomidory',1,'kg',W],['Cebula',2,'szt.',W,1],['Czosnek',3,'ząbki',W,1],['Bulion warzywny',1,'l',K],['Jogurt naturalny 2%',150,'g',N],['Chleb pełnoziarnisty',6,'kromek',P],['Oliwa',1,'łyżka',K,1]],
 k:['Rozgrzej piekarnik do 200°C. Paprykę, pomidory, cebulę i czosnek ułóż na blasze i skrop oliwą.','Piecz 25 minut, aż skórka papryki zacznie ciemnieć.','Przełóż warzywa do Mr Cuisine, wlej gorący bulion i miksuj minutę na najwyższych obrotach.','Podsusz chleb w ciepłym piekarniku i pokrój na grzanki.','Podawaj z łyżką jogurtu i grzankami.']},
r2:{n:'Pęczak z indykiem i warzywami',t:'miska',c:'#e3c58d',g:'#e07b2e',min:45,s:'Płyta kuchenna',por:3,
 i:[['Filet z indyka',350,'g',M],['Kasza pęczak',200,'g',S],['Marchew',2,'szt.',W,1],['Cukinia',1,'szt.',W],['Groszek mrożony',150,'g',W,1],['Natka pietruszki',1,'pęczek',W]],
 k:['Ugotuj pęczak w osolonej wodzie, około 30 minut.','Pokrój indyka w kostkę i obsmaż krótko na łyżeczce oleju.','Dodaj startą marchew, cukinię i groszek. Duś 10 minut pod przykryciem z odrobiną wody.','Wymieszaj z kaszą i posyp natką.']},
r3:{n:'Dorsz pieczony z koperkiem i ziemniakami',t:'ryba',c:'#f6ead2',g:'#5d9a3c',min:40,s:'Piekarnik',por:2,
 i:[['Filet z dorsza',400,'g',M],['Ziemniaki',500,'g',W,1],['Koperek',1,'pęczek',W],['Cytryna',1,'szt.',W],['Fasolka szparagowa',300,'g',W]],
 k:['Ziemniaki pokrój w cząstki i piecz 20 minut w 200°C.','Dorsza skrop cytryną, posyp koperkiem i dołóż na blachę.','Piecz jeszcze 15 minut.','Ugotuj fasolkę na parze i podaj obok.']},
r4:{n:'Makaron z kurczakiem i szpinakiem',t:'makaron',c:'#efc75e',g:'#3f7d3a',min:30,s:'Płyta kuchenna',por:4,
 i:[['Makaron pełnoziarnisty',350,'g',S,1],['Pierś z kurczaka',400,'g',M],['Szpinak świeży',250,'g',W],['Jogurt naturalny 2%',200,'g',N],['Czosnek',2,'ząbki',W,1],['Pomidorki koktajlowe',250,'g',W]],
 k:['Ugotuj makaron al dente i zachowaj pół szklanki wody.','Kurczaka pokrój w paski i usmaż na łyżeczce oliwy.','Dodaj czosnek i szpinak, a gdy zwiędnie, zdejmij patelnię z ognia.','Wmieszaj jogurt z wodą z makaronu, potem makaron i pomidorki.']},
r5:{n:'Pieczony kurczak z warzywami korzeniowymi',t:'pieczen',c:'#c9812f',g:'#e2662b',min:80,s:'Piekarnik',por:7,
 i:[['Udka z kurczaka bez skóry',1.4,'kg',M],['Ziemniaki',1.2,'kg',W,1],['Marchew',5,'szt.',W],['Pietruszka (korzeń)',3,'szt.',W],['Burak',2,'szt.',W],['Tymianek',1,'łyżeczka',K,1]],
 k:['Warzywa obierz i pokrój w grube kawałki.','Natrzyj kurczaka tymiankiem, solą i pieprzem.','Ułóż wszystko w naczyniu, podlej szklanką wody i przykryj.','Piecz 50 minut w 190°C, a potem 20 minut bez przykrycia.','Połowę schowaj do lodówki na drugi dzień.']},
r6:{n:'Gulasz z indyka z kaszą gryczaną',t:'miska',c:'#8a5a35',g:'#c7362c',min:55,s:'Mr Cuisine',por:6,
 i:[['Udziec z indyka bez skóry',800,'g',M],['Kasza gryczana',300,'g',S],['Papryka czerwona',2,'szt.',W],['Cebula',2,'szt.',W,1],['Passata pomidorowa',400,'g',K],['Ogórki kiszone',6,'szt.',W]],
 k:['Pokrój indyka w kostkę, a paprykę i cebulę w paski.','Wszystko włóż do Mr Cuisine z passatą i szklanką wody.','Gotuj 45 minut na wolnych obrotach.','Podawaj z kaszą i ogórkiem kiszonym.']},
r7:{n:'Leczo z cukinią i kiełbasą drobiową',t:'miska',c:'#e2703a',g:'#6a9c3f',min:35,s:'Płyta kuchenna',por:3,
 i:[['Cukinia',2,'szt.',W],['Papryka kolorowa',3,'szt.',W],['Chuda kiełbasa drobiowa',250,'g',M],['Pomidory krojone',400,'g',K,1],['Ryż',200,'g',S,1]],
 k:['Podsmaż kiełbasę bez tłuszczu.','Dodaj paprykę i cukinię, duś 10 minut.','Wlej pomidory i gotuj kolejne 10 minut.','Podawaj z ryżem.']},
r8:{n:'Pulpety z indyka w sosie pomidorowym',t:'pulpety',c:'#cf3f2b',g:'#8f5b35',min:50,s:'Mr Cuisine (na parze)',por:7,
 i:[['Mięso mielone z indyka',800,'g',M],['Jajka',1,'szt.',N,1],['Passata pomidorowa',700,'g',K],['Ryż',350,'g',S,1],['Brokuł',1,'szt.',W]],
 k:['Wymieszaj mięso z jajkiem i przyprawami, uformuj pulpety.','Gotuj je 20 minut na parze razem z brokułem.','W naczyniu poniżej podgrzej passatę z bazylią.','Przełóż pulpety do sosu i podaj z ryżem.']},
r9:{n:'Zapiekanka ziemniaczana z brokułami',t:'zapiekanka',c:'#eab94a',g:'#4f8a3b',min:65,s:'Piekarnik',por:4,
 i:[['Ziemniaki',1,'kg',W],['Brokuł',1,'szt.',W],['Twaróg chudy',250,'g',N],['Jajka',2,'szt.',N,1],['Mozzarella light',125,'g',N]],
 k:['Podgotuj ziemniaki w plasterkach przez 8 minut.','Wymieszaj twaróg z jajkami.','Ułóż warstwami ziemniaki, brokuły i masę twarogową.','Posyp mozzarellą i piecz 35 minut w 190°C.']},
r10:{n:'Rosół z kurczaka z makaronem',t:'zupa',c:'#e9b949',g:'#e07b2e',min:110,s:'Płyta kuchenna',por:4,
 i:[['Pierś z kurczaka z kością',1,'kg',M],['Włoszczyzna',1,'pęczek',W],['Makaron nitki',200,'g',S,1],['Natka pietruszki',1,'pęczek',W]],
 k:['Zalej mięso zimną wodą i powoli zagotuj, zbierając szumowiny.','Dodaj włoszczyznę i gotuj na małym ogniu 90 minut.','Ostudź i zbierz tłuszcz z wierzchu.','Podaj z makaronem i natką.']}
};
// tydzień względem bieżącego -> dla każdego dnia [przepis, dzień dania, z ilu dni] albo null
const PLAN_DEMO={
 '-1':[['r7',1,1],['r8',1,2],['r8',2,2],['r9',1,1],null,['r10',1,1],null],
 '0':[['r1',1,2],['r1',2,2],['r2',1,1],['r3',1,1],['r4',1,1],['r5',1,2],['r5',2,2]],
 '1':[['r6',1,2],['r6',2,2],['r7',1,1],['r8',1,2],['r8',2,2],['r9',1,1],['r10',1,1]]
};
const OSOBY=[{id:'mama',n:'Mama'},{id:'tata',n:'Tata'},{id:'syn',n:'Syn'}];
const DOMYSLNIE=[['mama','tata','syn'],['mama','syn'],['mama','syn'],['mama','tata','syn'],['mama','tata','syn'],['mama','tata','syn'],['mama','tata','syn']];
const OCENY_DEMO={r7:{mama:[4,''],tata:[4,'Lekkie, w sam raz'],syn:[3,'']},r8:{mama:[5,''],syn:[5,'Można częściej!']},r9:{mama:[3,''],tata:[2,'Za ciężkie'],syn:[3,'']},r10:{mama:[5,''],tata:[5,''],syn:[4,'']},r1:{mama:[5,'Bardzo dobre z grzankami'],syn:[3,'']}};
const SPIZARNIA_DEMO=[
 ['Mleko 2%',1,'l','Lodówka',1,2],['Jajka',4,'szt.','Lodówka',6,12],['Marchew',3,'szt.','Lodówka',2,9],
 ['Groszek mrożony',450,'g','Zamrażarka',150,200],['Ryż',900,'g','Szafka',300,300],['Makaron pełnoziarnisty',500,'g','Szafka',350,300],
 ['Cebula',5,'szt.','Szafka',2,20],['Ziemniaki',2.5,'kg','Szafka',1,15],['Oliwa',0.4,'l','Szafka',0.2,200],['Pomidory krojone',2,'puszki','Szafka',1,400]
];
