# Sävy – mobiiliystävällinen värianalyysin palettisovellus

Avaa `index.html` selaimessa. Sovellus ei tarvitse asennusta, palvelinta, ulkoisia kirjastoja tai internetyhteyttä. Puhelinkäyttöä varten julkaise kolme tiedostoa HTTPS-palvelimella, esim. GitHub Pages / Netlify.

## Tiedostot
- `index.html` – sovelluksen näkymät ja saavutettava rakenne
- `styles.css` – ulkoasu ja mobiiliresponsiivisuus (teemamuuttujat tiedoston alussa)
- `app.js` – 12 vuodenaikatyypin mallit, palettigeneraattori, PNG-vienti, kamerakuvan näytteenotto ja vertailu

## Ominaisuudet
- Neljä päävuodenaikaa, 12 alatyyppiä
- 32 / 64 / 96 värin paletit ja HEX-koodit
- 9 värin täsmäpaletti valitusta väriperheestä
- PNG-lataus paleteista
- Valokuvan valinta tai kuvaaminen puhelimella, näytteenotto kosketuksella
- Vertailu OKLab-väriavaruudessa 96 esimerkkisävyyn
- Kuvat käsitellään vain omassa selaimessa: kuvia ei lähetetä palvelimelle

## Tärkeä rajaus
Paletit on muodostettu ohjelmallisesti värianalyysin tavallisten lämpötila-, vaaleus- ja kylläisyysominaisuuksien perusteella. Ne ovat käyttökelpoisia prototyypin esimerkkipaletteja, **eivät tarkkuuskalibroituja / sertifioituja 12-season värikarttoja**. Ennen ammattimaista käyttöä värikonsultin pitäisi hyväksyä jokaisen tyypin paletti ja laajennusalgoritmi. Värianalyysi ei ole yksiselitteinen luonnontieteellinen luokittelujärjestelmä.

Kuvan värin tulos on värimallin läheisyysmitta, ei luotettava sopivuustodennäköisyys. Kameran valkotasapaino, valaistus, tekstuuri ja laite vaikuttavat tulokseen. Ohjelma ei tunnista henkilön värityyppiä kuvasta eikä itsenäisesti segmentoi vaatetta.

## Jatkokehitysehdotukset
1. Asiantuntijan hyväksymät kiinteät HEX-/Lab-sävyt 12 tyypille, joissa 32/64/96 valinnat ovat täsmällisiä alijoukkoja.
2. Väriperheen tarkempi säätö: vaaleampi, tummempi, harmaampi, lämpimämpi; suosikit ja omat paletit.
3. Valko-/harmaakortin pohjalta tehtävä kamerakuvan värikalibrointi, valokuvausohje ja näytteen laatumittari.
4. Vertailu kahden värityypin välillä ja vaatteen väriero OKLCH/Delta E 2000 -mittareilla.
5. Asennettava PWA, offline-välimuisti, tallennetut henkilökohtaiset paletit.
6. Näytön ja PNG-tulostuksen värihallinnan sekä luettavuuden varmistus; PDF-tulostus myöhemmin.

## Versio 2
- Automaattinen enintään viiden päävärin poiminta OKLab-klusteroinnilla (lähellä toisiaan olevat värit voivat yhdistyä). Kuvan rajaus vetämällä tai liukusäätimillä, yksittäinen näyte napauttamalla.
- Osuvuusindeksi: 100 × exp(−(OKLab-etäisyys / 0.115)^1.35), pyöristettynä. Kokonaisindeksi painotetaan kuvapikselien osuuksilla. Vertailu käyttää kiinteää 108 sävyn referenssiä riippumatta näyttöpaletin koosta. Raja-arvoja ei ole validoitu ammattilaisilla.
- OKLab-väriympyrä, lähin palettisävy, vaaleus ja värikylläisyys sekä sävysuunnan kuvaus. Lämpötilalle ei anneta universaalia numeerista asteikkoa. Vertailu kaikkiin 12 tyyppiin.
- `analysis.js` sisältää uuden analyysin; `styles.css` sisältää ulkoasun. Kuvia ei lähetetä verkkoon. Kameran toiminta riippuu laitteesta ja selaimesta. Rajaus ei ole automaattinen taustanpoisto.
- Testattu laskennan viiden tasavärin poiminta ja identtisen referenssin 100 % osuma Node.js:llä. Selainympäristön navigointirajoitus esti käyttöliittymän automaattisen selaintestin.

## 3.0 – mobiili ja kalibrointi
Kamera on aloitusnäkymä. Avaa kamera tai galleria painikkeella. Julkaise HTTPS-sivustolla; paikallisen HTML-tiedoston esikatselu ei välttämättä suorita JavaScriptiä eikä avaa kameraa. Kalibrointiin käytetään samassa kuvassa ja valaistuksessa kuvattua neutraalia harmaakorttia, mattavalkoista pintaa tai tunnetun sRGB-vaaleuden #777777 referenssiä. Korjaus tehdään lineaarisessa sRGB:ssä kanavakohtaisilla kertoimilla, alkuperäinen kuva säilytetään. Rajaa referenssikortti pois analyysistä. Kyseessä ei ole kameran laitteistotason säätö eikä ICC-/monipistekalibrointi. Palettien neutraaleja, viileitä keltaisia ja ruskeita on tarkennettu, mutta ammattilaisvalidointia ei ole tehty.
