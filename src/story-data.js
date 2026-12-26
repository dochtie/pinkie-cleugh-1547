// Fact-checked story copy, map labels, lighting, and camera framing
// Source of truth: SIMULATION_BRIEF.md, AUDIO.md, BUILD_PLAN.md, battle-data.json, audio-manifest.json
// Zero invented facts, quotes, names, or numbers.

window.PINKIE_PLACES = {
  eskBridge: { e: 333994, n: 672471, name: "River Esk bridge" },
  inveresk:  { e: 334405, n: 672038, name: "Inveresk church" },
  bog:       { e: 336108, n: 671400, name: "Bog & main clash", note: "about 29 m" },
  wallyford: { e: 336601, n: 671945, name: "Wallyford today" },
  faside:    { e: 337759, n: 670982, name: "Fa’side Castle", note: "about 131 m" },
  prestonpans: { e: 338649, n: 674479, name: "Prestonpans" },
  galley:    { e: 335250, n: 674050, name: "English galley", note: "position is a guess" },
  scotsCamp: { e: 332680, n: 672100, name: "Scottish camp" },
  engCamp:   { e: 337850, n: 673600, name: "English camp" }
};

// Clickable & hoverable historical landmarks (strictly verified against SIMULATION_BRIEF.md & battle-data.json)
window.PINKIE_LANDMARKS = [
  {
    id: "faside",
    e: 337759, n: 670982, rx: 190, ry: 160,
    title: "Fa’side Hill & Castle",
    kicker: "Key High Ground · about 131 m",
    side: "landmark",
    about: "The commanding high ground both armies raced to reach. The stone tower was already standing in 1547 and still stands today; the English burned it after the battle.",
    zoomSpan: 1500
  },
  {
    id: "inveresk",
    e: 334405, n: 672038, rx: 165, ry: 140,
    title: "Inveresk Church",
    kicker: "East of the River Esk",
    side: "landmark",
    about: "Stands on rising ground just east of the River Esk. After Black Saturday, some of the Scottish dead were buried in Inveresk churchyard.",
    zoomSpan: 1400
  },
  {
    id: "eskBridge",
    e: 333994, n: 672471, rx: 150, ry: 120,
    title: "River Esk Bridge",
    kicker: "River Crossing · Steep Banks",
    side: "landmark",
    about: "The River Esk runs north into the Firth of Forth between steep banks, forming the front defence of the Scottish camp before the Scots marched across it.",
    zoomSpan: 1400
  },
  {
    id: "prestonpans",
    e: 338649, n: 674479, rx: 170, ry: 130,
    title: "Prestonpans",
    kicker: "Coastal Settlement · English Camp Nearby",
    side: "landmark",
    about: "Coastal village beside the Firth of Forth. Somerset’s English army of about 18,000 camped nearby, supported offshore by 65 English ships.",
    zoomSpan: 1800
  },
  {
    id: "crossDitch",
    e: 336044, n: 671370, rx: 110, ry: 190,
    title: "Boggy Cross-Ditch & Fallow Field",
    kicker: "Main Clash · about 29 m above sea level",
    side: "landmark",
    about: "William Patten describes a fallow field with furrows sideways to the cavalry, and “a stone’s cast” in front of the Scots a “cross ditch or slough” where many charging horses stuck fast.",
    zoomSpan: 900,
    minStep: 6, maxStep: 9
  }
];

// Rewritten "guess" & "known" adjustments so they match this flat 2D painted map (per BUILD_PLAN.md)
// and enforce Honesty Rules #2, #3, #4, #6 from SIMULATION_BRIEF.md.
window.PINKIE_STEPS_META = [
  {
    step: 1,
    timeLabel: "6 am",
    clockHour: 6.0,
    title: "Dawn",
    body: "Saturday, 10 September 1547 — just after dawn on the east coast of Scotland. These are ordinary fields between the Firth of Forth, the River Esk and Fa’side Hill.",
    quote: null,
    camera: { e: 335600, n: 672550, spanE: 7700, spanN: 4900 },
    light: { tint: "rgba(235, 168, 92, 0.16)", shadowDir: -1, dark: 0.0, smoke: 0.0 },
    showArmies: false,
    showFleet: false,
    showGalley: false,
    showTents: "none",
    knownOverride: [
      "The battle was on Saturday 10 September 1547.",
      "The ground rises from the bog (about 29 m above sea level) up to Fa’side Hill (about 131 m high).",
      "Part of the ground was a ploughed field with nothing growing in it. William Patten calls it “a fallow field”."
    ],
    guessOverride: "The other fields are a guess. We painted open strip fields with no modern hedges, because nobody mapped these fields in 1547. The warm sunrise light is a guess too: Patten says that later in the day the weather was “cloudy and lowering”, which means dark and gloomy.",
    labels: [
      { e: 335400, n: 674650, text: "FIRTH OF FORTH", style: "sea" },
      { e: 334320, n: 671150, text: "River Esk", style: "water" },
      { e: 333994, n: 672471, text: "River Esk bridge", style: "place", dy: -16 },
      { e: 334405, n: 672038, text: "Inveresk church", style: "place", dy: 18 },
      { e: 337759, n: 670982, text: "Fa’side Hill & Castle", sub: "about 131 m", style: "place", dy: 18 },
      { e: 338649, n: 674479, text: "Prestonpans", style: "place", dy: -14 }
    ]
  },
  {
    step: 2,
    timeLabel: "1543–1547",
    clockHour: 6.5,
    title: "The wedding",
    body: "England wanted four-year-old Mary, Queen of Scots, to marry nine-year-old King Edward VI. Scotland agreed in 1543, then turned it down — so England sent an army in a war later called the “Rough Wooing”.",
    quote: null,
    camera: { e: 335600, n: 672550, spanE: 7700, spanN: 4900 },
    light: { tint: "rgba(230, 178, 110, 0.11)", shadowDir: -0.9, dark: 0.0, smoke: 0.0 },
    showArmies: false,
    showFleet: true,
    showGalley: false,
    showTents: "standing",
    labels: [
      { e: 335400, n: 674650, text: "FIRTH OF FORTH", style: "sea" },
      { e: 332680, n: 672920, text: "Scottish camp", sub: "west of the Esk", style: "scots" },
      { e: 337900, n: 674180, text: "English camp", sub: "near Prestonpans", style: "english" },
      { e: 337759, n: 670982, text: "Fa’side Hill", style: "place", dy: 18 }
    ]
  },
  {
    step: 3,
    timeLabel: "7 am",
    clockHour: 7.0,
    title: "Two armies",
    body: "About 18,000 English soldiers camped near Prestonpans, with 65 ships offshore (35 ready to fight). Across the River Esk waited about 22,000 Scots: farm workers, craftsmen, lords, churchmen and 4,000 Highland archers.",
    quote: null,
    camera: { e: 335600, n: 672550, spanE: 7700, spanN: 4900 },
    light: { tint: "rgba(235, 198, 134, 0.09)", shadowDir: -0.75, dark: 0.0, smoke: 0.0 },
    showArmies: true,
    showFleet: true,
    showGalley: false,
    showTents: "standing",
    guessOverride: "The size of each army is a guess (Historic Environment Scotland gives 22,000–23,000 Scots and 15,000–19,000 English). Patten was told there were over 26,000 Scots on foot, which is more than historians think today. We show about 22,000 Scots and 18,000 English; where each tent and each soldier stood is a guess.",
    labels: [
      { e: 336900, n: 674780, text: "English fleet", sub: "65 ships (35 warships)", style: "english" },
      { e: 332650, n: 672980, text: "Scots · about 22,000", sub: "Angus, Arran, Huntly & Argyll", style: "scots" },
      { e: 337900, n: 674160, text: "English · about 18,000", sub: "Somerset, Warwick, Dacre & cavalry", style: "english" },
      { e: 333994, n: 672471, text: "River Esk bridge", style: "place", dy: -16 },
      { e: 337759, n: 670982, text: "Fa’side Hill", style: "place", dy: 18 }
    ]
  },
  {
    step: 4,
    timeLabel: "8 am",
    clockHour: 8.0,
    title: "Across the Esk",
    body: "The Scots held strong ground behind the river, sea and marsh — then laid their tents flat and marched fast across the Esk. Nobody is certain why they left their safe camp.",
    quote: {
      text: "“The Scots hasted with so fast a pace, that it was thought … they were rather horsemen than footmen.”",
      attribution: "William Patten (English eyewitness, 1548)"
    },
    camera: { e: 335550, n: 672350, spanE: 7400, spanN: 4600 },
    light: { tint: "rgba(225, 205, 165, 0.06)", shadowDir: -0.5, dark: 0.0, smoke: 0.0 },
    showArmies: true,
    showFleet: true,
    showGalley: false,
    showTents: "flat",
    arrows: [
      { from: [333200, 672100], to: [335150, 671500], side: "Scots" },
      { from: [337650, 673400], to: [337150, 672550], side: "English" }
    ],
    labels: [
      { e: 332600, n: 672050, text: "Tents laid flat", style: "scots" },
      { e: 333994, n: 672471, text: "River Esk bridge", style: "place", dy: -16 },
      { e: 335200, n: 671080, text: "Scots advancing fast", sub: "Angus, Arran & Huntly", style: "scots" },
      { e: 337500, n: 673120, text: "English moving south-west", style: "english" },
      { e: 337759, n: 670982, text: "Fa’side Hill", style: "place", dy: 18 }
    ]
  },
  {
    step: 5,
    timeLabel: "9 am",
    clockHour: 9.0,
    title: "The galley",
    body: "An English galley (a warship driven by oars) fired into the Scots nearest the shore, scattering 4,000 Highland archers. The rest of the Scottish army swung inland towards the hill.",
    quote: null,
    camera: { e: 335550, n: 672400, spanE: 5600, spanN: 3900 },
    light: { tint: "rgba(180, 190, 198, 0.09)", shadowDir: -0.3, dark: 0.04, smoke: 0.05 },
    showArmies: true,
    showFleet: true,
    showGalley: true,
    showTents: "flat",
    galleyShot: true,
    arrows: [
      { from: [335400, 671600], to: [335980, 671330], side: "Scots" }
    ],
    labels: [
      { e: 335250, n: 674050, text: "English galley", sub: "position is a guess", style: "english", dy: -18 },
      { e: 333150, n: 672860, text: "Highland archers scatter", sub: "about 4,000", style: "scots" },
      { e: 335750, n: 671020, text: "Scots swing inland", style: "scots" },
      { e: 337150, n: 672120, text: "English advance", style: "english" },
      { e: 337759, n: 670982, text: "Fa’side Hill", style: "place", dy: 18 }
    ]
  },
  {
    step: 6,
    timeLabel: "10 am",
    clockHour: 10.0,
    title: "Race for the hill",
    body: "Both sides raced for Fa’side Hill — whoever held the high ground could fire down on the other. An anxious murmur rolled through the waiting English ranks.",
    quote: {
      text: "“A general rumour and buzzing among the soldiers, not unlike the noise of the sea, being heard afar off.”",
      attribution: "William Patten (about the English soldiers, 1548)"
    },
    camera: { e: 336520, n: 671520, spanE: 3100, spanN: 2250 },
    light: { tint: "rgba(150, 162, 172, 0.12)", shadowDir: -0.15, dark: 0.06, smoke: 0.04 },
    showArmies: true,
    showFleet: false,
    showGalley: false,
    showTents: "none",
    arrows: [
      { from: [336050, 671340], to: [336580, 671220], side: "Scots" },
      { from: [336950, 671680], to: [337420, 671180], side: "English" }
    ],
    labels: [
      { e: 335800, n: 671080, text: "Scottish main divisions", sub: "Angus, Arran & Huntly", style: "scots" },
      { e: 336108, n: 671400, text: "Bog & fallow field", sub: "about 29 m", style: "place", dy: -22 },
      { e: 336960, n: 671940, text: "English foot & cavalry", style: "english" },
      { e: 337759, n: 670982, text: "Fa’side Castle", sub: "about 131 m", style: "place", dy: 18 }
    ]
  },
  {
    step: 7,
    timeLabel: "11.30 am",
    clockHour: 11.5,
    title: "The hedgehog",
    isStyleSample: true,
    body: "English horsemen charged to stop the Scots so English foot soldiers could reach the hill first (not for cannon — a few guns were already near the top). Front Scots knelt behind 5-metre pikes, horses stuck in a boggy ditch, and the charge broke.",
    quote: {
      text: "“As easily shall a bare finger pierce through the skin of an angry hedgehog, as any encounter the front of their pikes.”",
      attribution: "William Patten (English eyewitness, 1548)"
    },
    camera: { e: 336300, n: 671405, spanE: 1260, spanN: 900 },
    light: { tint: "rgba(128, 138, 152, 0.13)", shadowDir: 0.05, dark: 0.08, smoke: 0.14 },
    showArmies: true,
    showFleet: false,
    showGalley: false,
    showTents: "none",
    knownOverride: [
      "Lord Grey’s cavalry charged to stop the Scots so English foot soldiers could reach Fa’side Hill first — NOT because English cannon needed time to climb the hill (a few guns were already near the top).",
      "The Scots stood in a fallow field whose furrows lay sideways to the English horsemen. “A stone’s cast” in front was a boggy cross-ditch where many horses stuck fast.",
      "The front Scots bent low, bracing the butts of their 5-metre pikes against their right feet while rear ranks levelled pikes over them.",
      "The Scots nearly captured the King of England’s banner from Sir Andrew Flammock — the pole broke, leaving him with the flag and the Scots with the broken staff."
    ],
    labels: [
      { e: 336385, n: 671640, text: "English horsemen charge", sub: "Lord Grey’s heavy cavalry", style: "callout", leaderTo: [336175, 671460] },
      { e: 336145, n: 671145, text: "Boggy cross-ditch", sub: "horses stuck fast", style: "place", leaderTo: [336052, 671235] },
      { e: 335855, n: 671105, text: "Angus’s pike hedgehog", sub: "5 m pikes braced low", style: "scots", leaderTo: [335945, 671240] },
      { e: 335730, n: 671485, text: "Arran", style: "scots" },
      { e: 335810, n: 671790, text: "Huntly", style: "scots" },
      { e: 336610, n: 671265, text: "English foot reaching slope", sub: "Warwick, Somerset & Dacre", style: "english", leaderTo: [336820, 671310] }
    ]
  },
  {
    step: 8,
    timeLabel: "12.30 pm",
    clockHour: 12.5,
    title: "The storm of shot",
    body: "About 600 foot gunners and 200 mounted Spanish gunners fired hackbuts (heavy early guns) at the ditch, backed by archers and 15 cannon from the hill and ships. The Scots could not answer it.",
    quote: {
      text: "“The day darkened above head with smoke of shot.”",
      attribution: "William Patten (English eyewitness, 1548)"
    },
    camera: { e: 336420, n: 671460, spanE: 2650, spanN: 1950 },
    light: { tint: "rgba(105, 110, 118, 0.22)", shadowDir: 0.2, dark: 0.16, smoke: 0.34 },
    showArmies: true,
    showFleet: false,
    showGalley: false,
    showTents: "none",
    labels: [
      { e: 335830, n: 671100, text: "Scots under crossfire", style: "scots" },
      { e: 336190, n: 671565, text: "Hackbutters & Spanish gunners", sub: "800 early guns", style: "english" },
      { e: 336580, n: 671100, text: "English archers & foot", style: "english" },
      { e: 337360, n: 671030, text: "English cannon", sub: "15 guns on the high ground", style: "english" }
    ]
  },
  {
    step: 9,
    timeLabel: "1 pm",
    clockHour: 13.0,
    title: "“They fly!”",
    body: "A move back looked like flight, then became it — dropped pikes covered the field “as rushes in a chamber” (rushes spread on a floor). The Scots ran towards Leith, Edinburgh and mostly Dalkeith, chased for nearly five hours.",
    quote: {
      text: "“They fly! They fly!”",
      attribution: "William Patten (English eyewitness, 1548 — “to fly” meant to run away)"
    },
    camera: { e: 335100, n: 671900, spanE: 6000, spanN: 4200 },
    light: { tint: "rgba(96, 104, 118, 0.24)", shadowDir: 0.4, dark: 0.18, smoke: 0.22 },
    showArmies: true,
    showFleet: true,
    showGalley: false,
    showTents: "none",
    showRoutPaths: true,
    labels: [
      { e: 333400, n: 673040, text: "← Along the sands to Leith", style: "scots" },
      { e: 332750, n: 672120, text: "← Towards Edinburgh", style: "scots" },
      { e: 334050, n: 670580, text: "↙ Most towards Dalkeith", style: "scots" },
      { e: 335980, n: 671350, text: "Dropped pikes", style: "place" },
      { e: 335750, n: 672120, text: "English horsemen pursue", style: "english" }
    ]
  },
  {
    step: 10,
    timeLabel: "Evening",
    clockHour: 18.5,
    title: "Black Saturday",
    body: "Very many Scots died — estimates run from about 6,000 to 15,000 killed or hurt, and some are buried at Inveresk. Yet Mary was sent safely to France and married the French heir: England won the battle and lost what it came for.",
    quote: null,
    camera: { e: 335300, n: 672000, spanE: 6800, spanN: 4600 },
    light: { tint: "rgba(15, 24, 48, 0.72)", shadowDir: 0.85, dark: 0.65, smoke: 0.04 },
    showArmies: false,
    showFleet: false,
    showGalley: false,
    showTents: "none",
    showMemorialLights: true,
    guessOverride: "Nobody knows how many people died. Patten claimed over 14,000 Scots; Historic Environment Scotland finds that hard to believe, and estimates range from about 6,000 to 15,000 killed or hurt. To show the scale honestly, we chose 8,200 small lights — both the count and each light’s position are a choice and a guess.",
    labels: [
      { e: 334405, n: 672038, text: "Inveresk churchyard", sub: "some of the dead buried here", style: "light", dy: -16 },
      { e: 335800, n: 671280, text: "8,200 lights (chosen estimate)", sub: "true number unknown · 6,000–15,000 estimated", style: "light" }
    ]
  },
  {
    step: 11,
    timeLabel: "Today",
    clockHour: 15.0,
    title: "Wallyford today",
    body: "Nearly 500 years on, the railway and the A1 cross the battlefield, children go to school here, and a memorial stands beside Salter’s Road. Most people who pass through have no idea — now you do.",
    quote: null,
    camera: { e: 335950, n: 672050, spanE: 5600, spanN: 3900 },
    light: { tint: "rgba(30, 42, 66, 0.22)", shadowDir: 0.3, dark: 0.14, smoke: 0.0 },
    showArmies: false,
    showFleet: false,
    showGalley: false,
    showTents: "none",
    showMemorialLights: true,
    showModernOverlay: true,
    guessOverride: "Today’s railway, A1 road and Wallyford are drawn cleanly over the painted map to show where the ground lies today. The faint marker for where the English line stood is our best guess and could be wrong by hundreds of metres. The simulation also compresses roughly ten hours into a few minutes.",
    labels: [
      { e: 336920, n: 671520, text: "English line (approx. guess)", style: "english" }
    ]
  }
];
