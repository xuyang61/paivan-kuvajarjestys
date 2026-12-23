# Päivän kuvajärjestys – Picture Schedule for Special-Needs Classrooms

*A simple, offline picture schedule for the morning circle in special-education classes.*
*Yksinkertainen kuvallinen päiväjärjestys erityisluokkien aamupiiriin – toimii myös ilman verkkoyhteyttä.*

**Status / Tila:** Planning – first version in development (2026–2027)
**Author / Tekijä:** Yang Xu-Hakala · [LinkedIn](https://www.linkedin.com/in/yangyxu)

---

## English

### The problem
In many special-needs classes, pupils go through the day's schedule in the morning circle using small paper pictures glued into a diary. The pictures are small and easy to lose, the teacher has to cut and paste them again every day, and pupils cannot easily see when the order changes.

I saw this during my school-assistant placement in special-support classes at a primary school in Helsinki, and this app is my answer to it.

### Who it is for
- **Pupils** in special-needs classes – the main users, who arrange and follow the day's activities.
- **Teachers and school assistants** – who prepare the schedule.

### First version (MVP)
| Feature | Who | What it does |
| --- | --- | --- |
| Picture library | Teacher | 20–30 common activity cards with Finnish and English labels; teachers can add their own photos |
| Today's schedule | Teacher | Pick today's activities, reorder by drag and drop, save weekday templates |
| Morning-circle ordering | Pupil | Drag shuffled cards onto a timeline; gentle positive feedback, never the word "wrong" |
| Now / Next | Pupil, teacher | Two large cards show the current and next activity; tap Done to move on |
| Read aloud | Pupil | Tap a card to hear its Finnish word |

**Not in the first version:** user accounts, syncing between classes, storing pupil data, Wilma integration, points or leaderboards.

### How it is built
- Offline-first web app (HTML, CSS, JavaScript) that runs in a tablet browser and can be added to the home screen (PWA).
- Data is stored only on the device (browser storage). No server, no accounts.
- Built with AI-assisted development (Claude Code); I design, test and decide what goes in.
- Large touch targets, high contrast and calm feedback, following accessibility guidelines (WCAG AA).
- Automated tests with Playwright, including touch drag on a tablet viewport.

### Privacy and images
- The app stores **no pupil names, photos or personal data**.
- Before classroom use, the school confirms that use fits its data-protection (GDPR) practice.
- Pictures: initially from the Papunet picture bank (papunet.net). Each set's licence terms (attribution, non-commercial use) are checked and credited in the app. Photos taken by teachers stay on the device.
- For teaching use only, non-commercial.

### Roadmap
1. Project skeleton: one page, Teacher and Student modes
2. Picture library with Finnish and English labels
3. Teacher: prepare today's schedule and weekday templates
4. Student: morning-circle ordering with gentle feedback
5. Now / Next view and Finnish read-aloud
6. Offline support (PWA) and publishing on GitHub Pages
7. Classroom pilot and feedback, then version 2

---

## Suomeksi

### Ongelma
Monissa erityisluokissa päivän ohjelma käydään aamupiirissä läpi pienillä paperikuvilla, jotka liimataan reissuvihkoon. Kuvat ovat pieniä ja katoavat helposti, opettaja joutuu leikkaamaan ja liimaamaan ne joka päivä uudelleen, eivätkä oppilaat näe helposti, kun järjestys muuttuu.

Huomasin tämän koulunkäynninohjaajan työssäoppimisjaksollani helsinkiläisen alakoulun erityisen tuen luokissa. Tämä sovellus on vastaukseni siihen.

### Kenelle
- **Erityisluokkien oppilaille** – pääkäyttäjät, jotka järjestävät ja seuraavat päivän toimintoja.
- **Opettajille ja koulunkäynninohjaajille** – jotka valmistelevat päiväjärjestyksen.

### Ensimmäinen versio
| Toiminto | Kuka | Mitä se tekee |
| --- | --- | --- |
| Kuvapankki | Opettaja | 20–30 yleistä toimintakorttia suomeksi ja englanniksi; opettaja voi lisätä omia kuvia |
| Päivän ohjelma | Opettaja | Valitse päivän toiminnot, järjestä vetämällä, tallenna viikonpäivän pohjaksi |
| Aamupiirin järjestäminen | Oppilas | Vedä sekoitetut kortit aikajanalle; lempeä myönteinen palaute, ei koskaan sanaa "väärin" |
| Nyt / Seuraavaksi | Oppilas, opettaja | Kaksi isoa korttia näyttää nykyisen ja seuraavan toiminnon; Valmis siirtää eteenpäin |
| Ääneen lukeminen | Oppilas | Napauta korttia, niin sovellus lukee sanan suomeksi |

**Ei ensimmäisessä versiossa:** käyttäjätilit, luokkien välinen synkronointi, oppilastietojen tallentaminen, Wilma-integraatio, pisteet tai tulostaulut.

### Toteutus
- Ilman verkkoyhteyttä toimiva verkkosovellus (HTML, CSS, JavaScript), joka toimii tabletin selaimessa ja voidaan lisätä kotinäytölle (PWA).
- Tiedot tallennetaan vain laitteelle (selaimen tallennustila). Ei palvelinta, ei käyttäjätilejä.
- Toteutettu tekoälyavusteisesti (Claude Code); minä suunnittelen, testaan ja päätän sisällöstä.
- Isot kosketusalueet, vahva kontrasti ja rauhallinen palaute saavutettavuusohjeiden (WCAG AA) mukaan.
- Automaattiset testit Playwrightilla, myös vetäminen kosketusnäytöllä tabletin näkymässä.

### Tietosuoja ja kuvat
- Sovellus **ei tallenna oppilaiden nimiä, kuvia eikä muita henkilötietoja**.
- Ennen luokkakäyttöä koulu varmistaa, että käyttö sopii sen tietosuojakäytäntöihin (GDPR).
- Kuvat: aluksi Papunetin kuvapankista (papunet.net). Jokaisen kuvasarjan lisenssiehdot (nimeäminen, ei-kaupallinen käyttö) tarkistetaan ja mainitaan sovelluksessa. Opettajan ottamat kuvat pysyvät laitteella.
- Vain opetuskäyttöön, ei kaupallinen.

### Tiekartta
1. Projektin runko: yksi sivu, opettaja- ja oppilastila
2. Kuvapankki suomeksi ja englanniksi
3. Opettaja: päivän ohjelma ja viikonpäiväpohjat
4. Oppilas: aamupiirin järjestäminen lempeällä palautteella
5. Nyt / Seuraavaksi -näkymä ja suomenkielinen ääneen lukeminen
6. Toimii ilman verkkoa (PWA) ja julkaisu GitHub Pagesissa
7. Kokeilu luokassa, palaute ja versio 2

---

*Contributions and feedback from teachers are very welcome. / Opettajien palaute ja ideat ovat erittäin tervetulleita.*

---

## Run the tests / Testien ajaminen

```bash
npm install
npx playwright install chromium
npm test
```


## Visual learning resources / Kuvalliset tukimateriaalit

[Open the resource library / Avaa materiaalipankki](resources/). A collection of AI-assisted visual routines designed during a school-assistant placement: two social-story topics (school lunch and winter clothing), Finnish audio and videos, and printable historical sample lunch menus. The materials are portfolio prototypes, not validated interventions or an official school product. Use only after the teacher's review; no actual pupil names, photos or records are included in this resource collection. The historical menu examples are not current menus or allergy guidance. Published as portfolio samples with the creator’s permission. No additional redistribution license is granted.


### Näin tuet minua / How to support me

[Printable one-page learner support card — demonstration](resources/support-card.html). This concept arose from the author's vocational practicum reflections: a concise, strengths-based handover aid for assistants and substitutes, so that supportive approaches remain consistent when staff change. The author reports positive teacher feedback on the original concept.

**Privacy disclaimer:** The public version is a newly reconstructed, fictional demonstration. Details are deliberately modified or invented and do not describe an actual pupil or reproduce the original classroom card. It is not a verified individual support plan, diagnosis, or assessment. Actual pupil-specific cards should be co-created with the pupil and appropriate staff in the school's approved confidential environment.
