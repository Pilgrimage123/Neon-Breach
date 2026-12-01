import type { CodexTranslationPack } from './types';

export const CS_CODEX_TRANSLATIONS: CodexTranslationPack = {
  codexButtonLabel: 'Kodex',
  codexTitle: 'Taktický kodex a složka hrdinů',
  codexSubtitle:
    'Přehled pasivních schopností hrdinů Obnovené Nové Prahy, externí výstroje, bojových mechanik a mutantů Dr. Lindqvista.',
  tabHeroes: 'Hrdinové a schopnosti',
  tabGlossary: 'Herní slovník',
  heroSelectorAria: 'Vyber složku hrdiny',
  vitalsHeader: 'Profil hrdiny a paměť čipů',
  baseStatsLabels: {
    hp: 'Max zdraví',
    credits: 'Startovní CR',
    capacity: 'Paměť (RAM)',
    startingPool: 'Hlavní zásobník',
  },
  passivePowersHeader: 'Pasivní schopnosti a modifikátory',
  overdriveHeader: 'Speciální Overdrive (100 % OD)',
  freeActionBadge: 'Volná akce · Neukončí tah',
  innateCoreHeader: 'Vrozené jádro (Trvalé dílky)',
  innateCoreDesc: 'Zůstává v hlavním zásobníku dílků bez ohledu na nainstalované AI čipy dovedností.',
  startingGearHeader: 'Startovní AI čipy dovedností',
  synergiesHeader: 'Doporučené taktické moduly z Obnovné kliniky',
  tacticalLoopHeader: 'Základní bojový rytmus',
  inspectHeroDossierBtn: 'Schopnosti a Kodex',
  viewGlossaryBtn: 'Slovník',
  openTermHint: 'Zobrazit pojem ve slovníku',
  searchPlaceholder: 'Hledej pojem (např. brnění, koroze, přetížení, pip, overdrive...)',
  noSearchResults: 'Žádný odpovídající pojem nebyl nalezen.',
  clearSearch: 'Zrušit filtr',
  categories: {
    all: 'Všechny pojmy',
    defense: 'Obrana a Brnění',
    offense: 'Útok a Poškození',
    board: 'Deska a Overdrive',
    status: 'Stavy a pravidla mutantů',
  },
  mechanicsLabel: 'Jak to funguje',
  tacticalTipLabel: 'Taktický tip',
  heroes: {
    kira: {
      roleTag: 'Bleskový reflex · Úhybná útočnice',
      playstyleLead:
        'Rychlá kyber-duelistka zaměřená na řetězení tahu zdarma po aktivaci Útoku (Bleskový reflex), zkracování přebíjení plným vykrytím úderu do Štítu (Úhybný skok) a bonus +1 pro držené dílky.',
      passivePowers: [
        {
          name: 'Bleskový reflex (Tah zdarma)',
          badge: 'Útok → +1 Tah zdarma (3T CD)',
          description:
            'Aktivace dílků Útoku, když je Bleskový reflex připraven, okamžitě doplní desku a poskytne tah zdarma ještě před akcí mutantů (přebíjení 3 tahy).',
        },
        {
          name: 'Úhybný skok',
          badge: 'Plné krytí Štítem → -1 CD (1×/tah)',
          description:
            'Plné vykrytí útoku mutanta pomocí Štítu (0 ztráty Zdraví) spustí akrobatický úhyb, který zkrátí přebíjení Bleskového reflexu o -1 tah (max 1× za tah).',
        },
        {
          name: 'Hybnost držených dílků',
          badge: '+1 ATK / DEF Držené · +10 % OD/ATK',
          description:
            'Každý dílek Útoku či Obrany ponechaný na desce z minulého tahu (nebo z Bleskového reflexu) získá +1 k hodnotě a dílky Útoku nabíjejí +10 % Overdrive.',
        },
      ],
      overdriveRule:
        'Dostupné při 100 % Overdrive [Mezerník]. Energetický dropkick vynuluje Overdrive na 0 %, zasáhne předního mutanta a odkopne ho dozadu, pošle tlakovou vlnu přes VŠECHNY mutanty a nechá tě v tahu.',
      overdriveBreakdown: [
        'Udělí 12 DMG přednímu mutantovi a přeživší cíl odkopne o 1 pozici dozadu.',
        'Odpálí tlakovou vlnu za 10 DMG do VŠECH živých mutantů (včetně předního cíle — celkem 22 DMG do čela!).',
        'Přidá +8 Štítu na vykrytí příchozích úderů.',
      ],
      synergies:
        'Monovláknové ostří (+2 pro držené Útoky), Rezonátor přetížení (Přetížení už od 3 dílků), Kondenzátor Aegis (50 % přenos Štítu pro Úhybný skok) a Fázový emitor čepele (40 % průraz).',
      tacticalLoop:
        '1. tah: Aktivuj Útok pro spuštění Bleskového reflexu (tah zdarma + okamžité doplnění desky), v tahu zdarma aktivuj Obranu (+1 za držení) pro plné krytí a Úhybným skokem zkrať přebíjení o -1 tah!',
    },
    auraline: {
      roleTag: 'Obrněný kolos · Jádro reaktoru',
      playstyleLead:
        'Těžká frontová hrdinka se 68 Max HP, 2 body stálého Brnění na startu každého boje a 14 RAM. Začíná s 1 dílkem Jádra reaktoru v každé barvě (2 ATK, 3 DEF, +15 % DMG TECH) a každý aktivovaný jí dodá +1 Nabití, +1 Brnění a +15 % Overdrive.',
      passivePowers: [
        {
          name: 'Brnění kolosu',
          badge: '+2 Brnění / boj',
          description:
            'Každý boj začíná se 2 body stálého Brnění pod Štítem (DMG → Štít → Brnění → HP), které neubývá na konci tahu a nepodléhá Korozi.',
        },
        {
          name: 'Jádro reaktoru (Nabití a Brnění)',
          badge: '+1 UC · +1 BRN · +15 % OD',
          description:
            'Začíná se 3 aktivními dílky Jádra reaktoru (2 ATK, 3 DEF, +15 % DMG TECH). Aktivace jakéhokoli dílku Jádra reaktoru — i po jeho vylepšení v Akademii, Cechovním učení nebo FabLabu — přidá +1 Nabití, +1 stálého Brnění a +15 % Overdrive.',
        },
        {
          name: 'Vysoká paměť čipů',
          badge: '68 HP · 14 RAM',
          description:
            'Začíná se 68 Max HP a 14 RAM — bez potíží unese i náročné AI čipy dovedností jako Totální průlom.AI (5 RAM) a Adaptivní krytí.AI (4 RAM) současně.',
        },
      ],
      overdriveRule:
        'Dostupné při 100 % Overdrive [Mezerník]. Královská salva je volná akce, která doplní Brnění a nabije +2 Nabití pro další tah.',
      overdriveBreakdown: [
        'Udělí 20 DMG VŠEM živým mutantům.',
        'Přidá +4 stálého Brnění pro dlouhou výdrž v přední linii.',
        'Přidá +2 Nabití (+2 dílky na desku v příštím tahu).',
      ],
      synergies:
        'Akademie a Cechovní učení (vylepší dílky Jádra reaktoru se zachováním bonusu +1 UC / +1 Brnění), Plazmový zesilovač, Nanovláknová zbroj a Rezonátor přetížení.',
      tacticalLoop:
        'Nech 2 Brnění pohltit úvodní údery, toč dílky Jádra reaktoru pro +1 Nabití a +1 Brnění, vylepši je v dynastických zařízeních a odpaluj Královskou salvu (+4 Brnění, +2 Nabití).',
    },
    zuri: {
      roleTag: 'Tri-Dron taktička · TECH specialistka',
      playstyleLead:
        'Létající velitelka solárního roje se 64 Max HP, která střídáním barev dílků odpaluje synchronizované pulzy tří dronů (+4 Průraz DMG, +7 Štít nebo +4 HP) a nejrychleji nabíjí TECH Overdrive (+20 %/dílek).',
      passivePowers: [
        {
          name: 'Synchronizace tří dronů',
          badge: 'Jestřáb +4⚔ · Aegis +7🛡 · Med-Rotor +4💚',
          description:
            'Aktivace barvy nabije odpovídající dron (Útok = Solární jestřáb +4 Průraz DMG; Obrana = Chodec Aegis +7 Štít; TECH = Med-Rotor +4 HP). Přepnutí na jinou barvu v dalším tahu odpálí nabitý dron společně s novou akcí!',
        },
        {
          name: 'Solární uplink kondenzátoru',
          badge: '+20 % OD za TECH',
          description:
            'Začíná se 4 TECH dílky v 9dílném zásobníku a získává +20 % Overdrive za každý aktivovaný TECH dílek — nejrychlejší nabíjení mezi hrdiny.',
        },
        {
          name: 'Vrozené drcení brnění a taktický štít',
          badge: '-8 BRN všem · +7 Štít / +24 % DMG',
          description:
            'Nese vrozené TECH dílky pro plošné stržení -8 Brnění VŠEM mutantům (+3 Průraz DMG) a +7 Štítu s +24 % posílením útoku.',
        },
      ],
      overdriveRule:
        'Dostupné při 100 % Overdrive [Mezerník]. Protokol Solární roj se spouští jako volná akce bez ukončení tahu a rozdrtí mutantům Brnění před následným útokem.',
      overdriveBreakdown: [
        'Strhne -12 Brnění a udělí 16 DMG VŠEM živým mutantům.',
        'Přidá +8 Štítu na vykrytí následného protiútoku.',
        'Očistí -2 Koroze z tvého hrdiny.',
      ],
      synergies:
        'Rodový erb (spárování dvou barev zdvojnásobí odměnu za střídání barev s Tri-Dron Sync!), Synaptické přetaktování (+3 Štít za TECH), Fluxový injektor (+30 % OD za TECH!) a Lamač pancíře.AI.',
      tacticalLoop:
        'Střídej barvy dílků v každém tahu (např. TECH → Útok → Obrana), aby tvůj nabitý dron pálil v každé akci (+4 HP, +4 Průraz DMG, +7 Štít) a rychle nabíjej Protokol Solární roj.',
    },
    bozena: {
      roleTag: 'Kontrola → Trest · Dvojice na vodítku',
      playstyleLead:
        'Přísná hvězdně-solární inkvizitorka se 64 Max HP a 13 RAM, vyzbrojená teleskopickou solární berlou a chromovaným navijákem Holo-vodítka po boku svého hýčkaného královského pudla Barona v externím holo-bojovém postroji. Obrannými a TECH tahy hromadí Napětí vodítka a pak Barona vypustí do drtivého výpadu.',
      passivePowers: [
        {
          name: 'Napnuté vodítko (Napětí vodítka)',
          badge: 'DEF / TECH / Krytí → +1 Napětí (Max 3)',
          description:
            'Dokončení tahu Obrany či TECH — nebo pohlcení příchozího poškození mutanta do Štítu — přidá +1 Napětí vodítka (až 3). Bezplatné manévry Prohození (0 AP) Napětí nepřidávají.',
        },
        {
          name: 'Vypuštěný výpad (Útok)',
          badge: '+5 DMG · -4 BRN · +4 Omráčení / Napětí',
          description:
            'Aktivace Útoku s >0 Napětím vodítka spotřebuje veškeré uložené Napětí: Baron vyrazí přes most a za každý stupeň Napětí přidá +5 DMG, strhne -4 Brnění a udělí +4 Omráčení na proražení Aegis Pipů.',
        },
        {
          name: 'Taktický štít a Nabití',
          badge: '64 HP · 13 RAM · +1 UC DEF',
          description:
            'Nese vrozený dílek 6 DEF (+1 Nabití) a Taktický štít TECH (+6 Štít / +28 % posílení DMG) spolu s čipy Drtivý výpočet.AI a Ochranná síť.AI pro plynulé sbírání Napětí.',
        },
      ],
      overdriveRule:
        'Dostupné při 100 % Overdrive [Mezerník]. Velký verdikt je volná akce (0 AP), při které Božena odepne Holo-vodítko a Baron vyšle kolosální projekci spektrálního lvího pudla přes všechny mutanty.',
      overdriveBreakdown: [
        'Udělí 16 DMG a strhne -10 Brnění VŠEM živým mutantům.',
        'Přidá +10 Štítu na vykrytí následného protiútoku.',
        'Přidá +2 Napětí vodítka (max 3), takže okamžitý následný Útok spustí Vypuštěný výpad.',
      ],
      synergies:
        'Kondenzátor Aegis (udrží 50 % Štítu pro další blokování a Napětí), Rezonátor přetížení (Přetížení od 3 dílků), Lamač pancíře.AI a Nanovláknová zbroj.',
      tacticalLoop:
        'Nasbírej 2–3 Napětí vodítka přes Obranu, Taktický štít TECH a krytí Štítem, při 100 % Overdrive odpal Velký verdikt pro stržení Brnění a doplnění Napětí, a pak udeř Útokem s Vypuštěným výpadem!',
    },
    leopold: {
      roleTag: 'Krytí → Protiúder · Akrobatický duelista',
      playstyleLead:
        'Výstřední mistr šermu z neo-pražského cechu se 62 Max HP a 13 RAM, vybavený zrcadlovým chromovým plastronem, skládacím cylindrem Opera, pružinovým holografickým monoklem a plazmovým kordem. Trestá nepřátelské výpady štítovou Ripostou a útočné záměry bleskovým výpadem Touché.',
      passivePowers: [
        {
          name: 'Riposta (Štítový protiúder)',
          badge: 'Krytí Štítem → 5 Průraz protiúder',
          description:
            'Kdykoli je úder mutanta pohlcen Leopoldovým Štítem, okamžitě vyšle přesný protiúder plazmovým kordem za 5 průrazného DMG, který ničí i Aegis Pipy.',
        },
        {
          name: 'Touché (Trestání záměru)',
          badge: 'Útok proti útočnému záměru → +5 DMG · +4 Omráčení',
          description:
            'Provedení Útoku proti přednímu mutantovi, který signalizuje Útok, Silný úder, Výpad, Kyselinu nebo Vysátí, zasáhne přímo jeho odkrytí za +5 bonusového DMG a +4 tlaku na Prolomení postoje.',
        },
        {
          name: 'Šermířský arzenál En Garde',
          badge: '62 HP · 13 RAM · +10 % OD / DEF dílek',
          description:
            'Nese vrozené dílky 5 ATK, 4 ATK (+1 Nabití), 8 DEF, 7 DEF a Taktický štít TECH (+7 Štít / +26 % posílení DMG) spolu s čipy Drtivý výpočet.AI a Ochranná síť.AI.',
        },
      ],
      overdriveRule:
        'Dostupné při 100 % Overdrive [Mezerník]. Velká flèche je volná akce (0 AP), při které Leopold v akrobatickém výskoku zasáhne všechny mutanty světelným kordem a dopadne do střehu En Garde.',
      overdriveBreakdown: [
        'Udělí 15 průrazného DMG a +4 tlaku na Prolomení postoje VŠEM živým mutantům.',
        'Okamžitě přidá +12 Štítu pro vyvolání Riposty při odvetě.',
        'Neukončí tah (0 AP), takže můžeš ihned navázat Útokem Touché.',
      ],
      synergies:
        'Kondenzátor Aegis (udrží 50 % Štítu pro opakované Riposty), Rezonátor přetížení (Přetížení od 3 dílků), Lamač pancíře.AI a Fázový emitor čepele.',
      tacticalLoop:
        'Zvedni Štít a nalákej mutanty do Ripost za 5 Průrazu, trestej útočné záměry v první linii Útokem Touché pro rychlé omráčení a při 100 % Overdrive odpal Velkou flèche se čerstvým +12 Štítem!',
    },
  },
  glossary: {
    armor: {
      term: 'Brnění (BRN / ARM)',
      shortTag: 'Trvalá ochrana',
      summary: 'Trvalá ochrana Auraline a obrněných mutantů pod Štítem, která pohltí 90 % běžných zásahů po Štítu.',
      mechanics:
        'Běžný Útok a protiúder z Přetížení Obrany nejprve ubírají Brnění — to pohltí 90 % poškození, dokud neklesne na 0 (10 % projde do Zdraví). Brnění zůstává mezi tahy. Volitelné Kvantizované měřítko zobrazuje Zdraví a Brnění v přehledných krocích po 5 bodech.',
      tacticalTip:
        'Brnění mutantů prolomíš Přetížením Útoku (4+ dílky zničí celé přední Brnění), TECH Drcením (-8 nebo -10 BRN všem), Fázovým emitorem čepele (40 % průraz) nebo Leopoldovým Overdrivem Velká flèche (100 % průraz).',
      keywords: ['brnění', 'brn', 'armor', 'aegis', 'kvantizované měřítko'],
    },
    shield: {
      term: 'Štít (SHD / DEF)',
      shortTag: 'Dočasná ochrana',
      summary: 'Dočasná jedno-tahová ochrana z dílků Obrany a TECH efektů, která pohlcuje poškození před Brněním a Zdravím.',
      mechanics:
        'Pohlcuje příchozí poškození 1:1 před Brněním a Zdravím. Plné vykrytí kyselinového zásahu (0 ztráty Zdraví) zabrání Xenomorfní Matriarše v zablokování dílku na desce a zastaví Žíravou strusku. Na konci tahu zbylý Štít klesne na 0 (s Kondenzátorem Aegis se přenese 50 %).',
      tacticalTip:
        'Proti kyselině drž dostatečný Štít — i 1 bod poškození do Zdraví od Matriarchy zablokuje dílek na desce.',
      keywords: ['štít', 'obrana', 'shield', 'def', 'přenos'],
    },
    aegis_pip: {
      term: 'Aegis Pip (◆)',
      shortTag: 'Jednorázový náboj',
      summary: 'Samostatný jednorázový bariérový náboj mutanta (1 zásah = 1 prasknutý Pip), který pohltí celé poškození jednoho úderu.',
      mechanics:
        'Dokud má mutant aktivní Aegis Pip (např. Kobaltový běžec, Krunýřový kolos, Xenomorfní Matriarcha), příští jediný zásah — i silný Overdrive nebo Přetížení — pouze praskne 1 Pip a neubere Zdraví ani Brnění.',
      tacticalTip:
        'Neplýtvej obřím Útokem ani Overdrivem do aktivního Pipu. Nejprve ho praskni lehkým Útokem, protiúderem Obrany nebo průrazným TECH pulzem.',
      keywords: ['pip', 'aegis', 'diamant', 'štít', 'kolos', 'běžec'],
    },
    phase_lock: {
      term: '50% Fázová brána',
      shortTag: 'Práh bosse',
      summary: 'Prahová pasivní schopnost Xenomorfní Matriarchy, která při prvním poklesu na 50 % HP zastaví poškození a přidá +8 Brnění a +1 Aegis Pip.',
      mechanics:
        'Jednou za boj se poškození zastaví přesně na 50 % max. Zdraví (52 HP na výchozí obtížnosti). Matriarcha okamžitě získá +8 Brnění a obnoví si 1 Aegis Pip (◆).',
      tacticalTip:
        'Nepřepal všechna posílení do rány, která spustí 50% Fázovou bránu — nech si nástroj na prasknutí nového Pipu a stržení +8 Brnění.',
      keywords: ['fázový', 'zámek', 'brána', 'boss', 'matriarcha', '50%'],
    },
    dmg_boost: {
      term: 'Posílení útoku (+% DMG)',
      shortTag: 'Násobič útoku',
      summary: 'Procentuální bonus, který zvyšuje celkové poškození aktivovaných dílků Útoku.',
      mechanics:
        'Násobí součet základního poškození Útoku jako floor(základ × (1 + Bonus / 100)). Na konci každého tahu klesne o 10 procentních bodů. Nezvyšuje Overdrive, protiúder Obrany ani průrazný TECH zásah.',
      tacticalTip:
        'Nejprve naber posílení přes TECH dílky, podrž Útoky o tah déle a pak udeř naplno dřív, než bonus opadne.',
      keywords: ['boost', 'posílení', 'dmg', 'poškození', 'násobič', 'pokles'],
    },
    armor_pierce: {
      term: 'Průraz brněním (PIERCE)',
      shortTag: 'Zásah přímo do HP',
      summary: 'Poškození, které obchází Brnění mutantů a míří přímo do Zdraví.',
      mechanics:
        'Leopoldův Overdrive Velká flèche, Riposta, Bio-exploze, Zuriin Solární jestřáb i průrazné TECH pulzy obcházejí Brnění ze 100 %. Fázový emitor čepele propustí skrz Brnění 40 % poškození každého Útoku. Aktivní Aegis Pip (◆) však stále pohltí celý zásah.',
      tacticalTip:
        'Skvělé proti Krunýřovým kolosům nebo skupinám posíleným Aegis projekcí (+4 Brnění všem).',
      keywords: ['průraz', 'pierce', 'brnění', 'čepel', 'emitor'],
    },
    armor_shred: {
      term: 'Drcení brnění (SHRED)',
      shortTag: 'Plošné odzbrojení',
      summary: 'Efekt dílků TECH, který strhne Brnění VŠEM žijícím mutantům najednou.',
      mechanics:
        'Spouští jej Zuriin vrozený dílek (-8 BRN všem) nebo AI čip Lamač pancíře.AI (-10 BRN všem). Snižuje Brnění každému mutantovi (min. 0) a zároveň přednímu cíli udělí přímé průrazné DMG.',
      tacticalTip:
        'Ideální v 1. tahu proti Kobaltovému běžci a Krunýřovému kolosovi — odhalíš jejich Zdraví pro celou skupinu.',
      keywords: ['drcení', 'stržení', 'shred', 'emp', 'brnění', 'lamač', 'zuri'],
    },
    cleave: {
      term: 'Rozmach (CLEAVE)',
      shortTag: 'Plošný přesah',
      summary: 'Sekundární poškození zadních mutantů při Přetížení Útoku.',
      mechanics:
        'Aktivace Přetížení Útoku zasáhne všechny zbývající živé mutanty za předním cílem za 50 % celkového poškození. Využívá i 40 % průraz z Fázového emitoru čepele.',
      tacticalTip:
        'Rozmach umí zdarma prasknout Aegis Pipy mutantům stojícím v zadních řadách.',
      keywords: ['rozmach', 'cleave', 'plošné', 'přetížení'],
    },
    riposte: {
      term: 'Riposta, Protiúder a Odraz',
      shortTag: 'Obranný protiúder',
      summary: 'Poškození vrácené mutantovi přes Leopoldovu Ripostu, Přetížení Obrany nebo Kinetický reflektor.',
      mechanics:
        'Leopoldova Riposta vyšle okamžitý průrazný výpad za 5 DMG pokaždé, když mutant zaútočí do jeho Štítu. Přetížení Obrany udělí 8 protiúderného DMG přednímu mutantovi a Kinetický reflektor vrátí 3 DMG útočníkovi zachycenému Štítem či Brněním.',
      tacticalTip:
        'Spoj Leopoldovu Ripostu se silnými tahy Obrany pro bezplatné praskání Aegis Pipů.',
      keywords: ['odveta', 'odplata', 'odraz', 'riposte', 'riposta', 'obrana', 'reflektor', 'leopold'],
    },
    tile_pool: {
      term: 'Hlavní zásobník dílků a Paměť',
      shortTag: 'Zásobník a RAM',
      summary: 'Trvalý zásobník vrozených dílků hrdiny doplněný o dílky z aktivních AI čipů dovedností do limitu Paměti (RAM).',
      mechanics:
        'Každý AI čip dovednosti zabírá určitou Paměť (RAM) a přidává 1–3 dílky do Hlavního zásobníku dílků. Mimo boj můžeš čipy instalovat, ukládat do Trezoru čipů či rozebrat v okně Čipy a Pool. V boji leží na desce 6 dílků (až 9 s Nabitím).',
      tacticalTip:
        'Udržuj zásobník štíhlý — uložením slabších čipů do Trezoru čipů zvýšíš šanci na pravidelná 4dílná Přetížení.',
      keywords: ['pool', 'paměť', 'ram', 'čipy', 'trezor', 'zásobník', 'cyklus', 'dlaždice', 'dílky'],
    },
    held_tiles: {
      term: 'Držený dílek (DRŽENO)',
      shortTag: 'Přenos na desce',
      summary: 'Neaktivovaný dílek zůstávající na desce do příštího tahu (DRŽENO), který umožňuje skládání barev a bonus +1 Kiry.',
      mechanics:
        'Za tah aktivuješ jen 1 barvu dílků; zbylé dílky zůstávají na desce (DRŽENO) a prázdná místa se doberou do 6 (NOVÝ). Kira dává drženým dílkům Útoku a Obrany +1; Monovláknové ostří přidává +2 k drženým Útokům.',
      tacticalTip:
        'Podrž si dílky Útoku o 1 tah, zatímco aktivuješ TECH nebo Obranu, a poskládej si silné Přetížení.',
      keywords: ['držené', 'drženo', 'nový', 'held', 'monovlákno', 'dílky', 'dlaždice'],
    },
    stack_surge: {
      term: 'Přetížení (Stack Surge)',
      shortTag: 'Bonus za 4+ dílky',
      summary: 'Bonusový efekt při aktivaci 4+ nezablokovaných dílků stejné barvy v jednom tahu (3+ s Rezonátorem přetížení).',
      mechanics:
        'Přetížení Útoku: Zničí celé Brnění předního cíle + 50 % rozmach všem ostatním. Přetížení Obrany: Udělí 8 DMG přednímu mutantovi. Přetížení TECH: Přidá +15 % Overdrive a +6 Štítu.',
      tacticalTip:
        'Sleduj pruh Příští dílky, abys věděl, kdy ti další dobírání doplní 4 dílky stejné barvy.',
      keywords: ['přetížení', 'surge', 'rezonátor', 'rozmach', 'dílky', 'dlaždice'],
    },
    overdrive: {
      term: 'Overdrive (OD)',
      shortTag: '0 AP manévr',
      summary: '100% nabitý speciální manévr hrdiny (0 AP, neukončí tah), který udělí plošné poškození a unikátní efekt.',
      mechanics:
        'Nabíjení za dílek: Kira +10 % ATK / +4 % DEF / +12 % TECH; Auraline +15 % Jádro reaktoru či TECH / +5 % ATK/DEF; Zuri +20 % TECH / +4 % ATK/DEF; Božena +6 % ATK / +10 % DEF / +10 % TECH; Leopold +8 % ATK / +10 % DEF / +8 % TECH. Spuštění Overdrive vynuluje OD, zasáhne VŠECHNY mutanty (Leopoldova Velká flèche má 100% průraz), očistí desku od Bloku/Kletby/Strusky a NEUKONČÍ tah.',
      tacticalTip:
        'Spusť Energetický dropkick Kiry (12 vpřed + odkop + 10 plošně + 8 Štít) nebo Protokol Solární roj Zuri (-12 BRN všem) PŘED aktivací Útoku ve stejném tahu!',
      keywords: ['overdrive', 'od', 'mezerník', 'dropkick', 'salva', 'roj', 'verdikt', 'flèche', 'fleš'],
    },
    corrode: {
      term: 'Koroze (KOR)',
      shortTag: 'Oslabený štít',
      summary: 'Stav hrdiny, který přímo odečítá získaný Štít při aktivaci Obrany (-1 Štít za stupeň) až do očištění.',
      mechanics:
        'Každý stupeň Koroze odečte 1 Štít z celkového Štítu získaného při aktivaci sady Obrany (minimálně 0). Uděluje ji kyselinový útok Žlučového plivače a Xenomorfní Matriarchy (+2 KOR). Na konci tahu klesne o 1 a neovlivňuje Štít z TECH ani Overdrive.',
      tacticalTip:
        'Korozi odstraň AI čipem Systémová očista.AI (-2 KOR) či Overdrivem Zuri (-2 KOR), nebo se spolehni na TECH Štíty.',
      keywords: ['koroze', 'kor', 'kyselina', 'štít', 'očista'],
    },
    jammed_tile: {
      term: 'Blokovaný dílek (BLOK)',
      shortTag: 'Uzamčení dílku',
      summary: 'Uzamčený stav jednoho dílku na desce po nekrytém kyselinovém zásahu Matriarchy nebo přehřátí v Přesčase, který brání aktivaci na 1 tah.',
      mechanics:
        'Pokud Xenomorfní Matriarcha udělí kyselinovým útokem alespoň 1 poškození do Zdraví (nebo při přehřátí v Přesčase), 1 dílek na desce se zablokuje. Nelze jej aktivovat ani započítat do Přetížení; odblokuje se po tvé příští akci (nebo ihned při Overdrive).',
      tacticalTip:
        'Vykryj kyselinový útok Matriarchy Štítem na 100 % — při 0 ztráty Zdraví se žádný dílek nezablokuje a nezískáš Žíravou strusku.',
      keywords: ['blokovaný', 'blok', 'jammed', 'matriarcha', 'kyselina', 'dlaždice', 'dílek'],
    },
    spike_retaliate: {
      term: 'Trnová odplata',
      shortTag: 'Protiúder mutanta',
      summary: 'Volitelný modifikátor mutanta trestající přežitý běžný Útok bez Přetížení okamžitou odplatou za 3 DMG.',
      mechanics:
        'Je-li na mutantovi aktivní, zásah normálním Útokem (pod hranicí Přetížení) bez zabití okamžitě udělí 3 DMG do Štítu/Brnění/Zdraví. Nespustí se při zabití, Přetížení Útoku, TECH, Přetížení Obrany ani Overdrive.',
      tacticalTip:
        'Sleduj varování ⚠ ODPLATA v náhledu tahu a doraž mutanta jednou ranou nebo Přetížením.',
      keywords: ['odplata', 'trnitý', 'spike', '3 dmg'],
    },
    volatile_burst: {
      term: 'Bio-exploze',
      shortTag: 'Řetězový výbuch',
      summary: 'Pasivní schopnost Spórového roztoče při smrti, která udělí 6 průrazného DMG všem ostatním živým mutantům (a praská Aegis Pipy).',
      mechanics:
        'Jakmile Spórový roztoč padne, okamžitě způsobí 6 průrazného poškození všem přeživším mutantům na mostě (praská Aegis Pipy, obchází Brnění a může řetězově odpálit další Spórové roztoče).',
      tacticalTip:
        'Zlikviduj předního Spórového roztoče, když za ním stojí silně obrnění mutanti — explozí jim prorazíš Zdraví zadarmo.',
      keywords: ['exploze', 'roztoč', 'řetěz', 'průraz', 'výbuch'],
    },
    thermal_charge: {
      term: 'Žárové nabíjení',
      shortTag: 'Odpočet 3 tahy',
      summary: 'Žárový žahavec se 2 tahy neškodně nabíjí a ve 3. tahu vypálí Těžký výboj za 7 Přetlak (14 DMG bez krytí).',
      mechanics:
        'První 2 tahy cyklu neudělují žádné poškození a odpočítávají čas do výboje (2T → 1T). Ve 3. tahu udeří za 7 Přetlak (až 14 DMG bez krytí v základní Úrovni 3). Zásah za 16+ DMG v jednom tahu mu Prolomí postoj (Omráčení) a vrátí odpočet na začátek.',
      tacticalTip:
        'Zasaď Žárovému žahavci 16+ DMG za 1 tah pro Omráčení a reset odpočtu, nebo jej prohoď dopředu klávesou [R].',
      keywords: ['nabíjení', 'žahavec', 'žárové', '14 dmg', 'přetlak', 'odpočet', 'omráčení'],
    },
    stagger: {
      term: 'Prolomený postoj (Omráčení)',
      shortTag: 'Přerušení 16+ DMG',
      summary: 'Stav Omráčení vyvolaný zásahem za 16+ DMG v jednom tahu proti mutantovi připravujícímu Nabíjení nebo Těžký úder (sníží akci na 0 DMG).',
      mechanics:
        'Pokud Žárový žahavec (nabíjení), Krunýřový kolos (Těžký úder) nebo Xenomorfní Matriarcha (Těžký úder) utrpí 16+ celkového poškození do HP a Brnění v jednom tahu a přežije, má PROLOMENÝ POSTOJ (OMRÁČEN): jeho příští akce klesne na 0 DMG a nabíjení se vrátí na 2T.',
      tacticalTip:
        'Sleduj štítek ⚡ OMRÁČÍ! na kartě mutanta při najetí na silný Útok nebo Overdrive.',
      keywords: ['omráčení', 'stagger', 'postoj', '16', 'kolos', 'žahavec', 'boss'],
    },
    tile_hex: {
      term: 'Kletba dílku (⬡)',
      shortTag: 'Cílená kletba',
      summary: 'Cílená kletba umístěná na silný dílek Útoku či Obrany Xenomorfní Matriarchou, která při aktivaci léčí a obrňuje sesilatele.',
      mechanics:
        'V sudých tazích (2., 4., 6. tah...) Xenomorfní Matriarcha označí silný dílek Útoku či Obrany značkou ⬡ KLETBA. Pokud tuto barvu aktivuješ, zatímco žije, okamžitě se vyléčí +3 HP a získá +2 Brnění. Zabití sesilatele nebo Overdrive Kletbu zruší.',
      tacticalTip:
        'Aktivuj jinou barvu, zabij sesilatele přes Overdrive/Rozmach/Prohoz, nebo jeho léčení přeraz.',
      keywords: ['kletba', 'hex', 'plivač', 'boss', 'léčení', 'overdrive', 'dlaždice', 'dílek'],
    },
    caustic_slag: {
      term: 'Žíravá struska (☣)',
      shortTag: 'Spalitelný odpad',
      summary: 'Spalitelný nulový škodlivý dílek vstříknutý do odkládacího či dobíracího zásobníku po nekrytém zásahu kyselinou; při držení na konci tahu pálí za 2 DMG.',
      mechanics:
        'Až 2 kusy Žíravé strusky (barva TECH, hodnota 0) mohou vstoupit do cyklu po nezablokovaném zásahu kyselinou. Každá Struska držená na desce na konci tahu udělí 2 DMG. Aktivace TECH nebo spuštění Overdrive Strusku trvale spálí.',
      tacticalTip:
        'Vykryj kyselinu Štítem, nebo Žíravou strusku bezpečně spal příští sadou TECH či Overdrive.',
      keywords: ['struska', 'blight', 'kyselina', 'spálit', 'tech', 'overdrive'],
    },
    overwhelm: {
      term: 'Přetlak (×2)',
      shortTag: 'Trest bez Štítu',
      summary: 'Zdvojnásobí každou část nepřátelského úderu, která projde skrz Štít — tvrdě trestá nekryté tahy.',
      mechanics:
        'Využívá jej Zuřivý zákus Vzteklého MutPsa (6 ×2, až 12 DMG bez Štítu hned po úvodním Skoku za 5), Těžký úder Krunýřového kolose (6 ×2) a nabitý výboj Žárového žahavce (7 ×2). Každý bod přesahující Štít se před zásahem do Brnění či HP násobí 2×.',
      tacticalTip:
        'Vzteklý MutPes má 0 Brnění a 0 Aegis Pipů: buď mu rychle sraz 20 HP ještě před 2. tahem, nebo naber Štít alespoň 6 pro úplné vykrytí.',
      keywords: ['přetlak', 'overwhelm', 'x2', 'mutpes', 'vzteklý mutpes', 'mutdog', 'zákus', 'skok', 'kolos', 'žahavec'],
    },
    optical_cloak: {
      term: 'Optický plášť',
      shortTag: '90 % průchod',
      summary: 'Maskovací manévr Zdivočelé sestry v 1. tahu: pohltí jen 10 % DMG a 90 % projde na mutanta za ní.',
      mechanics:
        'Dokud je Optický plášť aktivní, Zdivočelá sestra utrpí jen 10 % poškození z čelního útoku a 90 % přesměruje na mutanta za sebou (pokud tam stojí). Po 1 tahu zmizí a sestra připraví výpad za 7 Průraz.',
      tacticalTip:
        'Útoč do maskované sestry v čele pro odstřelení zadního mutanta, nebo ji prohoď klávesou [R] dřív, než zaútočí.',
      keywords: ['optický plášť', 'maskování', 'zdivočelá sestra', '90%'],
    },
    blitz_reflex: {
      term: 'Bleskový reflex',
      shortTag: 'Tah zdarma Kiry',
      summary: 'Charakteristická schopnost Kiry: po aktivaci Útoku okamžitě doplní desku a přidá tah zdarma.',
      mechanics:
        'Když je přebíjení Bleskového reflexu na 0, aktivace Útoku ihned doplní desku na 6 dílků a dá tah zdarma před akcí mutantů (přebíjení 3 tahy). Plné vykrytí zásahu Štítem spustí Úhybný skok (-1 tah přebíjení).',
      tacticalTip:
        'V 1. tahu zahraj Útok pro tah zdarma na Obranu a pak plným krytím zkrať přebíjení.',
      keywords: ['bleskový reflex', 'kira', 'tah zdarma', 'úhybný skok'],
    },
    tight_leash: {
      term: 'Napnuté vodítko a Napětí',
      shortTag: 'Božena a Baron',
      summary: 'Pasivní schopnost Boženy sbírající Napětí vodítka (0–3) při Obraně, TECH a krytí Štítem pro Baronův Vypuštěný výpad.',
      mechanics:
        'Každý tah Obrany či TECH — nebo vykrytí zásahu Štítem — přidá +1 Napětí vodítka (max 3). Aktivace Útoku spotřebuje veškeré Napětí a přidá +5 DMG, -4 Brnění a +4 Omráčení za každý stupeň.',
      tacticalTip:
        'Naber 2–3 Napětí za Štítem nebo přes Velký verdikt (+2 Napětí), než Barona vypustíš na obrněného či nabíjejícího mutanta.',
      keywords: ['napnuté vodítko', 'napětí', 'vypuštěný výpad', 'božena', 'baron'],
    },
    touche: {
      term: 'Touché',
      shortTag: 'Leopoldova přesnost',
      summary: 'Šermířská pasivní schopnost Leopolda přidávající +5 DMG a +4 Omráčení při útoku na předního mutanta chystajícího úder.',
      mechanics:
        'Spustí se automaticky při Útoku, pokud přední mutant signalizuje útočnou akci (Útok, Těžký úder, Nabíjení, Kyselinu či Sání), a přidá +5 poškození a +4 Omráčení k Prolomení postoje.',
      tacticalTip:
        'Pomocí Prohozu [R] přitáhni útočícího či nabíjejícího mutanta dopředu, aby každý Útok spustil Touché.',
      keywords: ['touche', 'touché', 'leopold', 'omráčení', 'duelista'],
    },
    lucian_kestrel: {
      term: 'Lucian Kestrel',
      shortTag: 'Boss Věže Aevum',
      summary: 'CEO Aevum Labs kážící dokonalost bez bolesti, dokud jeho prázdná figurína při 50 % HP nepraskne a neodhalí Mozek Ouroboros.',
      mechanics:
        'V 1. fázi střídá průrazné paprsky, léčení Protokolovým boosterem a těžké údery ÚNIKOVÉ RYCHLOSTI. Při 50 % HP se rozpadne v Mozek Ouroboros (+8 Brnění, +1 Aegis Pip) se Synaptickou bouří a Rekompilací.',
      tacticalTip:
        'Šetři si útočné sady nebo Overdrive přes 50% hranici, abys mohl ve 2. fázi okamžitě přerušit Rekompilaci.',
      keywords: ['lucian', 'kestrel', 'aevum', 'ouroboros', 'transhuman'],
    },
    self_recompile: {
      term: 'Sebe-rekompilace',
      shortTag: 'Léčivá smyčka Ourobora',
      summary: 'Nabíjecí signalizace 2. fáze Mozku Ouroboros, která obnoví 14 HP a +6 Brnění, pokud ji nepřeruší Omráčení.',
      mechanics:
        'Signalizuje 1 tah nabíjení před vyléčením 14 HP a přidáním +6 Brnění. Zásah za 16+ DMG v jednom tahu spustí Prolomení postoje a léčení zruší.',
      tacticalTip:
        'Když Mozek Ouroboros začne nabíjet Sebe-rekompilaci, udeř 4+ Útokem nebo Overdrivem.',
      keywords: ['rekompilace', 'ouroboros', 'omráčení', 'léčení'],
    },
  },
};
