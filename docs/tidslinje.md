# Tidslinjen over kalenderen

Tidslinjen viser hele planen på en gang, over månedskalenderen på `/planlegger/kalender`.
Komponenten er `src/components/planner/timeline/LeaveTimeline.tsx`, og all dato- og gaplogikk ligger i `buildTimelineModel` i `src/lib/calculator/timeline.ts`.
Modellen bygges fra periodene i storen, så tidslinjen stemmer også etter at brukeren har endret periodene.

Løsningen ble valgt etter at tre varianter ble laget og sammenlignet i appen (Claude, GPT og Gemini med samme funksjonelle brief og de samme kravene).

## Jobbene den skal gjøre

Viktigst først:

1. **Orientering:** Hvor i planen er måneden jeg ser på nå?
2. **Gapet:** Hvor er gapet, og hvor mye er udekket? Selve handlingen «Fyll gapet med ferie» ligger i gap-varselet rett over, så den finnes bare ett sted.
3. **Hvem er hjemme når:** Mor og far hver for seg, samtidig permisjon, og ferie, ulønnet og annet.
4. **Navigering:** Hoppe raskt til en måned eller en milepæl.
5. **Veien til endring:** Åpne en periode fra tidslinjen når det er entydig hvilken.

## Slik er den bygget

- **Milepælrad** øverst med alle milepælene og datoene: Start, Termin, Far tar over, Slutt og Bhg.
  Hele rada er ett tab-stopp, og piltastene flytter mellom milepælene.
- **Én rad per forelder** på samme tidsakse, og en egen rad for gapet når barnehage er valgt.
  Hel flate er permisjon. Ferie, ulønnet og annet har ulike kanter, så farge ikke alene bærer betydningen.
  Skravert betyr udekket gap, og en smal heltrukket strek betyr dekket.
- **Månedsaksen** er én `role="slider"`: trykk på en måned for å gå dit, eller hold og dra for å se månedsnavnet før du slipper.
  Piltastene bytter måned, og Home og End går til hver sin ende av planen.
  Brede måneder viser kort månedsnavn. Smale måneder (mobil) viser bare årstall ved årsskifte og navnet på måneden som er valgt, ikke enkeltbokstaver.
- **Oppsummeringen** under sier hva som skjer i måneden, for eksempel «Mor i permisjon → Far i permisjon» eller «4 uker 2 dager uten dekning».
  Når måneden har én periode som kan endres, åpner oppsummeringen med blyanten den direkte.
- **Tekstalternativ:** «Faser i planen» er en skjult liste med hele planen i rekkefølge, for skjermlesere.

## Krav

Kravene testes i `e2e/tidslinje.spec.ts` (K1-K8):

- **Struktur:** Én region «Permisjonstidslinje» med `data-timeline`, `data-active-month="yyyy-MM"` og `data-uncovered-workdays`, og lista «Faser i planen» i riktig rekkefølge.
- **Milepæler og måneder:** Knapper som begynner med «Start », «Slutt » og «Bhg » bytter til riktig måned.
  Hver måned har `data-timeline-month`, bare den viste har `data-active="true"`, og flatene er minst 24 px høye uten å overlappe.
- **Tastatur:** Høyst seks tab-stopp. Elementet med `data-timeline-nav` bytter måned med piltastene, Home og End.
- **Riktighet:** Når gapet fylles med ferie eller endringen angres, oppdateres tidslinjen uten omlasting, og tallet stemmer med gap-varselet.
- **UU:** Ingen axe-brudd på 390 og 1280 px, ingen vannrett scrolling på 320 px, og ingen animasjoner med redusert bevegelse.
- **Rettigheter:** Fungerer når bare mor eller bare far har rett.

## Kjente svakheter

- Med 30 måneder er én måned bare rundt 10 px bred på en mobil på 390 px. Da er det lettere å dra enn å treffe på første forsøk.
- Svært korte perioder er lettere å lese i oppsummeringen enn på radene.
