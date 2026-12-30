# Designbrief: Permisjonsplanleggeren

Denne briefen går til en designer som skal redesigne hele appen.
Den beskriver hva appen skal kunne, hvilke regler den må følge, og hvilke krav løsningen må oppfylle.
Den sier ingenting om hvordan appen ser ut i dag, og det er meningen.

**Slik leser du briefen**

- **Skal** er et krav. **Bør** er et ønske.
- **[NY]** betyr at funksjonen ikke finnes i dag, men skal med i det nye designet.
- Krav har en ID (F = funksjonelt, I = informasjon og forbehold, K = kvalitet). Bruk ID-ene i leveransen, så vi kan sjekke at alt er med.
- Tekst i «anførselstegn» viser hva som må sies. Du kan foreslå bedre ordlyd, men ikke endre den faglige meningen.

**Du bestemmer** visuelt uttrykk, farger, typografi, ikoner, illustrasjoner, navigasjon, sideinndeling, rekkefølge, komponenter og interaksjonsmønstre.
Når briefen deler funksjonene i grupper, er det for å gjøre dem lette å finne. Det er ikke et forslag til skjermbilder.

## 1. Produktet

Permisjonsplanleggeren er et gratis nettsted der foreldre i Norge planlegger foreldrepermisjonen.
De legger inn termin og noen valg, og får en plan de kan justere dag for dag.

Appen svarer på tre spørsmål:

1. **Rekker permisjonen til barnehagestart?** Ofte er det flere måneder mellom siste permisjonsdag og første barnehagedag. Vi kaller det **gapet**. Det må dekkes med ferie, ulønnet permisjon eller annen hjelp.
2. **Bør vi velge 80 % eller 100 % dekningsgrad?** 80 % gir lengre permisjon med lavere utbetaling. Hva som lønner seg, avhenger av lønn, gap og feriepenger.
3. **Hva har familien i inntekt, måned for måned?**

Det viktigste er at appen er en **interaktiv plan**, ikke bare en kalkulator.
Brukeren skal kunne prøve seg fram og straks se hva en endring gjør med gapet.

### Brukerne

- Gravide og nybakte foreldre, ofte førstegangsforeldre uten kjennskap til reglene.
- De bruker ofte mobilen, er slitne, har kort tid og blir avbrutt.
- To foreldre ser ofte på planen sammen, men planen ligger på én enhet.
- Noen har variabel lønn, lønn over Navs tak eller turnusjobb.
- Noen er alene om å ha rett til foreldrepenger.
- Noen opplever for tidlig fødsel eller sykdom. Tonen må tåle det.

### Slik vet vi at designet virker

- En førstegangsforelder kommer fra forsiden til en ferdig plan på omtrent fem minutter.
- Brukeren kan straks svare på: Hvem er hjemme når? Er det et gap? Hvor stort er det? Hva kan vi gjøre med det?
- Brukeren forstår at tallene er veiledende, og at appen ikke er fra Nav.
- Brukeren tør å prøve seg fram, fordi endringer er enkle å angre.

## 2. Ord vi bruker

| Ord | Betydning |
|---|---|
| Foreldrepenger | Penger fra Nav til foreldre som er hjemme med barnet |
| Dekningsgrad | 100 % eller 80 % av lønnen, opp til Navs tak. Gjelder begge foreldrene |
| Mødrekvote og fedrekvote | Uker som er forbeholdt hver av foreldrene |
| Fellesperiode | Uker foreldrene fordeler selv |
| Gap | Tiden mellom siste permisjonsdag og barnehagestart |
| Dekket / udekket | Om dagene i gapet er fylt med noe i planen |
| Ulønnet permisjon | Fri uten lønn eller foreldrepenger |
| Aktivitetskrav | Mor må være i arbeid, heltidsutdanning eller annen godkjent aktivitet for at far skal få visse uker |
| G og 6G | Grunnbeløpet i folketrygden. Nav regner ikke med lønn over 6G |
| Kontantstøtte | Støtte for barn uten full barnehageplass |

Vi skriver «mor» og «far eller medmor». Der plassen er liten, kan det stå «far», men valg og forklaringer må vise at medmor er inkludert.

## 3. Funksjonelle krav

### 3.1 Forside og inngang

- **F1** Forsiden skal forklare de tre spørsmålene appen svarer på, og ha en tydelig vei inn i planleggingen.
- **F2** Den skal vise en eksempelplan med mors permisjon, fars permisjon, gap og barnehagestart, så gapet blir forståelig før man har lagt inn noe. Eksempelet regnes ut fra neste år.
- **F3** Den skal si at appen er gratis, ikke krever innlogging eller konto, og tar omtrent fem minutter.
- **F4** Den skal si at opplysningene lagres lokalt, og at appen ikke er tilknyttet Nav.

### 3.2 Starte, fortsette og begynne på nytt

- **F5** Nye brukere skal se forbeholdene (I1–I3) før de begynner.
- **F6** Har brukeren en lagret plan, skal hen velge mellom å fortsette og å starte på nytt. Det skal være tydelig at å starte på nytt sletter den gamle planen.
- **F7** En påbegynt plan skal kunne fortsettes der brukeren slapp.
- **F8** Åpner noen planen direkte uten å ha en, skal de sendes til starten.

### 3.3 Opplysninger brukeren legger inn

Alt under må kunne legges inn første gang og endres senere.
Appen trenger ikke alt for å lage en plan: jobb og økonomi er valgfritt.

| ID | Opplysning | Regler og innhold |
|---|---|---|
| **F9** | Termindato | Påkrevd |
| **F10** | Om barnet er født, og fødselsdato | Valgfritt. Vises først når barnet kan være født. Kan velges fra 18 uker før termin til i dag, høyst 6 uker etter termin. Når terminen har passert uten fødselsdato, skal appen be om den |
| **F11** | Hvem har rett til foreldrepenger | Begge, bare mor, eller bare far/medmor. Forklar hovedkravet: inntekt i minst 6 av de siste 10 månedene. Forklar antall uker når bare én har rett |
| **F12** | Dekningsgrad | 100 % eller 80 %. Vis lengden for hvert valg, og hvordan gapet blir ulikt. Si at valget gjelder begge og ikke kan endres etter at man har søkt Nav |
| **F13** | Fordeling av fellesperioden | Bare når begge har rett. Velges i hele uker, fra 0 til alt til mor. Vis uker fra fellesperioden og total for hver forelder, og hva totalen består av. Har bare én rett, skal det forklares at den tar hele permisjonen |
| **F14** | Barnehagestart | Kan slås av. Appen foreslår tidligste dato ut fra fødselsmåneden og forklarer hvorfor. Brukeren kan velge en annen dato. Vis siste permisjonsdag, barnehagestart og gapets lengde |
| **F15** | Jobb, per forelder | Valgfritt. Jobbtype (kontor: helligdager bruker ikke feriedager, turnus/skift: helligdager telles med) og antall feriedager per år (standard 25). Si at dette bare gjelder ferie, ikke økonomien |
| **F16** | Månedslønn før skatt, per forelder | Valgfritt, men anbefalt, siden 80/100-svaret krever lønn |
| **F17** | Tapt variabel inntekt per måned, per forelder | Bonus, provisjon og tillegg som faller bort under permisjonen |
| **F18** | Dekker arbeidsgiver lønn over 6G? | Ja/nei. Er lønnen over 6G og svaret nei, skal appen varsle og vise taket i kroner |
| **F19** | Feriepenger fra arbeidsgiver under permisjonen? | Ja/nei, med forklaring på hva svaret betyr. Ved nei: valgfritt feriepengegrunnlag og forklaring på hvorfor feriepengene blir lavere året etter |
| **F20** | Månedlig minstegrense | Valgfritt beløp familien vil ha per måned |

Felter for en forelder uten rett skal ikke vises.

- **F21** Vanskelige ord og felter skal ha en forklaring brukeren kan åpne der ordet står.
- **F22** Når opplysningene legges inn i flere steg, skal brukeren se hvor langt hen er kommet, kunne gå tilbake uten å miste noe, og kunne bruke nettleserens tilbakeknapp.
- **F23** Mangler noe påkrevd, skal appen si hva og hvor.
- **F24** Før planen lages, skal brukeren se alle svarene samlet og kunne endre hvert av dem direkte, og så komme rett tilbake.
- **F25** Sammendraget skal vise gapets lengde. Er lønn lagt inn, skal det også vise om 80 % eller 100 % lønner seg, omtrent hvor mye, hvorfor, og hvordan gapet kan dekkes og av hvem.
- **F26** Tar far av fellesperioden, skal aktivitetskravet til mor forklares.

### 3.4 Planen: oversikt

- **F27** Brukeren skal kunne se hele planen samlet: hvem som er hjemme når, om begge er hjemme samtidig, ferie, ulønnet, annet, termin eller fødsel, barnehagestart og gap. Planen kan vare i mer enn to år.
- **F28** Brukeren skal kunne se én måned i detalj, dag for dag, med ukedager, helligdager og hva som skjer for hver forelder. Begge foreldrene kan ha noe samme dag.
- **F29** Det skal være raskt å gå til forrige og neste måned, en valgfri måned, og viktige datoer: start, termin/fødsel, bytte mellom foreldrene, permisjonsslutt og barnehagestart.
- **F30** Når brukeren ser på en måned, skal det gå fram hvor i planen den ligger.
- **F31** Innholdet i valgt måned skal finnes som tekst: perioder med forelder, type og datoer, udekkede dager og viktige datoer. En tom måned skal si at ingenting er planlagt, og hvordan man legger til noe.
- **F32** Brukeren skal kunne velge en dag og se ukedag og dato, eventuell helligdag, om det er termin, barnehagestart eller gap, og alle perioder den dagen.
- **F33** Antall uker per forelder og barnehagestart skal være lett å finne.
- **F34** Alle symboler, mønstre og farger som bærer mening, skal forklares.
- **F35** Første gang planen åpnes, bør brukeren få en kort introduksjon. Den skal kunne lukkes og ikke komme igjen.

### 3.5 Gapet

Gapet er kjernen i appen og skal være det letteste å få øye på i planen.

- **F36** Er gapet udekket, skal appen vise hvor mye som mangler, hvor mye som er dekket, og datoene for det (første) udekkede området.
- **F37** Er alt dekket, skal det sies tydelig og positivt. Finnes det ikke noe gap, eller er barnehage slått av, skal gapet ikke vises.
- **F38** Brukeren skal ha en direkte vei fra gapet til å fylle det med ferie, med datoene ferdig foreslått.
- **F39** Gapet skal oppdateres straks når en periode legges til, endres, slettes eller angres, og ha samme tall overalt.
- **F40** Gapet måles i hverdager og skrives i uker og dager, for eksempel «13 uker 1 dag».
- **F41** Kan familien få kontantstøtte i månedene før barnehagestart, skal appen vise måneder, beløp og total, et viktig vilkår, og en lenke til Nav.

### 3.6 Legge til og endre perioder

Planen består av perioder. Hver har type, forelder, startdato og siste dag.

| Type | Hvem lager den | Kan endres |
|---|---|---|
| Permisjon før fødsel (3 uker, mor) | Appen | Nei, låst |
| De 6 første ukene etter fødsel (mor) | Appen | Nei, låst |
| Kvote, fellesperiode, uker med aktivitetskrav | Appen | Ja |
| Ferie | Brukeren | Ja |
| Ulønnet permisjon | Brukeren | Ja |
| Annet, med egen beskrivelse og eget kjennetegn | Brukeren | Ja |

- **F42** Det skal alltid være lett å legge til en periode fra planen.
- **F43** For en ny periode velger brukeren type, forelder og tidspunkt. Foreldrevalget vises bare når begge har rett.
- **F44** Appen skal foreslå tidspunkter med ferdige datoer: før permisjonen, i permisjonen (bare ferie), etter permisjonen, og før barnehagestart. Brukeren kan også velge datoer selv. Forslag som ikke passer, skal ikke vises.
- **F45** Når brukeren velger datoer selv, skal hen velge start og slutt og samtidig se resten av planen, helligdager, termin og barnehagestart.
- **F46** Valgte datoer og lengde skal vises før lagring. For ferie vises også antall feriedager.
- **F47** Legges ferie oppå egen permisjon, skal appen forklare at planen regner med foreldrepenger og feriepenger samtidig, og hva man gjør hvis man heller vil utsette permisjonen.
- **F48** Legges ferie i mors 6 første uker etter fødsel, skal appen si at det ikke kan kombineres.
- **F49** «Annet» skal ha en beskrivelse, for eksempel «Bestemor passer», og et kjennetegn brukeren velger blant flere. I dag er det en farge, men andre løsninger er mulige.
- **F50** Alle perioder som ikke er låst, skal kunne åpnes, endres og slettes fra oversikten, måneden og dagen.
- **F51** Låste perioder skal vise at de er låst og hvorfor. De 6 ukene etter fødsel skal også vise unntaket ved sykdom og sykehusinnleggelse.
- **F52** Etter hver endring skal brukeren få en kort bekreftelse som sier hva som skjedde, og hva det gjorde med gapet: «Perioden er lagt til. Gapet er nå 9 uker 1 dag (var 13 uker 1 dag).»
- **F53** Endringer i perioder skal kunne angres, flere steg tilbake, både rett etter endringen og senere i samme økt.

### 3.7 Fødsel

- **F54** Før fødsel skal appen si at planen regner fra termin, og at en tidlig fødsel gjør at permisjonen slutter tidligere og gapet blir større.
- **F55** Kan fødsel litt før eller etter termin flytte retten til barnehageplass, skal appen varsle med dato og konsekvens.
- **F56** Når fødselsdatoen er lagt inn, skal appen forklare hva som ble endret: på termin, etter termin, før termin, eller før svangerskapsuke 33.
- **F57** Endret barnehagerett på grunn av fødselsmåneden skal forklares.

### 3.8 Huskeliste

- **F58** Appen skal lage en huskeliste ut fra planen, sortert etter dato. Hvert punkt har dato eller periode, tittel, kort forklaring og lenke til kilden.
- **F59** Punktene er: søke om foreldrepenger (per forelder), si fra til arbeidsgiver (per forelder), fars eller medmors to uker rundt fødselen, søke om barnehageplass (kommunens frist, uten dato), og siste frist for å bruke foreldrepengene.
- **F60** Punkter som er passert, skal være tydelig merket.
- **F61** Har bare far/medmor rett, skal appen forklare at 10 uker er uten aktivitetskrav, og at resten krever at mor er i godkjent aktivitet.

### 3.9 Økonomi

- **F62** Svaret på «80 % eller 100 %?» skal komme først: hvilket valg som gir mest, hvor mange kroner det skiller, og hovedårsaken i én setning. Er forskjellen under 10 000 kr, skal den omtales som liten. Er summen lik, skal det sies.
- **F63** Brukeren skal kunne se regnestykket for begge alternativene side om side: utbetaling fra Nav, lønn utenfor permisjonen, udekket gap, tapt variabel inntekt, tapt feriepengeopptjening og total. Rader uten beløp kan utelates.
- **F64** Månedlig inntekt for familien skal vises for hele planen: foreldrepenger, lønn og feriepenger, total, avvik fra vanlig inntekt og om det er ferie den måneden.
- **F65** Er minstegrensen satt, skal måneder under grensen og måneder nær grensen være lette å skille fra resten.
- **F66** Samlet inntekt over tid skal kunne sammenlignes for 80 % og 100 %. Tallene skal også være tilgjengelige uten å tolke en graf **[NY]**.
- **F67** Bruk av mødrekvote, fedrekvote og fellesperiode skal vises, som brukt og totalt.
- **F68** Er kontantstøtte aktuell, skal den nevnes. Den er lik for begge alternativene og er ikke med i sammenligningen.
- **F69** Er lønn ikke lagt inn, skal appen forklare hva man får vite, gi en direkte vei til å legge den inn, og si at lønnen bare lagres på enheten.
- **F70** Forutsetningene skal kunne leses der tallene står: begge alternativene regnes over samme tidsrom, gapet regnes som at én forelder er hjemme uten lønn, og tapt feriepengeopptjening merkes først året etter.

### 3.10 Endre grunnlaget og slette

- **F71** Alt fra 3.3 skal kunne endres etter at planen er laget. Gjeldende verdier skal være synlige. I dag kan jobbopplysninger, tapt variabel inntekt og feriepengegrunnlag ikke endres etterpå, så det er **[NY]**.
- **F72** Endres termin, fødselsdato, rettigheter, dekningsgrad eller fordeling, skal brukeren bekrefte. Appen skal si hva som blir regnet på nytt (permisjonen), og hva som beholdes (egne perioder, som kan trenge justering).
- **F73** Brukeren skal kunne slette alle data. Det krever bekreftelse og sender brukeren til starten.
- **F74** Planen lagres automatisk. Brukeren skal vite det, men aldri måtte lagre selv.

### 3.11 Andre sider og tilstander

- **F75** Om-side: formål, målgruppe, hvordan det virker, beregningsgrunnlag, åpen kildekode, kontakt og forbehold.
- **F76** Personvernside: hva som lagres lokalt, anonym statistikk, tredjeparter, rettigheter og hvordan data slettes.
- **F77** Forbehold og lenker til om-siden, personvern og kildekoden skal kunne nås fra alle sider.
- **F78** Feilside: forklar enkelt at noe gikk galt, tilby å prøve igjen, og tilby å starte på nytt med tydelig beskjed om at planen slettes.
- **F79** Design også tilstander for lasting, tom plan, manglende lønn, ingen gap, delvis dekket gap, dekket gap og ugyldige verdier.

## 4. Nav-regler som påvirker designet

Dette er reglene designet må ha plass til.
Tallene endrer seg, så ingen av dem skal ligge i bilder eller illustrasjoner.
Fullstendige regler med kilder ligger i [`docs/nav/`](https://github.com/kongebra/permisjonsplalegger/tree/main/docs/nav).

### Antall uker for ett barn

| | 100 % | 80 % |
|---|---|---|
| **Begge har rett, totalt** | 49 uker | 61 uker 1 dag |
| Før termin (mor) | 3 uker | 3 uker |
| Mødrekvote | 15 uker | 19 uker |
| Fedrekvote eller medmorkvote | 15 uker | 19 uker |
| Fellesperiode | 16 uker | 20 uker 1 dag |
| **Bare mor har rett, totalt** | 49 uker | 61 uker 1 dag |
| **Bare far/medmor har rett, totalt** | 40 uker | 52 uker 1 dag |
| – uten aktivitetskrav | 10 uker | 10 uker |
| – med aktivitetskrav | 30 uker | 42 uker 1 dag |

- En uke er fem hverdager. «1 dag» er én hverdag.
- De 6 første ukene av mødrekvoten kommer rett etter fødselen. Unntak: Er mor syk, eller er mor eller barnet innlagt på sykehus, kan ukene brukes senere.
- Far eller medmor kan ta inntil 2 uker av kvoten samtidig med mor, fra 2 uker før termin til 6 uker etter fødsel. Noen arbeidsgivere dekker disse ukene, og da kan kvoten spares.
- Tar far av fellesperioden, må mor være i godkjent aktivitet.
- Dekningsgraden gjelder begge og kan ikke endres etter søknad.

### Fødsel

- **Etter termin:** permisjonen slutter som planlagt, men fellesperioden blir kortere.
- **Før termin:** permisjonen slutter tilsvarende tidligere.
- **Før svangerskapsuke 33:** permisjonen forlenges med dagene fra fødsel til termin.

### Barnehage

| Barnet er født | Rett til plass |
|---|---|
| Januar–august | Fra august året etter |
| September–november | Innen utgangen av fødselsmåneden året etter |
| Desember | Fra august to år etter fødselsåret |

Kommunen bestemmer søknadsfristen, og barnehagen bestemmer oppstartsdagen.

### Penger

- Nav regner med lønn opp til 6G: 819 294 kr i året. G er 136 549 kr fra 1. mai 2026 og endres hvert år.
- Nav betaler feriepenger på 10,2 %, bare for de første 12 ukene (100 %) eller 15 ukene (80 %).
- Kontantstøtte er 7 500 kr i måneden når barnet er 13–19 måneder og ikke har barnehageplass. Den kan gis i høyst 7 måneder.

### Frister

- Nav anbefaler å søke 4–6 uker før permisjonen starter. Mor kan tidligst søke i svangerskapsuke 22.
- Arbeidsgiver skal ha beskjed senest 1 uke før ved fravær over 2 uker, 4 uker før ved over 12 uker, og 12 uker før ved over ett år.
- Foreldrepengene må brukes før barnet fyller 3 år.

## 5. Forbehold og tillit

Dette er like viktig som funksjonene. Forbeholdene skal være lette å se og forstå, men ikke skremme eller stå i veien.

- **I1** Appen er **ikke fra Nav** og samarbeider ikke med Nav. Designet skal ikke ligne på Navs tjenester eller en offentlig tjeneste, og ikke bruke Navs logo eller profil.
- **I2** Alle tall og datoer er **veiledende**. Appen er laget av privatpersoner og kan inneholde feil. Brukeren må sjekke rettigheter, datoer og beløp med Nav, og feriepenger og variabel lønn med arbeidsgiver.
- **I3** Planen er **ikke en søknad**, og ingenting sendes til Nav eller arbeidsgiver **[NY]**.
- **I4** Vi gjør det vi kan for å holde reglene oppdatert, men regler og satser kan endre seg uten at appen er oppdatert ennå. **[NY]**
- **I5** Brukeren skal kunne se når reglene sist ble kontrollert mot Nav, og hvilket grunnbeløp appen bruker. **[NY]**
- **I6** Forbeholdet skal finnes på alle sider, i starten av planleggingen og i nærheten av økonomitallene.
- **I7** Regler og frister skal ha lenke til kilden, for eksempel Nav eller Lovdata.
- **I8** Det skal være lett å melde fra om feil i reglene eller beregningene. I dag skjer det på GitHub.

Forslag til kort tekst:

> Vi er ikke Nav. Beregningene er veiledende. Vi gjør det vi kan for å følge Navs regler, men de kan endre seg. Sjekk alltid med Nav før dere søker.

### Det appen ikke regner på

Designet må ikke love dette. Der det er relevant, bør brukeren få vite det.

- Tvillinger eller flere barn, adopsjon og engangsstønad.
- Gradert permisjon, altså å jobbe delvis, og reglene for å være hjemme samtidig utover full permisjon for begge.
- Kortere uttak for far når mor jobber deltid.
- Nøyaktig feriepengeberegning for 80 %, lønn over 6G og avtaler med høyere sats enn 10,2 %.
- Skatt.
- Fars eller medmors to uker rundt fødselen ligger i huskelisten, men kan ikke legges inn som permisjon i planen.
- Sammenligningen av 80 % og 100 % følger opplysningene i 3.3, ikke perioder brukeren har flyttet på i planen. Månedlig inntekt følger planen.

## 6. Kvalitetskrav

### Universell utforming

- **K1** Oppfyll WCAG 2.2 nivå AA.
- **K2** Alt skal kunne gjøres med tastatur, uten feller og med synlig fokus som ikke blir dekket. En hel måned med dager skal ikke kreve ett tabulatortrykk per dag.
- **K3** Alt skal fungere med skjermleser. Alt som vises grafisk i planen og økonomien, skal også finnes som tekst. Beskriv dette i leveransen.
- **K4** Farge skal aldri være eneste kjennetegn. Mor, far, begge, ferie, ulønnet, annet, gap og dekket gap må kunne skilles uten farge, også når flere treffer samme dag.
- **K5** Kontrast er minst 4,5:1 for tekst, og 3:1 for stor tekst, ikoner, kontroller og grafikk som bærer mening.
- **K6** Innholdet skal fungere ved 320 px bredde uten vannrett rulling av siden, og ved 200 % zoom.
- **K7** Trykkflater bør være minst 44 × 44 px, og skal aldri være under WCAG-kravet på 24 × 24 px eller tilsvarende avstand.
- **K8** Alt som gjøres med draing eller sveiping, skal ha et alternativ med enkle trykk.
- **K9** Endringer, feil og bekreftelser skal leses opp. Meldinger som forsvinner, må stå lenge nok og kunne holdes åpne, og handlingen i dem må også finnes et annet sted.
- **K10** Bevegelse skal respektere brukerens innstilling for redusert bevegelse.

### Enheter

- **K11** Design for mobil først. Brukeren skal kunne gjøre alt på mobil, også med én hånd.
- **K12** På større skjermer skal den ekstra plassen brukes til bedre oversikt.
- **K13** Støtt siste versjoner av Safari, Chrome, Edge og Firefox.
- **K14** Appen bør ha både lys og mørk visning.

### Språk og format

- **K15** All tekst er på bokmål, i klarspråk, med korte setninger. Tonen er rolig, varm og konkret, uten skyld eller press om hvordan familier bør fordele permisjonen.
- **K16** Datoer skrives «15. mars 2027», ukene starter på mandag, og beløp skrives «55 000 kr».
- **K17** Sluttdatoen brukeren ser, er alltid siste dag i perioden.
- **K18** Sett av plass til lange tekster, som «20 uker 1 dag», «Far eller medmor» og «Ulønnet permisjon». Tekst skal kunne brytes, ikke kuttes.

### Personvern og drift

- **K19** Ingen konto, innlogging eller server med brukerdata. Planen lagres bare i nettleseren på enheten. Løsningen kan derfor ikke forutsette deling eller synkronisering.
- **K20** Ingen informasjonskapsler, og derfor ingen samtykkeboks. Statistikken er anonym og skal ikke inneholde lønn eller datoer.
- **K21** Ikke be om flere personopplysninger enn i 3.3. Ikke be om navn eller fødselsnummer.
- **K22** Planen skal overleve at fanen lukkes. En ødelagt lagret plan skal ikke låse brukeren ute.
- **K23** Appen skal lastes raskt på mobilnett, og endringer skal vises uten merkbar ventetid. Unngå tunge bilder, videoer og mange skrifter.
- **K24** Forsiden og infosidene skal kunne finnes i søkemotorer og ha et bilde for deling.
- **K25** Løsningen skal kunne bygges i Next.js, React og Tailwind.

## 7. Eksempeldata

Bruk disse tallene i skissene, så datoer og summer henger sammen.
Familien er oppdiktet, og tallene er regnet ut med appens egen kode.

**Opplysninger:** Termin 15. mars 2027. Begge har rett. Fellesperioden deles omtrent likt. Mor tjener 55 000 kr i måneden. Far tjener 75 000 kr i måneden og mister 3 000 kr i variabel inntekt. Ingen av arbeidsgiverne dekker lønn over 6G eller betaler feriepenger under permisjonen.

| | 100 % | 80 % |
|---|---|---|
| Mor | 22. februar–22. august 2027 (26 uker) | 22. februar–3. oktober 2027 (32 uker) |
| Far | 23. august 2027–30. januar 2028 (23 uker) | 4. oktober 2027–24. april 2028 (29 uker 1 dag) |
| Gap | 31. januar–31. juli 2028 (24 uker 4 dager) | 25. april–31. juli 2028 (13 uker 1 dag) |
| Barnehagestart | 1. august 2028 | 1. august 2028 |
| Utbetaling fra Nav | 692 380 kr | 692 975 kr |
| Lønn utenfor permisjonen | 1 507 834 kr | 1 332 258 kr |
| Udekket gap | −314 286 kr | −167 281 kr |
| Tapt variabel inntekt | −15 935 kr | −20 231 kr |
| Tapt feriepengeopptjening | −90 835 kr | −90 647 kr |
| **Totalt** | **1 779 158 kr** | **1 747 075 kr** |

100 % gir 32 084 kr mer. Summene kan avvike med 1 kr på grunn av avrunding.
Kontantstøtte kan gi 7 500 kr i måneden fra april til juli 2028, til sammen 30 000 kr.

**Huskeliste ved 100 %**

| Når | Hva |
|---|---|
| 11.–25. januar 2027 | Mor søker om foreldrepenger |
| 25. januar 2027 | Mor sier fra til arbeidsgiveren |
| 1. mars–25. april 2027 | Far eller medmor kan være hjemme rundt fødselen |
| 12.–26. juli 2027 | Far eller medmor søker om foreldrepenger |
| 26. juli 2027 | Far eller medmor sier fra til arbeidsgiveren |
| 15. mars 2030 | Foreldrepengene må være tatt ut |
| Kommunens frist | Søk om barnehageplass |

### Situasjoner designet må tåle

1. Begge har rett, stort gap og ingenting dekket.
2. Gapet er delvis dekket av ferie fra begge foreldrene, med et hull mellom.
3. Gapet er helt dekket.
4. Mor og far er hjemme samtidig, og en av dem har ferie de samme dagene.
5. Bare mor har rett.
6. Bare far eller medmor har rett, med aktivitetskrav.
7. Barnet er født i desember, så planen varer i omtrent to og et halvt år.
8. Barnet er født to uker før termin, og barnehageretten flytter seg.
9. Lønn er ikke lagt inn, og barnehage er slått av.
10. Lønn over 6G og flere måneder under minstegrensen.

## 8. Leveranse

1. **Konsept:** kort om ideen, hovedflyten og hvordan løsningen svarer på de tre spørsmålene i del 1.
2. **Brukerflyt** fra forsiden til en plan der gapet er dekket.
3. **Skisser for mobil (390 px) og desktop (1280 px)** av alle funksjonene, og kontroll av de vanskeligste ved 320 px.
4. **Tilstandene i F79 og situasjonene i del 7.**
5. **Designsystem:** farger, typografi, avstander og komponenter med alle tilstander, i lys og mørk visning.
6. **Interaksjon og universell utforming:** tastatur, fokus, skjermlesertekst og bevegelse for de sammensatte delene.
7. **Sporbarhet:** en tabell som viser hvor hver ID er løst. Skriv også hva som er utelatt, og hvorfor.

Er noe uklart eller i konflikt, skriv ned antakelsen og gå videre.
Ikke endre regler, tall eller forbehold for å få designet til å gå opp.
