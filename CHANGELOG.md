# Changelog

<!-- Generert av `bun run changelog` (scripts/changelog.ts). Ikke rediger for hånd. -->

## 2026-12-30

### Nytt

- Huskelisten minner om fars to uker rundt fødselen
- Se når barnet tidligst kan begynne i barnehagen

### Rettet

- 80 % gir nå 61 uker og 1 dag, slik Nav regner det
- Skjermlesere får norske navn på perioder og knapper
- Planen tåler ødelagte datoer og regner riktig på selve termindagen
- Introen til kalenderen beskriver knappene som faktisk finnes

## 2026-12-16

### Nytt

- Tydelig at dekningsgraden gjelder begge foreldrene og ikke kan endres
- Økonomifanen viser svaret på 80 eller 100 % først
- Se hvor mye kontantstøtte dere kan få før barnehagestart
- Huskeliste med når dere må søke Nav og si fra til arbeidsgiveren
- Legg inn når barnet ble født, så regner planen med fødsel før eller etter termin

### Rettet

- Planen lagres alltid automatisk, uten egen Lagre-knapp
- Knappen for å fylle gapet står bare i gap-varselet
- Tidslinjen tåler ugyldige datoer fra en ødelagt lagret plan

## 2026-12-15

### Nytt

- Nytt utseende med permisjonslinje på forsiden og tydelig gap i kalenderen
- Kalenderen hjelper deg å fylle gapet, og viser periodene i en liste
- Ny tidslinje over kalenderen som viser hvem som er hjemme og hvor gapet er

### Rettet

- Sikkerhetsoppdatering av rammeverket appen er bygget på
- Sikkerhetsoppdatering av pakkene appen bruker
- Appen logger ikke feil når statistikk er slått av

## 2026-10-17

### Nytt

- Mor og far får egne valg for når ferien skal ligge

## 2026-10-16

### Rettet

- Feriepengeukene fra NAV deles mellom foreldrene
- Ferie i permisjonen gir både foreldrepenger og feriepenger
- Vis vanlig lønn som strek når en måned gir mer enn vanlig
- Feriepengesatsene stemmer med ferieloven, og teksten om utbetaling er uten måned

### Opprydding

- Fjern død kode
- Fjern gammel kode for å skyve permisjon ved ferie

## 2026-10-15

### Rettet

- Bruk lokal datonøkkel i kalenderen og samle NO_GAP og dato-sammenligning
- Oppdater grunnbeløpet til 136 549 kr (1. mai 2026)
- Bruk kalenderdager i daysBetween så vintertid ikke gir én dag for mye
- Legg til rad-roller i kalenderen for gyldig ARIA-grid
- Lang-testen forventer nb, og skru av agentRules i next dev
- Flytt milepælknapper ut av slider-rollen i horisontlinjen
- Gi periodebjelkene nok linjehøyde så teksten ikke klippes
- Bøy uke og dag riktig i entall (1 uke, 1 dag)
- Ta med fars uker med aktivitetskrav i planleggeren
- Vis aktivitetskrav-uker med riktig tekst og farge i kalenderen
- Kun forelder med permisjon i planen kan ta gapet i anbefalingen
- Vis lavest dagsats i gap-anbefalingen bare når begge har permisjon
- La ruleren i permisjonslinjen følge samme tidsakse som linjen
- Avgrens fremhevingen av aktiv måned til ruler og linje, ikke milepælknappene
- Begrens høyden på datoceller så periodebjelkene ikke svever mellom ukene
- Skjul etikett på 1-dagers periodebjelker som ellers blir klippet
- La periodebjelker dekke hverandre uten at tekst skinner gjennom, og gi ferie og ulønnet full tekstkontrast
- La stolpene i månedlig inntekt starte likt uavhengig av ferie-ikon
- Hold aksetekst i diagrammet lesbar på mobil
- Toppjuster månedstitlene i årsoversikten
- Gjør årsoversikten ugjennomsiktig så kalenderen ikke skinner gjennom
- Beregn økonomi riktig for kun mor og kun far
- Vis riktig antall uker per rettighet i veiviser og økonomi
- Vis gap likt i oppsummering og kalender
- Bruk riktig permisjonsslutt for kun mor i horisontlinjen og barnehagesteget
- Riktig retning på anbefalingsteksten i økonomisammenligningen
- Vis hele permisjonen i kvoteoversikten for kun mor
- Vis riktig antall uker for kun far i fordeling og innstillinger
- Vis gap og siste permisjonsdag riktig i barnehagesteget
- Bruk rettighetene for økonomi-raden i oppsummeringen
- Gap-kostnaden teller ikke helligdager, som gapet i kalenderen
- Økonomien bruker fellesukene i valgt dekningsgrad, som kalenderen
- Økonomien tar med ekstra uker ved prematur fødsel
- Datovelgerne åpner på valgt måned og prematur fødsel kan velges neste år
- Ikke vis Velkommen tilbake midt i veiviseren
- Hopp over PostHog-init uten nøkkel så konsollen er stille lokalt
- Fyll kalenderperioder i layout-effekt i stedet for under render
- Valider lagret plan så ødelagt localStorage ikke gir feilside
- Norsk feilside som logger feilen og lar brukeren starte på nytt
- Termindato-velgeren viser lagret termindato fra tidligere år
- Norske månedsnavn og tilgjengelighetsetiketter i datovelgeren
- Kort, graf og anbefaling sammenligner 80% og 100% over samme tidsrom
- Fastlønn teller også helligdager i økonomisammenligningen
- Anbefalingen nevner bare de to viktigste årsakene

### Opprydding

- Samle 6G-tak og dekningsgrad i konstanter og monthlyNavPayout

## 2026-03-02

### Nytt

- Legg til milepæl-snarveier for rask navigasjon i tidslinjen

### Rettet

- Skjul post-sone når barnehage ikke er aktivert
- WCAG touch-target og korrekt permisjonssluttmåned i milepæl-snarveier

## 2026-03-01

### Nytt

- Legg til post-sone og barnehage-pinne i tidslinjen

## 2026-02-27

### Rettet

- Svar på Copilot-review i PR #5

## 2026-02-26

### Nytt

- Månedlig økonomi med vs-normal, fargeindikator og budsjettgrense
- Legg til SiteHeader-komponent for info-sider
- Legg til SiteHeader og fiks back-lenke på /om
- Legg til SiteHeader og fiks back-lenke på /personvern
- Legg til SiteHeader på landingssiden
- Oppdater footer-navn og CHANGELOG for navigasjon
- Slank WelcomeIntro - fjern feature-kort som dekkes av landingssiden
- Legg til clickRatioToMonth-hjelpefunksjon for tap-navigasjon
- Opprett LeaveHorizonLine med tap-navigasjon og månedsbadge
- Opprett PlanStatusBar med gap-status og sammendragsrad
- Integrer PlanStatusBar og LeaveHorizonLine i PlannerCalendar
- Legg til getTimelineGranularity for adaptiv ruler-granularitet
- Legg til buildTimelineSegments for ruler-segmentliste
- Redesign LeaveHorizonLine med ruler, månedsinndeling og aktiv-måneds-felt

### Rettet

- Erstatt tabell-elementer med divs for å fikse Safari kalender-overflow
- Øk maks feriedager per år fra 50 til 99 i wizard
- Tydeliggjør lønnsfelt med 'f.eks.' placeholder og auto-markering ved fokus
- Vis mor og far sine permisjoner i separate farger i horisontlinjen
- Gap teller kun hverdager, fokus-fangst i onboarding-modal
- Legg til ARIA-attributter på slider og refaktorer coveredDays til countWorkdaysInRange
- Korriger segmentbredde ved midt-måneds start og vis årstall på H1/H2
- Forsvars-klemming og aria-hidden på ruler-rad

## 2026-02-25

### Nytt

- Ny identitet og SEO-metadata - Permisjonsplanleggeren
- Legg til ekte landingsside på / for SEO og deling
- Oppdater wizard-intro til kabal-framing
- Legg til persistent permisjonshorisont-banner i kalender
- Legg til A/B-test for mini-måneder via PostHog feature flag calendar-mini-months

### Rettet

- Fjern h-full fra kalender-datoer for å fikse Safari-overflow

<!-- Håndskrevet historikk fra før verktøyet. Kilde: scripts/changelog-historikk.md -->

## [Upublisert]

### Forbedringer
- Barnehagerett rettet for barn født i september, oktober og november: disse barna kan starte barnehage i fødselsmåneden (ikke august), og kalkulatoren viser nå riktig gap.
- Støtte for prematur fødsel i wizard: legg inn faktisk fødselsdato og permisjonen forlenges automatisk i tråd med NAV-regelverket.
- Informasjon om aktivitetskravet vises nå i oppsummeringen når far planlegger å ta fellesperioden.

## 2026-02-24

### Fikset: Far-only permisjonsberegning

Rettet flere feil i beregningen for scenariet der kun far/medmor har rett til foreldrepenger:

- **Feil varighet:** Appen brukte 49/61 uker (fellesperiode inkludert). NAV-regelverket sier 40 uker (100%) eller 52 uker (80%).
- **Feil startdato:** Permisjonen startet 3 uker før termin. Skal starte på termindato.
- **Manglende aktivitetskrav-visning:** Appen viste én samlet periode. NAV deler dette i to: 10 uker uten aktivitetskrav + 30/42 uker med aktivitetskrav.

Endringer:
- Ny konfigurasjon `fatherOnly` i `LEAVE_CONFIG` med korrekte uker
- Ny segmenttype `activity-required` i kalenderen
- Kalendervisning splittet i to segmenter med riktig startdato
- Informasjonsboks i wizard og kalender forklarer aktivitetskravet
- Dokumentasjon i `docs/nav/foreldrepenger.md` oppdatert

### Fikset: Feriedager trekker nå fra norske helligdager

Når du velger en ferieperiode som inneholder helligdager (f.eks. påske, jul), vil kalkulatoren nå korrekt vise antall **feriedager** du faktisk bruker — ikke antall vanlige arbeidsdager.

Tidligere ble skjærtorsdag, langfredag og andre helligdager feilaktig talt med som feriedager. Nå trekkes de fra automatisk, tilpasset om du jobber kontortid eller skift.

I tillegg er det fikset en mangel i datovelgeren der skjermlesere ikke fikk oppgitt et navn på dialogboksen (UU-krav).
