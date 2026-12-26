# Ghidul pompierului

Unelte pentru intervenție, ghiduri și simulatoare pentru pompieri, într-un site care merge pe telefon, tabletă și calculator. După prima vizită merge și fără internet.

Adresa după publicare: <https://veliceafabianpavel.github.io/pompieri-roman/>

## Publicare pe GitHub Pages

1. Pe GitHub, deschide **Settings → Pages**.
2. La **Source** alege **Deploy from a branch**.
3. Alege ramura pe care este codul și dosarul **/ (root)**, apoi **Save**.
4. După un minut sau două, site-ul apare la adresa de mai sus.

Site-ul are doar fișiere statice: HTML, CSS și JavaScript. Nu are server, bază de date, conturi sau pas de compilare.

## Când schimbi ceva

Rulează înainte de fiecare publicare, ca telefoanele care au deja site-ul să primească varianta nouă:

```
node unelte/versiune.mjs
```

Ca să îl vezi pe calculatorul tău, pornește orice server de fișiere în dosarul proiectului, de exemplu `npx serve`.

## Unde găsești fiecare lucru

| Dosar | Ce conține |
| --- | --- |
| `js/pages.js` | lista paginilor și meniul |
| `js/content/` | textele: ghiduri, întrebări, noduri, materiale, autospeciale, misiuni |
| `js/views/` | câte un fișier pentru fiecare pagină |
| `js/lib/` | simulatoarele, modelele 3D, harta și uneltele comune |
| `data/` | pozițiile ADR, ghidurile ERG 2024 traduse, forma nodurilor |
| `vendor/` | MapLibre GL, three.js și generatorul de coduri QR |
| `unelte/` | scripturi Node, folosite doar când modifici site-ul |

Pentru majoritatea schimbărilor ajunge `js/content/`. Doar două situații cer și alt script:

- ai schimbat traseul unui nod: `node unelte/noduri.mjs`
- ai schimbat un model 3D și vrei poze noi: `node unelte/poze.mjs` (are nevoie de Playwright)

## Harta comună

„Lucrați împreună” trimite modificările prin servere MQTT publice și gratuite, criptate cu codul echipei. Serverele nu sunt ale noastre și pot lipsi. Dacă unitatea are un server propriu, adresa lui se scrie în fereastra „Lucrați împreună”, la „Cum funcționează”.

## Licențe

MapLibre GL JS (BSD), three.js, qrcode-generator și Tabler Icons (MIT), literele Sofia Sans (OFL). Harta: OpenFreeMap, OpenMapTiles, © contribuitorii OpenStreetMap. Sursele datelor sunt în pagina „Despre și surse”.
