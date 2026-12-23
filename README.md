# Päivän kuvajärjestys – Picture Schedule for Special-Needs Classrooms

*A simple, offline picture schedule for the morning circle in special-education classes.*
*Yksinkertainen kuvallinen päiväjärjestys erityisluokkien aamupiiriin – toimii myös ilman verkkoyhteyttä.*

**Status / Tila:** Published portfolio prototype, in ongoing development (2026–2027)
**Author / Tekijä:** Yang Xu-Hakala · [LinkedIn](https://www.linkedin.com/in/yangyxu)

**Live bilingual demo / Kaksikielinen verkkodemo:** [Päivän kuvajärjestys (FI/EN)](https://xuyang61.github.io/paivan-kuvajarjestys/) · [Visual learning resources / Tukimateriaalit](https://xuyang61.github.io/paivan-kuvajarjestys/resources/)

---

## English

### The problem
In many special-needs classes, pupils go through the day's schedule in the morning circle using small paper pictures glued into a diary. The pictures are small and easy to lose, the teacher has to cut and paste them again every day, and pupils cannot easily see when the order changes.

I saw this during my school-assistant placement in special-support classes at a primary school in Helsinki, and this app is my answer to it.

### Bilingual design and multilingual teaching

The project grew out of my experience in a bilingual teaching environment. I selected publicly available Finnish-language visual teaching resources from [Papunet](https://papunet.net/kuvatyokalut/kuvapankki/), organised them around the pupils' classroom routines and added English labels to meet the needs of that learning environment. The educational contribution is the selection, English-language adaptation, organisation and use of the materials, not authorship of the original Papunet illustrations.

The public web prototype demonstrates this Finnish–English approach with built-in emoji cards and supports adding separately credited pictures. It does not redistribute the Papunet picture collection as its starter library.

My experience in multilingual and international education enables me to design original learning materials, adapt available resources and use AI and digital tools to prepare materials in different languages to suit each learner's language level, educational needs and classroom context. I organise learning around those needs rather than relying solely on a fixed textbook. The wider [resource portfolio](resources/) shows how classroom observations become visual, printable and multimedia learning supports. Positive feedback from school staff on the visual-menu materials and the learner-support card concept informed this work; these are practical examples, not evidence of a formally evaluated intervention.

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
- Large touch targets, high contrast and calm feedback, informed by accessibility guidelines; no formal WCAG conformance audit is claimed.
- Automated tests with Playwright, including touch drag on a tablet viewport.

### Privacy and images
- The app stores **no pupil names, photos or personal data**.
- Before classroom use, the school confirms that use fits its data-protection (GDPR) practice.
- Papunet source materials are subject to the [picture bank's terms](https://papunet.net/kuvatyokalut/kuvapankki/) (Creative Commons Attribution–NonCommercial–ShareAlike, with applicable original creator and source credit; adaptations must be identified). Check each image's specific licence before reuse. The demo's built-in cards use emoji; when adding Papunet or other pictures, retain their creator, source, applicable licence and adaptation notice. Teacher-added pictures stay on the device. Papunet images are not claimed as original work or offered under any different licence.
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

### Kaksikielinen suunnittelu ja monikielinen opetus

Projekti sai alkunsa kokemuksestani kaksikielisessä opetusympäristössä. Valitsin [Papunetin kuvapankista](https://papunet.net/kuvatyokalut/kuvapankki/) julkisesti saatavilla olevia suomenkielisiä kuvallisia opetusmateriaaleja, järjestin niitä oppilaiden arjen toimintojen mukaan ja lisäsin englanninkieliset tekstit opetusympäristön tarpeisiin. Oma pedagoginen panokseni on materiaalien valinta, englanninkielinen sovittaminen, järjestäminen ja hyödyntäminen; en ole Papunetin alkuperäisten kuvien tekijä.

Julkisessa verkkodemonstraatiossa käytetään valmiina suomen- ja englanninkielisiä emojikortteja. Sovellukseen voi lisätä erikseen lähdemerkinnöin varustettuja kuvia; Papunetin kuvakokoelmaa ei jaeta sovelluksen oletuskuvapankkina.

Kokemukseni monikielisestä ja kansainvälisestä opetuksesta auttaa minua tuottamaan omia oppimateriaaleja, sovittamaan olemassa olevia materiaaleja sekä hyödyntämään tekoälyä ja digitaalisia työkaluja erikielisten materiaalien valmistamisessa oppijoiden kielitason, tuen tarpeiden ja opetusympäristön mukaan. Jäsennän opetusta oppijoiden tarpeiden pohjalta enkä pelkästään valmiin oppikirjan mukaan. Laajempi [materiaalipankki](resources/) havainnollistaa, miten luokassa tehdyistä havainnoista syntyy kuvallisia, tulostettavia ja audiovisuaalisia tukimateriaaleja. Sain koulun henkilöstöltä myönteistä palautetta kuvallisista ruokalistoista ja oppilaan tukikortin ideasta. Kyseessä ovat käytännön esimerkit, eivät tutkimuksella validoidut menetelmät.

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
- Isot kosketusalueet, vahva kontrasti ja rauhallinen palaute saavutettavuusohjeita hyödyntäen; virallista WCAG-vaatimustenmukaisuuden arviointia ei ole tehty.
- Automaattiset testit Playwrightilla, myös vetäminen kosketusnäytöllä tabletin näkymässä.

### Tietosuoja ja kuvat
- Sovellus **ei tallenna oppilaiden nimiä, kuvia eikä muita henkilötietoja**.
- Ennen luokkakäyttöä koulu varmistaa, että käyttö sopii sen tietosuojakäytäntöihin (GDPR).
- Papunetin kuviin sovelletaan [kuvapankin käyttöehtoja](https://papunet.net/kuvatyokalut/kuvapankki/) (Creative Commons Nimeä–Epäkaupallinen–JaaSamoin; alkuperäinen tekijä, lähde ja mahdolliset muokkaukset on mainittava). Tarkista kunkin kuvan lisenssi ennen käyttöä. Demon oletuskortit käyttävät emojikuvia. Kun lisäät kuvia, säilytä tekijä-, lähde-, lisenssi- ja muokkaustiedot. Lisätyt kuvat pysyvät laitteella. Papunetin kuvia ei esitetä omana kuvituksena eikä jaeta toisella lisenssillä.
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
