// Inhalte nach den Checklisten von Berlin loves WCS (Stand Dez. 2026), für den Prototyp sinngemäß übernommen.
// [text, schlüsselpunkt]
const SC = {
  fig:   ["Noch nicht","Im Kurs gehört","Manchmal, mit Konzentration","Ohne Nachdenken, fehlerfrei"],
  tech12:["Noch nicht","Im Kurs gehört","Manchmal, mit Konzentration","Immer, ohne Konzentration"],
  soc1:  ["Noch nie","Einmal","Manchmal","Oft"],
  soc23: ["Noch nie","Manchmal","Oft, mühelos"]
};
const Q_SURE = "Wie sicher kannst du das?", Q_OFTEN = "Wie oft machst du das?";
const THEMES = {
  fig:{name:"Figuren",award:"Figurenfabrik"},
  tech:{name:"Technik & Konzepte",award:"Slotboss"},
  styling:{name:"Styling & Körper",award:"Anchor Artist"},
  music:{name:"Musikalität",award:"Phrasen-Fuchs"},
  social:{name:"Social Dancing",award:"Socialist"},
  t1:{name:"Technik",award:"Frame-Winkel",col:"#ffd23f"},
  t2:{name:"Rhythmus & Musik",award:"Beat-Hammer",col:"#5ec2ff"},
  t3:{name:"Führen & Folgen",award:"Connection-Kleber",col:"#7be07b"}
};
const S=true, n=false;
const L1FIG=[["Pause (offene und geschlossene Position)",S],["Left Side Pass (offene Position)",S],["Underarm Turn / Right Side Pass",S],["Travelling Tuck (Grundtechnik)",S],["Sugar Push",S],["Sugar Tuck",S],["Left Side Pass (geschlossene Position)",S],["Send Out (Left Side Pass von geschlossener in offene Position)",S],["Underarm Turn von offener in geschlossene Position",S]];
const L2FIG_ALL=["Whip","Reverse Whip","Whip mit Single Outside Turn","Inside Turn","Free Spin","Single Outside Turn","Starter Step","Tap Step, dann eine beliebige Anchor-Variation","Basic Cut-off, nicht beschleunigte Version","Traveling Tuck mit Magnet-Connection und Rotation des Leaders","Anchor-Variationen: Coaster Back und Coaster Front","Ein-Schritt-Anchor-Variationen: Tap / Kick / Knee Up Step","Verlängerung nach der 4","Verlängerung nach der 2","Alle Level-1-Figuren mit allen vier Handhaltungen","Wechsel der Handhaltungen"];
const L2F_KEYS=[1,1,0,1,1,1,0,0,1,0,1,1,1,1,0,0];
const L3FIG_ALL=["Sling Shot mit Underarm-Ausgang, „Old School“ mit Compression","Sling Shot mit Underarm-Ausgang, „New School“ mit durchgehendem Stretch","Rainbow","Open Whip","Open Whip mit Inside Turn","Open Whip mit Outside Turn","Reverse Whip rechts zu rechts","Crossbow Whip","Roll In / Roll Out","Rechts-zu-links- und Rechts-zu-rechts-Varianten, links/rechts vorbei","Shoulder Roll / Hip Roll / Hammerlock","Sweetheart / Presentation","Double Outside Turn","Cut Off mit verzögerter Gewichtsverlagerung","Shadow Position mit langsamer Gewichtsverlagerung, Step Tap und Ausgängen rechts und links","Travelling Tuck „Old School“ mit Compression","Turning Basic","Telemark"];
const L3F_KEYS=[1,1,1,1,0,0,1,0,1,0,0,1,1,1,1,1,1,1];
const CONTENT = {
 "1F":[
  {t:"fig",scale:"fig",q:Q_SURE,items:L1FIG},
  {t:"tech",scale:"tech12",q:Q_SURE,items:[["Tanzen auf der Linie (Slot)",S],["Grundlegende Handhaltungen (eine Hand, zwei Hände, Reverse)",S],["Entspannte Arme auf Hüfthöhe",S],["Dem Leader bei Passes und Turns mit dem ganzen Körper folgen",n],["Stretch als Basis für die Connection",S],["Nach hinten laufen, um Stretch zu erzeugen",S],["Die 1 und die 2 in der Musik finden (Downbeat und Upbeat)",S],["Grundrhythmus und Schrittarbeit",S],["Rolling-Ball-Prinzip (Energie beibehalten)",S],["Ellenbogen tief bei gehobenen Armen",S],["Compression-Technik im Sugar Push",S],["Rolling Ball während der Pause",n],["Technik der geschlossenen Position",S]]},
  {t:"social",scale:"soc1",q:Q_OFTEN,items:[["Zum Tanz auffordern, Aufforderungen annehmen oder ablehnen",n],["Floorcraft-Grundlagen (Linie halten, Zusammenstöße vermeiden, entschuldigen)",n],["Saubere Schuhe und Hygiene",n],["Mit allen auf deinem Level tanzen",n]]}],
 "1L":[
  {t:"fig",scale:"fig",q:Q_SURE,items:L1FIG},
  {t:"tech",scale:"tech12",q:Q_SURE,items:[["Tanzen auf der Linie (Slot): Richtung vorgeben, dann seitlich ausweichen",S],["Grundlegende Handhaltungen (eine Hand, zwei Hände, Reverse)",S],["Entspannte Arme auf Hüfthöhe",S],["Eine klare Richtung auf 1 vorgeben",S],["Stretch als Basis für die Connection",S],["Bei Passes nach der 2 am Platz bleiben",S],["Die 1 und die 2 in der Musik finden (Downbeat und Upbeat)",S],["Grundrhythmus und Schrittarbeit (1 2 3&4 5&6)",S],["Bei Pushes nach vorne laufen, um den Follower umzulenken",S],["Schultern unten und entspannt, wenn die Arme oben sind",S],["Compression-Technik im Sugar Push",S],["Technik der geschlossenen Position",S]]},
  {t:"social",scale:"soc1",q:Q_OFTEN,items:[["Zum Tanz auffordern, Aufforderungen annehmen oder ablehnen",n],["Floorcraft-Grundlagen (Linie halten, Zusammenstöße vermeiden, entschuldigen)",n],["Hygiene: saubere Sohlen, Wechselshirt, Deo",n],["Mit allen auf deinem Level tanzen",n]]}],
 "2F":[
  {t:"fig",scale:"fig",q:Q_SURE,items:L2FIG_ALL.map((x,i)=>[x,!!L2F_KEYS[i]])},
  {t:"tech",scale:"tech12",q:Q_SURE,items:[["Frame als der gesamte Körper",S],["Reaktiver Frame horizontal, entspannt vertikal",S],["Der Körper folgt den Händen, die Hände bleiben vor dem Körper",S],["Posting",S],["Prep-Technik: Expansion, verzögerter Schritt auf 2, Rotation, Frame schließen",S],["Ausgedrehte Füße",n],["Kurze, entspannte Arme",S],["Dreh-Technik: Spotting, Expansion, Chaîné-Drehungen",n],["Verzögerte Gewichtsverlagerung: Strike / Transfer",S],["Verzögerte Gewichtsverlagerung: 3-Spuren-Basis",S],["Verzögerte Gewichtsverlagerung: aktives Gas- und Bremsbein",n],["Distanz und Rotation nutzen, um Connection zu erzeugen",n],["So schnell wie möglich zwischen Stretch und Compression wechseln",S],["Geschlossene Position: Connection über Körperrotation am Schulterblatt",S],["Sich beim Anchor vom Leader wegbewegen",S]]},
  {t:"social",scale:"soc23",q:Q_OFTEN,items:[["Mit Tänzer*innen unter und über deinem Level tanzen",n],["Eine misslungene Figur retten, ohne einzufrieren",n],["Socials besuchen und mit Unbekannten tanzen",n]]}],
 "2L":[
  {t:"fig",scale:"fig",q:Q_SURE,items:L2FIG_ALL.map(x=>[x,S])},
  {t:"tech",scale:"tech12",q:Q_SURE,items:[["Frame als der gesamte Körper",S],["Auf 1 weg vom Follower bewegen",S],["Posting",S],["Prep-Technik",S],["Drehungen über den Körper führen",n],["Ausgedrehte Füße",n],["Kurze, entspannte Arme",S],["Dreh-Technik: Spotting, Expansion, Chaîné-Drehungen",n],["Verzögerte Gewichtsverlagerung: Strike / Transfer",S],["Verzögerte Gewichtsverlagerung: 4-Spuren-Basis",S],["Verzögerte Gewichtsverlagerung: aktives Gas- und Bremsbein",n],["Distanzmanagement: Checkpoints",S],["Distanzmanagement: Verlängerung",S]]},
  {t:"social",scale:"soc23",q:Q_OFTEN,items:[["Mit Tänzer*innen unter und über deinem Level tanzen",n],["Eine misslungene Figur korrigieren",n],["Socials besuchen",n]]}],
 "3F":[
  {t:"fig",scale:"fig",q:Q_SURE,items:L3FIG_ALL.map((x,i)=>[x,!!L3F_KEYS[i]])},
  {t:"styling",scale:"fig",q:Q_SURE,items:[["Anchor-Variation mit Action Ball Change",n],["Anchor-Variation mit Rond-de-Jambe-Step, vorne und hinten",n],["Swivels",S],["Auf dem „falschen Fuß“ starten",S],["Rhythmuswechsel",S],["Triple Triple Double und Triple Double Triple",n],["Isolierte Level-Wechsel beim Anchor",S],["Isolierte Rotationsänderungen und Styling beim Anchor",S],["Isolierte Körperbewegung (Schultern, Kopf, freier Arm, Hüfte)",S]]},
  {t:"tech",scale:"fig",q:Q_SURE,items:[["Rock and Go, offene und geschlossene Position",S],["Rotational Rock and Go",n],["Coaster Back",n],["Resisted Release",n],["Triple-Step-Technik: partiell, voll, verzögert",n],["Kontrollierte Gewichtsverlagerung",S],["Knee Release, Strike, Sending-/Receiving-Leg, Rolling Count, 3-Spuren-Basis",n],["Der Körper folgt der Hand und bleibt verbunden",S],["Hammerlock-Technik",S],["Rotierende und lineare Energie weiterführen",S],["Dreh-Technik: Handhaltung, stabile Drehungen auf der Linie, Frame halten",S],["Körperstabilität und Haltung beim Anchor",S],["Frame-Kontrolle",S],["Expansion und Kontraktion, Swing Action, kontinuierliche Connection",n],["Rotationsänderungen beim Anchor kommunizieren",S],["Dem Leader neue Kontaktpunkte anbieten",n],["Auf Kontaktpunkte und Connection-Wechsel reagieren",S],["Die Connection-Art mit dem verbundenen Körperteil beantworten",n]]},
  {t:"music",scale:"fig",q:Q_SURE,items:[["Vokabular der Songstruktur",S],["Erkennen, in welchem Teil des Songs du bist",n],["Makro-Musikalität: Phrasierung, Phrasenwechsel erkennen",S],["Phrasenwechsel mit einer isolierten Styling-Variation treffen",S],["Phrasenwechsel treffen",n],["Starkes Styling anbieten, wenn du auf den Phrasenwechsel gesetzt wirst",n],["Straight vs. Swung Rhythmus",S]]},
  {t:"social",scale:"soc23",q:Q_OFTEN,items:[["Anpassungsfähigkeit: mit jedem Level tanzen",S],["Weitertanzen, wenn etwas schiefgeht",n],["Erstes WCS-Event besucht (oder weißt, was dich erwartet)",n]]}],
 "3L":[
  {t:"fig",scale:"fig",q:Q_SURE,items:L3FIG_ALL.map(x=>[x,S])},
  {t:"styling",scale:"fig",q:Q_SURE,items:[["Anchor-Variation mit Action Ball Change",n],["Anchor-Variation mit Rond-de-Jambe-Step, vorne und hinten",n],["Swivels",S],["Auf dem „falschen Fuß“ starten",S],["Rhythmuswechsel",S],["Triple Triple Double und Triple Double Triple",n],["Isolierte Level-Wechsel beim Anchor",n],["Isolierte Rotationsänderungen oder Styling beim Anchor",n],["Isolierte Körperbewegung, ohne die Partnerperson zu stören",n]]},
  {t:"tech",scale:"fig",q:Q_SURE,items:[["Rock and Go, offene und geschlossene Position",S],["Rotational Rock and Go",n],["Coaster Back",n],["Resisted Release",n],["Triple-Step-Technik: partiell, voll, verzögert",n],["Kontrollierte Gewichtsverlagerung",S],["Knee Release, Strike, Sending-/Receiving-Leg, Rolling Count, 4-Spuren-Basis",n],["Whip-Technik: Stretch auf 3&4 aufbauen, auf 5 lösen, klare Umlenkung",S],["Hammerlock-Technik",S],["Schwung abfangen",n],["Führen über den Körper und Körperrotation",S],["Body Lead",n],["Handhaltung bei Drehungen",S],["Frame-Kontrolle",S],["Expansion und Kontraktion",n],["Swing Action im Körper",n],["Kontinuierliche Connection",n],["Rotations- und Distanzmanagement",n],["Rotierende Anchors führen",S],["Alle Basics über verschiedene Kontaktpunkte führen",S],["Stretch und Compression am Körper des Followers",n],["Alle Basics mit verschiedenen Körperteilen führen",n],["Mit Körperbewegung ohne Hände führen",n]]},
  {t:"music",scale:"fig",q:Q_SURE,items:[["Vokabular der Songstruktur",S],["Hören, in welchem Teil des Songs du bist",n],["Makro-Musikalität: Phrasierung",S],["Phrasenwechsel erkennen",n],["Phrasenwechsel mit einer isolierten Styling-Variation treffen",S],["Phrasenwechsel treffen",n],["Wissen, welche Figuren sich zum Phrasieren eignen",n],["Phrasierungstheorie",S],["Figuren abzählen, um einen Phrasenwechsel zu treffen",n],["Phrasenwechsel mit kontrastierenden Figuren betonen",n],["Straight vs. Swung Rhythmus",S]]},
  {t:"social",scale:"soc23",q:Q_OFTEN,items:[["Anpassungsfähigkeit: mit jedem Level gut tanzen",S],["Weitertanzen, wenn etwas schiefgeht",S],["Erstes WCS-Event besucht (oder weißt, was dich erwartet)",n]]}],
 "4":[
  {t:"t1",scale:"fig",q:Q_SURE,items:["Dips","Ducks","Komplexere Whipvariationen","Blues Fußvariationen","Detaillierte partial/full/delayed Technik","Swing Action im Körper","Delayed 1 & Hitches","Mehrfachdrehungen und Pulsing","Stationäre Drehungen","Körperisolationen"].map(x=>[x,n])},
  {t:"t2",scale:"fig",q:Q_SURE,items:["Straight Rhythmus vs. Swung Rhythmus","Musikstruktur & Phrasierungen","Call & Response","Tanzen zu langsamer vs. schneller Musik","Beschleunigungen im WCS","Synkopen im Rhythmus","Isoliertes Styling zur Musik"].map(x=>[x,n])},
  {t:"t3",scale:"fig",q:Q_SURE,items:["Frame Techniken","Connection-Techniken","Pitch & Poise","Passives vs. aktives Leaden","Basic 1-count redirections"].map(x=>[x,n])}]
};
