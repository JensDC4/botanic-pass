# Botanic Pass

Persoonlijke QR-ledenpas voor Botanic.

- Test: https://pass.dc-coaching.be (deze repo)
- Live: https://pass.botanicantwerp.com (repo in de Botanic-organisatie op GitHub; zelfde bestanden, enkel CNAME verschilt)
- Publiceren naar beide: `deploy/publish.sh`

- Link per lid: `https://pass.dc-coaching.be/#CODE~Voornaam~bhc` (of `~spa`)
- Testmodus: open de pagina zonder code, of met `?test`
- Er staan geen ledengegevens op de server: alles zit in de persoonlijke link.

## Check-in prototype

- Kiosk met camera: `/kiosk/`
- Receptiescherm: `/kiosk/receptie.html`
- Demokaarten met QR-codes: `/kiosk/kaarten.html`

Alle leden in het prototype zijn verzonnen. De gegevens blijven in de browser (localStorage).
