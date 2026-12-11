# Hands Up, Make-a-copy template

The files inside the "Hands Up (blank)" Google Sheet's script (Extensions > Apps Script):

| File here | Apps Script file | What it is |
| --- | --- | --- |
| Code.gs | Code.gs | The web app, the class saving and the check-in relay, all in one |
| app.html | app (HTML) | The saved copy of Hands Up, fonts built in |
| Setup.html | Setup (HTML) | The sidebar that Hands Up > Set up opens |

No class data and no email addresses live here.

To refresh the saved copy after `../app.html` changes:

    npm i --no-save @fontsource/atkinson-hyperlegible @fontsource/orbitron @fontsource/righteous
    node build.js

The fonts are under the SIL Open Font License 1.1.
