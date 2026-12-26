# Ghidul pompierului

Unelte pentru intervenție, ghiduri și simulatoare pentru pompieri, într-un site care merge pe telefon, tabletă și calculator, și fără internet.

Adresa după publicare: <https://veliceafabianpavel.github.io/pompieri-roman/>

## Publicare pe GitHub Pages

1. Pe GitHub, deschide **Settings → Pages**.
2. La **Source** alege **Deploy from a branch**.
3. Alege ramura pe care este codul și dosarul **/ (root)**, apoi **Save**.
4. După un minut sau două, site-ul apare la adresa de mai sus.

Site-ul este alcătuit doar din fișiere statice: HTML, CSS și JavaScript. Nu are server, bază de date sau pas de compilare.

## Când schimbi ceva

Rulează înainte de fiecare publicare, ca telefoanele care au deja site-ul să primească varianta nouă:

```
node unelte/versiune.mjs
```

Ca să îl vezi pe calculatorul tău, pornește orice server de fișiere în dosarul proiectului, de exemplu `npx serve`.
