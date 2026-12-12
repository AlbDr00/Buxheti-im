# Kodi i veçantë për klientë të caktuar

Skedari `custom/<çelësi>.js` ngarkohet **vetëm** për klientin që e ka `js:true` te `CUSTOM` në `index.html`
(çelësi = NUI-ja e licencës ose emri me shkronja të vogla). Brenda skedarit përdoret `window.BX`
(`BX.S`, `BX.persist()`, `BX.toast()`, `BX.feat()`, `BX.render()`).
