// English for the fixed words of German listings (criteria, costs, building data). No model involved:
// the portals use a small set of labels and values. Anything unknown stays as it is.
const WORDS = {
  // card titles
  'Hauptkriterien': 'Main facts', 'Kosten': 'Costs', 'Bausubstanz & Energieausweis': 'Building and energy certificate',
  // labels, without the trailing colon
  'Wohnfläche': 'Living space', 'Wohnfläche ca.': 'Living space approx.', 'Nutzfläche ca.': 'Usable space approx.', 'Zimmer': 'Rooms', 'Warmmiete': 'Warm rent', 'Kaltmiete': 'Cold rent',
  'Kaltmiete (zzgl. Nebenkosten)': 'Cold rent (plus service charges)', 'Gesamtmiete': 'Total rent', 'Preis/m²': 'Price per m²', 'Preis pro Parkfläche': 'Price per parking space',
  'Nebenkosten': 'Service charges', 'Heizkosten': 'Heating costs', 'Heizkosten in Nebenkosten enthalten': 'Heating included in service charges',
  'Kaution oder Genossenschaftsanteile': 'Deposit or cooperative shares', 'Kaution': 'Deposit', 'SCHUFA-BonitätsCheck': 'SCHUFA credit check', 'Internet': 'Internet',
  'Objektzustand': 'Condition', 'Qualität der Ausstattung': 'Fittings', 'Wesentliche Energieträger': 'Main energy source', 'Etage': 'Floor', 'Baujahr': 'Year built',
  'Bezugsfrei ab': 'Available from', 'Wohnungstyp': 'Type of flat', 'Energieausweis': 'Energy certificate', 'Energieausweistyp': 'Certificate type', 'Baujahr laut Energieausweis': 'Year built (certificate)',
  'Energieeffizienzklasse': 'Energy efficiency class', 'Endenergiebedarf': 'Energy demand', 'Endenergieverbrauch': 'Energy consumption', 'Heizungsart': 'Heating', 'Personenaufzug': 'Lift',
  'Energieverbrauchskennwert': 'Energy consumption value', 'Energiebedarfskennwert': 'Energy demand value',
  'Balkon/Terrasse': 'Balcony or terrace', 'Einbauküche': 'Fitted kitchen', 'Badezimmer': 'Bathrooms', 'Schlafzimmer': 'Bedrooms', 'Haustiere': 'Pets', 'Keller': 'Cellar',
  'Stufenloser Zugang': 'Step-free access', 'Gäste-WC': 'Guest toilet', 'Anzahl Garage/Stellplatz': 'Parking spaces', 'Garage/Stellplatz': 'Parking', 'Garten/-mitbenutzung': 'Garden or shared garden',
  'Letzte Modernisierung/ Sanierung': 'Last modernised', 'Wohnberechtigungsschein erforderlich': 'Housing permit (WBS) required', 'WG-geeignet': 'Suitable for flat sharing',
  // values
  'Ja': 'Yes', 'Nein': 'No', 'Online anfordern': 'Request online', 'Tarife ansehen': 'See tariffs', 'Verfügbarkeit prüfen': 'Check availability', 'Neuwertig': 'As good as new',
  'liegt vor': 'Available', 'liegt zur Besichtigung vor': 'Shown at the viewing', 'laut Gesetz nicht erforderlich': 'Not required by law', 'Keine Angabe': 'Not stated', 'keine Angabe': 'Not stated', 'unbekannt': 'Unknown',
  'nach Vereinbarung': 'By arrangement', 'nach Absprache': 'By arrangement', 'sofort': 'Immediately', 'ab sofort': 'Immediately',
  'Etagenwohnung': 'Flat on an upper floor', 'Dachgeschoss': 'Top floor (attic)', 'Erdgeschosswohnung': 'Ground floor flat', 'Erdgeschoss': 'Ground floor', 'Maisonette': 'Maisonette', 'Penthouse': 'Penthouse', 'Souterrain': 'Basement flat', 'Hochparterre': 'Raised ground floor', 'Terrassenwohnung': 'Terrace flat', 'Loft': 'Loft',
  'Saniert': 'Refurbished', 'Gepflegt': 'Well kept', 'Modernisiert': 'Modernised', 'Erstbezug': 'First occupancy', 'Erstbezug nach Sanierung': 'First occupancy after refurbishment', 'Vollständig renoviert': 'Fully renovated', 'Renovierungsbedürftig': 'Needs renovation',
  'Normal': 'Standard', 'Gehoben': 'Upscale', 'Luxus': 'Luxury', 'Einfach': 'Basic',
  'Bedarfsausweis': 'Demand certificate', 'Verbrauchsausweis': 'Consumption certificate',
  'Fernwärme': 'District heating', 'Zentralheizung': 'Central heating', 'Fußbodenheizung': 'Underfloor heating', 'Gas-Heizung': 'Gas heating', 'Ölheizung': 'Oil heating', 'Etagenheizung': 'Flat-level heating', 'Wärmepumpe': 'Heat pump', 'Gas': 'Gas', 'Strom': 'Electricity', 'Öl': 'Oil', 'Erdgas leicht': 'Natural gas', 'Erdgas schwer': 'Natural gas', 'KWK fossil': 'Combined heat and power (fossil)', 'Sonstige': 'Other',
  'Tiefgarage': 'Underground car park', 'Garage': 'Garage', 'Außenstellplatz': 'Outdoor space', 'Stellplatz': 'Parking space', 'Duplex': 'Double parker', 'Carport': 'Carport',
}

const RULES = [
  [/^Kaltmiete (.+€\/m²)$/u, 'Cold rent $1'],
  [/^(-?\d+) von (\d+)$/, '$1 of $2'],
  [/^(\d+(?:[.,]\d+)?) Monatsmieten?$/, "$1 months' rent"],
  [/^(\d+(?:[.,]\d+)?) Nettokaltmieten?$/, "$1 months' cold rent"],
  [/^(.+) bzw\. (.+) oder (.+)$/, '$1, $2 or $3'],
]

export function toEnglish(text) {
  const value = String(text ?? '').trim()
  const colon = value.endsWith(':')
  // portals use non-breaking spaces and hyphenate long words inside labels
  const key = (colon ? value.slice(0, -1) : value).replace(/ /g, ' ').replace(/­|(?<=verbrauchs|bedarfs)-(?=kennwert)/g, '')
  if (Object.hasOwn(WORDS, key)) return WORDS[key] + (colon ? ':' : '')
  const rule = RULES.find(([pattern]) => pattern.test(key))
  return rule ? key.replace(rule[0], rule[1]) : text
}
