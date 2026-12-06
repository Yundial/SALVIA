// Libreria esercizi. Formato: [nome, tipologia, schema motorio, muscoli, attrezzatura, livello 1-3, aree focus, indicazioni tecniche, unità]
// tipologia: pesi, corpo, pilates, yoga, funzionale, cardio, mobilita
// attrezzatura: nessuna, manubri, bilanciere, macchine, cavi, elastici, kettlebell, sbarra, panca, tappetino
const EX_RAW = [
  // ---- Squat / gambe ----
  ["Squat a corpo libero", "corpo", "squat", "Quadricipiti, glutei, core", "nessuna", 1, "gambe,glutei", ["Piedi alla larghezza delle spalle, punte leggermente extraruotate", "Scendi portando il bacino indietro e in basso, ginocchia in linea con le punte", "Risali spingendo con tutto il piede mantenendo il busto stabile"]],
  ["Goblet squat", "pesi", "squat", "Quadricipiti, glutei, core", "manubri,kettlebell", 1, "gambe,glutei", ["Tieni il manubrio al petto con i gomiti in basso", "Scendi tra le ginocchia mantenendo il petto aperto", "Spingi dal mezzo piede per risalire"]],
  ["Back squat con bilanciere", "pesi", "squat", "Quadricipiti, glutei, adduttori, core", "bilanciere", 2, "gambe,glutei", ["Bilanciere sui trapezi, scapole addotte", "Inspira e attiva il core prima di scendere", "Scendi fino a dove mantieni la schiena neutra, poi risali"]],
  ["Leg press", "pesi", "squat", "Quadricipiti, glutei", "macchine", 1, "gambe,glutei", ["Schiena e bacino ben appoggiati", "Piedi a metà pedana, ginocchia in linea con le punte", "Non bloccare le ginocchia in estensione"]],
  ["Sumo squat con manubrio", "pesi", "squat", "Glutei, adduttori, quadricipiti", "manubri,kettlebell", 1, "glutei,gambe", ["Piedi larghi e punte verso l'esterno", "Manubrio tra le gambe a braccia distese", "Scendi verticale e risali stringendo i glutei"]],
  ["Wall sit", "corpo", "squat", "Quadricipiti", "nessuna", 1, "gambe", ["Schiena al muro, cosce parallele al pavimento", "Ginocchia sopra le caviglie", "Respira in modo regolare"], "sec"],
  ["Leg extension", "pesi", "squat", "Quadricipiti", "macchine", 1, "gambe", ["Ginocchio allineato al perno della macchina", "Estendi in modo controllato", "Scendi lentamente"]],
  // ---- Affondi ----
  ["Affondi alternati", "corpo", "lunge", "Quadricipiti, glutei", "nessuna", 1, "gambe,glutei", ["Passo lungo in avanti, busto eretto", "Entrambe le ginocchia a circa 90°", "Spingi con il tallone anteriore per tornare"]],
  ["Affondi indietro con manubri", "pesi", "lunge", "Glutei, quadricipiti", "manubri", 1, "glutei,gambe", ["Fai un passo indietro controllato", "Peso sulla gamba anteriore", "Risali spingendo col piede davanti"]],
  ["Bulgarian split squat", "pesi", "lunge", "Glutei, quadricipiti", "manubri,panca,nessuna", 2, "glutei,gambe", ["Piede posteriore su una panca", "Busto leggermente inclinato per enfatizzare i glutei", "Scendi controllato e risali senza slanci"]],
  ["Step-up su gradino o panca", "pesi", "lunge", "Glutei, quadricipiti", "panca,manubri,nessuna", 1, "glutei,gambe", ["Appoggia tutto il piede sul rialzo", "Sali spingendo con la gamba sopra", "Scendi lentamente"]],
  ["Affondi laterali", "corpo", "lunge", "Adduttori, glutei, quadricipiti", "nessuna", 1, "gambe,glutei", ["Passo laterale ampio", "Piega una gamba, l'altra resta tesa", "Bacino indietro, petto aperto"]],
  // ---- Hinge / catena posteriore ----
  ["Stacco rumeno con manubri", "pesi", "hinge", "Femorali, glutei, erettori", "manubri", 1, "glutei,gambe", ["Ginocchia leggermente flesse", "Porta il bacino indietro facendo scorrere i pesi lungo le gambe", "Schiena neutra, risali stringendo i glutei"]],
  ["Stacco da terra con bilanciere", "pesi", "hinge", "Glutei, femorali, schiena", "bilanciere", 2, "glutei,gambe", ["Bilanciere sopra il mezzo piede", "Schiena neutra, dorsali attivi", "Spingi il pavimento e estendi anche e ginocchia insieme"]],
  ["Kettlebell swing", "funzionale", "hinge", "Glutei, femorali, core", "kettlebell", 2, "glutei", ["Movimento di anca, non di squat", "Spinta esplosiva dei glutei", "Braccia rilassate, il kettlebell sale per inerzia"]],
  ["Good morning con elastico", "pesi", "hinge", "Femorali, glutei", "elastici", 1, "glutei,gambe", ["Elastico sotto i piedi e dietro il collo", "Piegati all'anca con schiena neutra", "Risali contraendo i glutei"]],
  ["Leg curl", "pesi", "hinge", "Femorali", "macchine", 1, "gambe", ["Ginocchio allineato al perno", "Fletti in modo controllato", "Ritorna lentamente"]],
  // ---- Glutei ----
  ["Hip thrust con bilanciere", "pesi", "glute", "Grande gluteo", "bilanciere,panca", 2, "glutei", ["Scapole sul bordo della panca", "Mento leggermente verso il petto", "Estendi le anche fino all'allineamento busto-cosce, pausa in alto"]],
  ["Hip thrust con manubrio", "pesi", "glute", "Grande gluteo", "manubri,panca", 1, "glutei", ["Manubrio sulle anche", "Spingi dai talloni", "Contrai i glutei 1 secondo in alto"]],
  ["Glute bridge", "corpo", "glute", "Glutei, femorali", "nessuna,tappetino", 1, "glutei", ["Supina, piedi vicini ai glutei", "Solleva il bacino contraendo i glutei", "Evita di inarcare la zona lombare"]],
  ["Glute bridge monopodalico", "corpo", "glute", "Glutei, femorali", "nessuna,tappetino", 2, "glutei", ["Una gamba distesa in aria", "Bacino in linea, non ruotare", "Controlla la discesa"]],
  ["Abduzioni con elastico", "pesi", "glute", "Medio gluteo", "elastici", 1, "glutei", ["Elastico sopra le ginocchia", "Mezzo squat e spingi le ginocchia in fuori", "Mantieni la tensione costante"]],
  ["Kickback per glutei (cavo o elastico)", "pesi", "glute", "Grande gluteo", "cavi,elastici", 1, "glutei", ["Busto leggermente inclinato in avanti", "Estendi l'anca senza inarcare la schiena", "Movimento lento e controllato"]],
  ["Clamshell", "pilates", "glute", "Medio gluteo, rotatori", "tappetino,elastici,nessuna", 1, "glutei", ["Sul fianco, ginocchia piegate", "Apri il ginocchio superiore come una conchiglia", "Il bacino resta fermo"]],
  ["Donkey kick", "corpo", "glute", "Grande gluteo", "nessuna,tappetino", 1, "glutei", ["In quadrupedia, ginocchio piegato a 90°", "Spingi il tallone verso il soffitto", "Schiena neutra"]],
  ["Calf raise", "corpo", "calf", "Polpacci", "nessuna,manubri", 1, "gambe", ["Sali sulle punte lentamente", "Pausa in alto", "Scendi in modo controllato"]],
  // ---- Spinta orizzontale ----
  ["Piegamenti sulle ginocchia", "corpo", "push_h", "Pettorali, tricipiti, deltoidi", "nessuna,tappetino", 1, "upper", ["Mani sotto le spalle", "Corpo allineato da ginocchia a testa", "Scendi col petto tra le mani"]],
  ["Piegamenti", "corpo", "push_h", "Pettorali, tricipiti, core", "nessuna", 2, "upper", ["Corpo rigido come una tavola", "Gomiti a circa 45° dal busto", "Spingi il pavimento lontano"]],
  ["Panca piana con manubri", "pesi", "push_h", "Pettorali, tricipiti, deltoidi", "manubri,panca", 1, "upper", ["Scapole retratte sulla panca", "Scendi controllato fino ai lati del petto", "Spingi in alto senza bloccare i gomiti"]],
  ["Panca piana con bilanciere", "pesi", "push_h", "Pettorali, tricipiti", "bilanciere,panca", 2, "upper", ["Piedi saldi a terra, scapole addotte", "Bilanciere sul basso petto", "Spingi in linea leggermente obliqua verso le spalle"]],
  ["Chest press", "pesi", "push_h", "Pettorali, tricipiti", "macchine", 1, "upper", ["Impugnature all'altezza del petto", "Spingi senza staccare la schiena", "Ritorna lentamente"]],
  ["Chest press con elastico", "pesi", "push_h", "Pettorali, tricipiti", "elastici", 1, "upper", ["Elastico dietro la schiena", "Spingi in avanti mantenendo i polsi dritti", "Controlla il ritorno"]],
  // ---- Spinta verticale ----
  ["Military press con manubri", "pesi", "push_v", "Deltoidi, tricipiti", "manubri", 1, "upper", ["Seduto o in piedi con core attivo", "Spingi sopra la testa senza inarcare", "Scendi fino all'altezza delle orecchie"]],
  ["Pike push-up", "corpo", "push_v", "Deltoidi, tricipiti", "nessuna", 2, "upper", ["Bacino in alto a V rovesciata", "Porta la testa verso il pavimento tra le mani", "Spingi tornando su"]],
  ["Alzate laterali", "pesi", "push_v", "Deltoide laterale", "manubri,elastici,cavi", 1, "upper", ["Gomiti leggermente piegati", "Solleva fino all'altezza delle spalle", "Scendi lentamente"]],
  ["Shoulder press alla macchina", "pesi", "push_v", "Deltoidi, tricipiti", "macchine", 1, "upper", ["Schiena appoggiata", "Spingi verso l'alto", "Controlla la discesa"]],
  // ---- Tirata orizzontale ----
  ["Rematore con manubrio", "pesi", "pull_h", "Dorsali, romboidi, bicipiti", "manubri,panca", 1, "upper", ["Mano e ginocchio sulla panca, schiena neutra", "Tira il gomito verso l'anca", "Pausa e scendi lentamente"]],
  ["Rematore con bilanciere", "pesi", "pull_h", "Dorsali, trapezi, romboidi", "bilanciere", 2, "upper", ["Busto inclinato a circa 45°", "Tira verso l'ombelico", "Schiena neutra per tutta la serie"]],
  ["Pulley basso", "pesi", "pull_h", "Dorsali, romboidi", "cavi,macchine", 1, "upper", ["Busto eretto", "Porta le impugnature all'addome", "Unisci le scapole a fine movimento"]],
  ["Rematore con elastico", "pesi", "pull_h", "Dorsali, romboidi", "elastici", 1, "upper", ["Elastico fissato davanti a te", "Tira i gomiti indietro", "Scapole unite a fine movimento"]],
  ["Rematore inverso al tavolo", "corpo", "pull_h", "Dorsali, bicipiti", "nessuna,sbarra", 2, "upper", ["Sdraiato sotto un tavolo robusto o sbarra bassa", "Corpo dritto, tira il petto verso il bordo", "Scendi controllato"]],
  ["Face pull", "pesi", "pull_h", "Deltoide posteriore, cuffia dei rotatori", "cavi,elastici", 1, "upper", ["Corda all'altezza del viso", "Tira verso la fronte aprendo i gomiti", "Ottimo per la postura"]],
  // ---- Tirata verticale ----
  ["Lat machine", "pesi", "pull_v", "Gran dorsale, bicipiti", "macchine,cavi", 1, "upper", ["Presa poco più larga delle spalle", "Porta la barra al petto alto", "Risali lentamente"]],
  ["Trazioni assistite", "corpo", "pull_v", "Gran dorsale, bicipiti", "sbarra,elastici", 2, "upper", ["Elastico sotto le ginocchia o i piedi", "Tira il petto verso la sbarra", "Scendi in controllo completo"]],
  ["Trazioni alla sbarra", "corpo", "pull_v", "Gran dorsale, bicipiti", "sbarra", 3, "upper", ["Parti da braccia distese", "Porta il mento sopra la sbarra", "Evita slanci"]],
  ["Pulldown con elastico", "pesi", "pull_v", "Gran dorsale", "elastici", 1, "upper", ["Elastico fissato in alto", "Tira i gomiti verso i fianchi", "Petto aperto"]],
  // ---- Braccia ----
  ["Curl con manubri", "pesi", "arms", "Bicipiti", "manubri,elastici", 1, "upper", ["Gomiti fermi lungo i fianchi", "Sali ruotando i palmi verso l'alto", "Scendi lentamente"]],
  ["French press con manubrio", "pesi", "arms", "Tricipiti", "manubri", 1, "upper", ["Manubrio dietro la testa a due mani", "Estendi le braccia sopra la testa", "Gomiti stretti"]],
  ["Dip alla panca", "corpo", "arms", "Tricipiti", "panca,nessuna", 1, "upper", ["Mani sul bordo di una panca o sedia", "Scendi piegando i gomiti all'indietro", "Spingi per risalire"]],
  // ---- Core ----
  ["Plank", "corpo", "core", "Trasverso, retto addominale", "nessuna,tappetino", 1, "addome", ["Avambracci sotto le spalle", "Corpo allineato, glutei attivi", "Respira senza trattenere il fiato"], "sec"],
  ["Plank laterale", "corpo", "core", "Obliqui", "nessuna,tappetino", 1, "addome", ["Gomito sotto la spalla", "Bacino alto in linea con il corpo", "Alterna i lati"], "sec"],
  ["Dead bug", "pilates", "core", "Trasverso, retto addominale", "tappetino,nessuna", 1, "addome", ["Supina, braccia al soffitto e ginocchia a 90°", "Allunga braccio e gamba opposti", "La zona lombare resta a contatto col tappetino"]],
  ["Bird dog", "pilates", "core", "Core, glutei, stabilizzatori", "tappetino,nessuna", 1, "addome,glutei", ["In quadrupedia", "Allunga braccio e gamba opposti", "Bacino fermo e parallelo al pavimento"]],
  ["Crunch inverso", "corpo", "core", "Retto addominale", "tappetino,nessuna", 1, "addome", ["Supina, ginocchia piegate", "Porta le ginocchia verso il petto staccando il bacino", "Scendi lentamente"]],
  ["Pallof press", "funzionale", "core", "Obliqui, anti-rotazione", "elastici,cavi", 1, "addome", ["Elastico fissato di lato", "Spingi le mani in avanti resistendo alla rotazione", "Torna al petto controllato"]],
  ["Mountain climber", "funzionale", "core", "Core, cardio", "nessuna", 1, "addome", ["Posizione di plank alto", "Porta le ginocchia al petto alternando", "Bacino stabile"], "sec"],
  ["Hollow hold", "corpo", "core", "Retto addominale", "tappetino", 2, "addome", ["Supina, lombare schiacciata a terra", "Solleva spalle e gambe", "Mantieni respirando"], "sec"],
  ["Russian twist", "corpo", "core", "Obliqui", "tappetino,manubri,nessuna", 1, "addome", ["Seduta, busto inclinato indietro", "Ruota il busto da un lato all'altro", "Piedi a terra per semplificare"]],
  // ---- Pilates ----
  ["The hundred", "pilates", "pilates", "Core, respirazione", "tappetino", 2, "addome", ["Supina, testa e spalle sollevate", "Muovi le braccia su e giù ritmicamente", "Inspira 5 tempi, espira 5 tempi"]],
  ["Roll up", "pilates", "pilates", "Retto addominale, mobilità colonna", "tappetino", 2, "addome", ["Da supina arrotola la colonna vertebra per vertebra", "Allunga verso i piedi", "Ritorna lentamente"]],
  ["Single leg stretch", "pilates", "pilates", "Core", "tappetino", 1, "addome", ["Testa e spalle sollevate", "Alterna ginocchio al petto e gamba distesa", "Bacino stabile"]],
  ["Side leg series", "pilates", "pilates", "Glutei, abduttori", "tappetino", 1, "glutei", ["Sul fianco, corpo allineato", "Solleva e abbassa la gamba superiore", "Non ruotare il bacino"]],
  ["Swimming", "pilates", "pilates", "Erettori, glutei, spalle", "tappetino", 1, "upper,glutei", ["Prona, braccia avanti", "Alterna braccio e gamba opposti in piccoli movimenti", "Allunga la colonna"]],
  ["Spine stretch forward", "pilates", "pilates", "Mobilità colonna, femorali", "tappetino", 1, "addome", ["Seduta a gambe divaricate", "Arrotola in avanti dalla testa", "Risali impilando le vertebre"]],
  // ---- Yoga ----
  ["Saluto al sole", "yoga", "yoga", "Tutto il corpo, mobilità", "tappetino", 1, "", ["Sequenza fluida sincronizzata al respiro", "Ascolta il corpo, adatta le posizioni", "3-5 ripetizioni lente"]],
  ["Cane a testa in giù", "yoga", "yoga", "Catena posteriore, spalle", "tappetino", 1, "", ["Mani e piedi a terra, bacino in alto", "Talloni verso il pavimento, ginocchia morbide", "Respira profondamente"], "sec"],
  ["Guerriero II", "yoga", "yoga", "Gambe, glutei, spalle", "tappetino,nessuna", 1, "gambe", ["Gambe ampie, ginocchio anteriore sopra la caviglia", "Braccia aperte in linea", "Sguardo oltre la mano anteriore"], "sec"],
  ["Posizione del ponte", "yoga", "yoga", "Glutei, colonna", "tappetino", 1, "glutei", ["Supina, solleva il bacino", "Apri il petto", "Respira 5 volte"], "sec"],
  ["Posizione del bambino", "yoga", "yoga", "Rilassamento, schiena", "tappetino", 1, "", ["Siedi sui talloni e allunga le braccia avanti", "Fronte a terra", "Respira lentamente"], "sec"],
  ["Albero", "yoga", "yoga", "Equilibrio, caviglie", "nessuna,tappetino", 1, "gambe", ["Piede sull'interno della gamba (non sul ginocchio)", "Mani al petto o in alto", "Sguardo fisso su un punto"], "sec"],
  // ---- Mobilità e stretching ----
  ["Gatto-mucca", "mobilita", "mobility", "Colonna vertebrale", "tappetino", 1, "", ["In quadrupedia", "Inarca e arrotonda la schiena seguendo il respiro", "Movimento lento"]],
  ["Hip flexor stretch", "mobilita", "mobility", "Flessori dell'anca", "tappetino,nessuna", 1, "gambe", ["Affondo con ginocchio posteriore a terra", "Spingi il bacino avanti mantenendo i glutei attivi", "30-45 secondi per lato"], "sec"],
  ["Stretching femorali", "mobilita", "mobility", "Femorali", "tappetino,nessuna", 1, "gambe", ["Gamba distesa su un rialzo o a terra", "Piegati all'anca con schiena lunga", "Nessun dolore, solo tensione"], "sec"],
  ["Rotazioni toraciche", "mobilita", "mobility", "Colonna toracica", "tappetino", 1, "upper", ["Sul fianco, ginocchia piegate", "Apri il braccio superiore ruotando il busto", "Segui la mano con lo sguardo"]],
  ["Figura 4 (piriforme)", "mobilita", "mobility", "Glutei, piriforme", "tappetino", 1, "glutei", ["Supina, caviglia sul ginocchio opposto", "Porta le gambe verso il petto", "30-45 secondi per lato"], "sec"],
  ["World's greatest stretch", "mobilita", "mobility", "Anche, torace, femorali", "nessuna", 1, "", ["Affondo profondo, mano a terra", "Ruota il busto aprendo il braccio al cielo", "Alterna i lati"]],
  ["Circonduzioni delle spalle", "mobilita", "mobility", "Spalle", "nessuna,elastici", 1, "upper", ["Braccia distese", "Ampi cerchi controllati avanti e indietro", "10 per direzione"]],
  // ---- Cardio / funzionale ----
  ["Camminata veloce", "cardio", "cardio", "Sistema cardiovascolare", "nessuna", 1, "", ["Ritmo in cui puoi parlare ma non cantare", "Braccia attive", "Ottima anche nei giorni di recupero"], "min"],
  ["Corsa leggera", "cardio", "cardio", "Sistema cardiovascolare, gambe", "nessuna", 2, "", ["Passo corto e rilassato", "Respiro regolare", "Aumenta la durata gradualmente"], "min"],
  ["Cyclette", "cardio", "cardio", "Sistema cardiovascolare, gambe", "macchine", 1, "", ["Sella all'altezza dell'anca", "Ritmo costante", "Intensità moderata"], "min"],
  ["Ellittica", "cardio", "cardio", "Sistema cardiovascolare", "macchine", 1, "", ["Postura eretta", "Movimento fluido", "Intensità moderata"], "min"],
  ["Jumping jack", "funzionale", "cardio", "Tutto il corpo", "nessuna", 1, "", ["Atterra morbido", "Coordina braccia e gambe", "Versione a basso impatto: passo laterale"], "sec"],
  ["Burpee senza salto", "funzionale", "cardio", "Tutto il corpo", "nessuna", 2, "", ["Scendi in plank camminando o saltando indietro", "Ritorna in piedi", "Ritmo sostenibile"]],
  ["Farmer walk", "funzionale", "carry", "Presa, core, trapezi", "manubri,kettlebell", 1, "upper,addome", ["Pesi ai lati, spalle basse", "Cammina con passi controllati", "Busto eretto"], "sec"],
  ["Thruster con manubri", "funzionale", "squat", "Gambe, spalle", "manubri", 2, "gambe,upper", ["Squat con manubri alle spalle", "Risali e spingi sopra la testa in un unico gesto", "Ritmo fluido"]],
  ["Corda per saltare", "cardio", "cardio", "Polpacci, cardio", "nessuna", 2, "", ["Salti bassi sulle punte", "Polsi che fanno girare la corda", "Inizia con intervalli brevi"], "sec"],
  // ---- Casa: manubri ----
  ["Squat con manubri", "pesi", "squat", "Quadricipiti, glutei", "manubri", 1, "gambe,glutei", ["Manubri ai lati del corpo o sulle spalle", "Scendi controllato con il petto aperto", "Risali spingendo con tutto il piede"]],
  ["Affondi camminati con manubri", "pesi", "lunge", "Glutei, quadricipiti", "manubri", 2, "glutei,gambe", ["Passi lunghi e controllati", "Ginocchio posteriore vicino al pavimento", "Busto leggermente inclinato per più lavoro sui glutei"]],
  ["Stacco rumeno monopodalico", "pesi", "hinge", "Glutei, femorali, equilibrio", "manubri,kettlebell,nessuna", 2, "glutei,gambe", ["Peso sulla gamba d'appoggio, ginocchio morbido", "La gamba libera sale mentre il busto scende", "Bacino parallelo al pavimento"]],
  ["Glute bridge con manubrio", "pesi", "glute", "Grande gluteo", "manubri,kettlebell", 1, "glutei", ["Manubrio appoggiato sulle anche", "Spingi dai talloni", "Pausa di 1-2 secondi in alto"]],
  ["Floor press con manubri", "pesi", "push_h", "Pettorali, tricipiti", "manubri", 1, "upper", ["Supina a terra, ginocchia piegate", "Scendi finché i gomiti toccano il pavimento", "Spingi in alto in modo controllato"]],
  ["Rematore piegato con manubri", "pesi", "pull_h", "Dorsali, romboidi, bicipiti", "manubri,kettlebell", 1, "upper", ["Busto inclinato in avanti, schiena neutra", "Tira i gomiti verso i fianchi", "Scapole unite a fine movimento"]],
  ["Pullover con manubrio", "pesi", "pull_v", "Gran dorsale, pettorali", "manubri", 1, "upper", ["Supina a terra o su panca, manubrio sopra il petto", "Porta il peso dietro la testa a braccia quasi tese", "Torna sopra il petto contraendo i dorsali"]],
  ["Reverse fly con manubri", "pesi", "pull_h", "Deltoide posteriore, romboidi", "manubri,elastici", 1, "upper", ["Busto inclinato in avanti", "Apri le braccia a gomiti morbidi", "Movimento lento, carichi leggeri"]],
  ["Arnold press", "pesi", "push_v", "Deltoidi, tricipiti", "manubri", 2, "upper", ["Parti con palmi verso di te", "Ruota i polsi mentre spingi in alto", "Core attivo, niente inarcamento"]],
  ["Curl a martello", "pesi", "arms", "Bicipiti, brachioradiale", "manubri", 1, "upper", ["Palmi uno verso l'altro", "Gomiti fermi", "Scendi lentamente"]],
  ["Kickback tricipiti", "pesi", "arms", "Tricipiti", "manubri", 1, "upper", ["Busto inclinato, gomito alto e fermo", "Estendi il braccio indietro", "Controlla il ritorno"]],
  ["Russian twist con manubrio", "pesi", "core", "Obliqui", "manubri,kettlebell", 2, "addome", ["Seduta, busto inclinato indietro", "Ruota portando il peso da un lato all'altro", "Piedi a terra se serve"]],
  ["Dead bug con manubrio", "pesi", "core", "Trasverso, retto addominale", "manubri,tappetino", 2, "addome", ["Manubrio tenuto sopra il petto", "Allunga le gambe alternate", "Lombare a contatto con il tappetino"]],
  // ---- Tapis roulant ----
  ["Camminata sul tapis roulant", "cardio", "cardio", "Sistema cardiovascolare", "tapis", 1, "", ["Ritmo comodo, postura eretta", "Non aggrapparti ai corrimano", "Ottima per il recupero attivo"], "min"],
  ["Camminata veloce in pendenza", "cardio", "cardio", "Cardio, glutei, polpacci", "tapis", 1, "glutei", ["Pendenza 4-8% e passo sostenuto", "Puoi parlare ma con un po' di fatica", "Aumenta la pendenza in modo graduale"], "min"],
  ["Corsa leggera sul tapis roulant", "cardio", "cardio", "Sistema cardiovascolare, gambe", "tapis", 2, "", ["Velocità in cui riesci a parlare a frasi brevi", "Passo corto e morbido", "Aumenta la durata prima della velocità"], "min"],
  ["Intervalli cammino-corsa", "cardio", "cardio", "Resistenza cardiovascolare", "tapis", 2, "", ["Alterna 1-2 minuti di corsa leggera e 2 di camminata", "Recupero sempre camminando", "Fermati se il respiro diventa affannoso"], "min"],
];

const EXERCISES = EX_RAW.map(r => ({
  id: slug(r[0]), name: r[0], type: r[1], pattern: r[2], muscles: r[3], equip: r[4].split(","), level: r[5],
  focus: r[6] ? r[6].split(",") : [], cues: r[7], unit: r[8] || "reps"
}));
const EX_BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

const TYPE_LABEL = { pesi: "Pesi", corpo: "Corpo libero", pilates: "Pilates", yoga: "Yoga", funzionale: "Funzionale", cardio: "Cardio", mobilita: "Mobilità" };
const EQUIP_LABEL = { nessuna: "Nessuna", manubri: "Manubri", bilanciere: "Bilanciere", macchine: "Macchine palestra", cavi: "Cavi", elastici: "Elastici", kettlebell: "Kettlebell", sbarra: "Sbarra trazioni", panca: "Panca", tappetino: "Tappetino", tapis: "Tapis roulant" };

function exAlternatives(ex, equipAllowed) {
  return EXERCISES.filter(e => e.id !== ex.id && (e.pattern === ex.pattern || (ex.focus.length && e.focus.some(f => ex.focus.includes(f)) && e.type === ex.type))
    && (!equipAllowed || e.equip.some(q => equipAllowed.includes(q) || q === "nessuna")))
    .sort((a, b) => (b.pattern === ex.pattern) - (a.pattern === ex.pattern)).slice(0, 5);
}
