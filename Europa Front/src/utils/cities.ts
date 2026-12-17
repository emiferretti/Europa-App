// ciudades para armar el viaje, con pais y coordenadas (para el mapa).
// los nombres estan en español. se pueden agregar mas al final de cada pais.

export interface City {
  name: string
  country: string
  lat: number
  lng: number
}

export interface Country {
  name: string
  // donde se escribe el nombre del pais en el mapa
  lat: number
  lng: number
}

type Row = [name: string, lat: number, lng: number]

const BY_COUNTRY: Record<string, Row[]> = {
  España: [
    ['Madrid', 40.42, -3.7], ['Barcelona', 41.39, 2.17], ['Valencia', 39.47, -0.38], ['Sevilla', 37.39, -5.98],
    ['Málaga', 36.72, -4.42], ['Granada', 37.18, -3.6], ['Córdoba', 37.88, -4.78], ['Bilbao', 43.26, -2.93],
    ['San Sebastián', 43.32, -1.98], ['Toledo', 39.86, -4.02], ['Salamanca', 40.97, -5.66], ['Segovia', 40.95, -4.12],
    ['Ávila', 40.66, -4.7], ['Zaragoza', 41.65, -0.89], ['Palma de Mallorca', 39.57, 2.65], ['Ibiza', 38.91, 1.43],
    ['Menorca', 39.89, 4.27], ['Alicante', 38.35, -0.48], ['Benidorm', 38.54, -0.13], ['Cádiz', 36.53, -6.29],
    ['Jerez de la Frontera', 36.69, -6.14], ['Ronda', 36.74, -5.17], ['Marbella', 36.51, -4.88], ['Almería', 36.84, -2.46],
    ['Murcia', 37.99, -1.13], ['Santiago de Compostela', 42.88, -8.54], ['A Coruña', 43.36, -8.41], ['Vigo', 42.24, -8.72],
    ['Oviedo', 43.36, -5.85], ['Gijón', 43.54, -5.66], ['Santander', 43.46, -3.81], ['León', 42.6, -5.57],
    ['Burgos', 42.34, -3.7], ['Valladolid', 41.65, -4.72], ['Logroño', 42.47, -2.45], ['Pamplona', 42.81, -1.64],
    ['Cuenca', 40.07, -2.13], ['Tarragona', 41.12, 1.25], ['Girona', 41.98, 2.82], ['Sitges', 41.24, 1.81],
    ['Mérida', 38.92, -6.34], ['Cáceres', 39.47, -6.37], ['Las Palmas de Gran Canaria', 28.12, -15.43],
    ['Santa Cruz de Tenerife', 28.46, -16.25],
  ],
  Portugal: [
    ['Lisboa', 38.72, -9.14], ['Oporto', 41.15, -8.61], ['Sintra', 38.8, -9.38], ['Cascais', 38.7, -9.42],
    ['Faro', 37.02, -7.93], ['Lagos', 37.1, -8.67], ['Albufeira', 37.09, -8.25], ['Coímbra', 40.21, -8.43],
    ['Évora', 38.57, -7.91], ['Braga', 41.55, -8.42], ['Guimarães', 41.44, -8.29], ['Aveiro', 40.64, -8.65],
    ['Óbidos', 39.36, -9.16], ['Nazaré', 39.6, -9.07], ['Funchal', 32.65, -16.91], ['Ponta Delgada', 37.74, -25.67],
  ],
  Francia: [
    ['París', 48.86, 2.35], ['Versalles', 48.8, 2.13], ['Niza', 43.7, 7.27], ['Cannes', 43.55, 7.02],
    ['Antibes', 43.58, 7.12], ['Saint-Tropez', 43.27, 6.64], ['Marsella', 43.3, 5.37], ['Aix-en-Provence', 43.53, 5.45],
    ['Aviñón', 43.95, 4.81], ['Arlés', 43.68, 4.63], ['Lyon', 45.76, 4.84], ['Annecy', 45.9, 6.13],
    ['Chamonix', 45.92, 6.87], ['Grenoble', 45.19, 5.72], ['Burdeos', 44.84, -0.58], ['Biarritz', 43.48, -1.56],
    ['Lourdes', 43.09, -0.05], ['Toulouse', 43.6, 1.44], ['Carcasona', 43.21, 2.35], ['Montpellier', 43.61, 3.88],
    ['Estrasburgo', 48.57, 7.75], ['Colmar', 48.08, 7.36], ['Reims', 49.26, 4.03], ['Lille', 50.63, 3.06],
    ['Ruan', 49.44, 1.1], ['Mont Saint-Michel', 48.64, -1.51], ['Saint-Malo', 48.65, -2.03], ['Rennes', 48.11, -1.68],
    ['Nantes', 47.22, -1.55], ['Tours', 47.39, 0.69], ['Dijon', 47.32, 5.04], ['Ajaccio', 41.93, 8.74],
  ],
  Mónaco: [['Mónaco', 43.74, 7.42]],
  Andorra: [['Andorra la Vieja', 42.51, 1.52]],
  Italia: [
    ['Roma', 41.9, 12.5], ['Milán', 45.46, 9.19], ['Venecia', 45.44, 12.32], ['Florencia', 43.77, 11.26],
    ['Nápoles', 40.85, 14.27], ['Pompeya', 40.75, 14.49], ['Sorrento', 40.63, 14.38], ['Positano', 40.63, 14.48],
    ['Amalfi', 40.63, 14.6], ['Capri', 40.55, 14.24], ['Turín', 45.07, 7.69], ['Bolonia', 44.49, 11.34],
    ['Pisa', 43.72, 10.4], ['Lucca', 43.84, 10.5], ['Siena', 43.32, 11.33], ['San Gimignano', 43.47, 11.04],
    ['Verona', 45.44, 10.99], ['Sirmione', 45.49, 10.61], ['Como', 45.81, 9.09], ['Bérgamo', 45.7, 9.67],
    ['Padua', 45.41, 11.88], ['Trieste', 45.65, 13.78], ['Bolzano', 46.5, 11.35], ['Trento', 46.07, 11.12],
    ['Génova', 44.41, 8.93], ['Portofino', 44.3, 9.21], ['Cinque Terre', 44.13, 9.7], ['Parma', 44.8, 10.33],
    ['Módena', 44.65, 10.93], ['Rávena', 44.42, 12.2], ['Rímini', 44.06, 12.57], ['Perugia', 43.11, 12.39],
    ['Asís', 43.07, 12.62], ['Orvieto', 42.72, 12.11], ['Bari', 41.12, 16.87], ['Alberobello', 40.78, 17.24],
    ['Lecce', 40.35, 18.17], ['Matera', 40.67, 16.6], ['Palermo', 38.12, 13.36], ['Catania', 37.5, 15.09],
    ['Taormina', 37.85, 15.29], ['Siracusa', 37.08, 15.29], ['Cagliari', 39.22, 9.12], ['Olbia', 40.92, 9.5],
  ],
  'San Marino': [['San Marino', 43.94, 12.45]],
  Vaticano: [['Ciudad del Vaticano', 41.9, 12.45]],
  Malta: [['La Valeta', 35.9, 14.51], ['Mdina', 35.89, 14.4], ['Gozo', 36.04, 14.24]],
  Suiza: [
    ['Zúrich', 47.38, 8.54], ['Ginebra', 46.2, 6.14], ['Berna', 46.95, 7.45], ['Lucerna', 47.05, 8.31],
    ['Basilea', 47.56, 7.59], ['Lausana', 46.52, 6.63], ['Montreux', 46.43, 6.91], ['Interlaken', 46.69, 7.86],
    ['Grindelwald', 46.62, 8.04], ['Zermatt', 46.02, 7.75], ['Lugano', 46.0, 8.95], ['St. Moritz', 46.5, 9.84],
  ],
  Liechtenstein: [['Vaduz', 47.14, 9.52]],
  Alemania: [
    ['Berlín', 52.52, 13.4], ['Potsdam', 52.39, 13.06], ['Múnich', 48.14, 11.58], ['Hamburgo', 53.55, 9.99],
    ['Fráncfort', 50.11, 8.68], ['Colonia', 50.94, 6.96], ['Bonn', 50.74, 7.1], ['Düsseldorf', 51.23, 6.77],
    ['Aquisgrán', 50.78, 6.08], ['Stuttgart', 48.78, 9.18], ['Heidelberg', 49.4, 8.67], ['Baden-Baden', 48.76, 8.24],
    ['Friburgo', 47.99, 7.85], ['Dresde', 51.05, 13.74], ['Leipzig', 51.34, 12.37], ['Weimar', 50.98, 11.33],
    ['Núremberg', 49.45, 11.08], ['Bamberg', 49.89, 10.89], ['Wurzburgo', 49.79, 9.95], ['Rothenburg ob der Tauber', 49.38, 10.18],
    ['Ratisbona', 49.01, 12.1], ['Augsburgo', 48.37, 10.9], ['Füssen', 47.57, 10.7], ['Garmisch-Partenkirchen', 47.49, 11.1],
    ['Berchtesgaden', 47.63, 13.0], ['Maguncia', 50.0, 8.27], ['Tréveris', 49.75, 6.64], ['Bremen', 53.08, 8.8],
    ['Hannover', 52.37, 9.73], ['Lübeck', 53.87, 10.69], ['Kiel', 54.32, 10.14], ['Rostock', 54.09, 12.14],
  ],
  Austria: [
    ['Viena', 48.21, 16.37], ['Salzburgo', 47.81, 13.04], ['Hallstatt', 47.56, 13.65], ['Innsbruck', 47.27, 11.39],
    ['Kitzbühel', 47.45, 12.39], ['Graz', 47.07, 15.44], ['Linz', 48.31, 14.29], ['Klagenfurt', 46.62, 14.31],
  ],
  'Países Bajos': [
    ['Ámsterdam', 52.37, 4.9], ['Haarlem', 52.38, 4.64], ['Leiden', 52.16, 4.49], ['La Haya', 52.08, 4.3],
    ['Delft', 52.01, 4.36], ['Róterdam', 51.92, 4.48], ['Utrecht', 52.09, 5.12], ['Eindhoven', 51.44, 5.47],
    ['Maastricht', 50.85, 5.69], ['Groninga', 53.22, 6.57], ['Giethoorn', 52.74, 6.08],
  ],
  Bélgica: [
    ['Bruselas', 50.85, 4.35], ['Brujas', 51.21, 3.22], ['Gante', 51.05, 3.72], ['Amberes', 51.22, 4.4],
    ['Lovaina', 50.88, 4.7], ['Lieja', 50.63, 5.57], ['Namur', 50.47, 4.87], ['Dinant', 50.26, 4.91],
  ],
  Luxemburgo: [['Luxemburgo', 49.61, 6.13]],
  'Reino Unido': [
    ['Londres', 51.51, -0.13], ['Windsor', 51.48, -0.61], ['Oxford', 51.75, -1.26], ['Cambridge', 52.21, 0.12],
    ['Canterbury', 51.28, 1.08], ['Brighton', 50.82, -0.14], ['Bath', 51.38, -2.36], ['Bristol', 51.45, -2.59],
    ['Stratford-upon-Avon', 52.19, -1.71], ['Birmingham', 52.49, -1.89], ['Mánchester', 53.48, -2.24], ['Liverpool', 53.41, -2.99],
    ['Leeds', 53.8, -1.55], ['York', 53.96, -1.08], ['Newcastle', 54.98, -1.62], ['Cardiff', 51.48, -3.18],
    ['Edimburgo', 55.95, -3.19], ['Glasgow', 55.86, -4.25], ['Inverness', 57.48, -4.22], ['Aberdeen', 57.15, -2.09],
    ['Isla de Skye', 57.41, -6.19], ['Belfast', 54.6, -5.93],
  ],
  Irlanda: [
    ['Dublín', 53.35, -6.26], ['Kilkenny', 52.65, -7.25], ['Cork', 51.9, -8.47], ['Killarney', 52.06, -9.51],
    ['Dingle', 52.14, -10.27], ['Limerick', 52.66, -8.63], ['Galway', 53.27, -9.05],
  ],
  Islandia: [['Reikiavik', 64.15, -21.94], ['Vík', 63.42, -19.01], ['Akureyri', 65.68, -18.09], ['Húsavík', 66.04, -17.34]],
  Dinamarca: [['Copenhague', 55.68, 12.57], ['Odense', 55.4, 10.39], ['Aarhus', 56.16, 10.2], ['Aalborg', 57.05, 9.92], ['Billund', 55.73, 9.11]],
  Suecia: [
    ['Estocolmo', 59.33, 18.07], ['Upsala', 59.86, 17.64], ['Gotemburgo', 57.71, 11.97], ['Malmö', 55.6, 13.0],
    ['Visby', 57.64, 18.3], ['Kiruna', 67.86, 20.23],
  ],
  Noruega: [
    ['Oslo', 59.91, 10.75], ['Bergen', 60.39, 5.32], ['Flåm', 60.86, 7.11], ['Stavanger', 58.97, 5.73],
    ['Ålesund', 62.47, 6.15], ['Trondheim', 63.43, 10.4], ['Islas Lofoten', 68.23, 14.57], ['Tromsø', 69.65, 18.96],
  ],
  Finlandia: [['Helsinki', 60.17, 24.94], ['Turku', 60.45, 22.27], ['Tampere', 61.5, 23.76], ['Rovaniemi', 66.5, 25.73]],
  Estonia: [['Tallin', 59.44, 24.75], ['Tartu', 58.38, 26.72]],
  Letonia: [['Riga', 56.95, 24.11], ['Jūrmala', 56.97, 23.77]],
  Lituania: [['Vilna', 54.69, 25.28], ['Trakai', 54.64, 24.93], ['Kaunas', 54.9, 23.9]],
  Polonia: [
    ['Varsovia', 52.23, 21.01], ['Cracovia', 50.06, 19.94], ['Oświęcim (Auschwitz)', 50.03, 19.21], ['Zakopane', 49.3, 19.95],
    ['Breslavia', 51.11, 17.04], ['Poznan', 52.41, 16.93], ['Gdansk', 54.35, 18.65], ['Torun', 53.01, 18.6],
    ['Lodz', 51.76, 19.46], ['Lublin', 51.25, 22.57],
  ],
  Chequia: [
    ['Praga', 50.08, 14.44], ['Kutná Hora', 49.95, 15.27], ['Český Krumlov', 48.81, 14.32], ['Karlovy Vary', 50.23, 12.87],
    ['Pilsen', 49.74, 13.38], ['Brno', 49.2, 16.61], ['Olomouc', 49.59, 17.25],
  ],
  Eslovaquia: [['Bratislava', 48.15, 17.11], ['Košice', 48.72, 21.26]],
  Hungría: [
    ['Budapest', 47.5, 19.04], ['Szentendre', 47.67, 19.08], ['Eger', 47.9, 20.38], ['Debrecen', 47.53, 21.63],
    ['Pécs', 46.07, 18.23], ['Hévíz', 46.79, 17.19],
  ],
  Eslovenia: [['Liubliana', 46.06, 14.51], ['Bled', 46.37, 14.11], ['Piran', 45.53, 13.57], ['Maribor', 46.55, 15.65]],
  Croacia: [
    ['Zagreb', 45.81, 15.98], ['Lagos de Plitvice', 44.88, 15.62], ['Pula', 44.87, 13.85], ['Rovinj', 45.08, 13.64],
    ['Zadar', 44.12, 15.23], ['Šibenik', 43.73, 15.89], ['Trogir', 43.52, 16.25], ['Split', 43.51, 16.44],
    ['Hvar', 43.17, 16.44], ['Makarska', 43.3, 17.02], ['Korčula', 42.96, 17.14], ['Dubrovnik', 42.65, 18.09],
  ],
  'Bosnia y Herzegovina': [['Sarajevo', 43.86, 18.41], ['Mostar', 43.34, 17.81]],
  Montenegro: [['Kotor', 42.42, 18.77], ['Budva', 42.29, 18.84], ['Podgorica', 42.44, 19.26]],
  Serbia: [['Belgrado', 44.79, 20.45], ['Novi Sad', 45.27, 19.83], ['Niš', 43.32, 21.9]],
  Kosovo: [['Pristina', 42.66, 21.17], ['Prizren', 42.21, 20.74]],
  Albania: [['Tirana', 41.33, 19.82], ['Berat', 40.71, 19.94], ['Sarandë', 39.88, 20.0]],
  'Macedonia del Norte': [['Skopie', 42.0, 21.43], ['Ohrid', 41.12, 20.8]],
  Bulgaria: [
    ['Sofía', 42.7, 23.32], ['Plovdiv', 42.14, 24.75], ['Veliko Tarnovo', 43.08, 25.63], ['Varna', 43.21, 27.91],
    ['Burgas', 42.5, 27.47],
  ],
  Rumania: [
    ['Bucarest', 44.43, 26.1], ['Brașov', 45.66, 25.61], ['Sibiu', 45.79, 24.15], ['Sighișoara', 46.22, 24.79],
    ['Cluj-Napoca', 46.77, 23.59], ['Timișoara', 45.75, 21.23], ['Iași', 47.16, 27.59], ['Constanza', 44.17, 28.63],
  ],
  Moldavia: [['Chisináu', 47.01, 28.86]],
  Ucrania: [['Kiev', 50.45, 30.52], ['Leópolis', 49.84, 24.03], ['Odesa', 46.48, 30.72]],
  Bielorrusia: [['Minsk', 53.9, 27.56]],
  Grecia: [
    ['Atenas', 37.98, 23.73], ['Hidra', 37.35, 23.47], ['Nauplia', 37.57, 22.8], ['Olimpia', 37.64, 21.63],
    ['Delfos', 38.48, 22.5], ['Meteora', 39.71, 21.63], ['Tesalónica', 40.64, 22.94], ['Corfú', 39.62, 19.92],
    ['Cefalonia', 38.18, 20.49], ['Zante', 37.79, 20.9], ['Santorini', 36.39, 25.46], ['Mykonos', 37.45, 25.33],
    ['Naxos', 37.1, 25.38], ['Paros', 37.08, 25.15], ['Milos', 36.73, 24.43], ['Heraclión (Creta)', 35.34, 25.13],
    ['Chania', 35.51, 24.02], ['Rodas', 36.43, 28.22], ['Kos', 36.89, 27.29],
  ],
  Chipre: [['Nicosia', 35.17, 33.36], ['Larnaca', 34.92, 33.63], ['Limasol', 34.68, 33.04], ['Pafos', 34.77, 32.42]],
  Turquía: [
    ['Estambul', 41.01, 28.98], ['Ankara', 39.93, 32.86], ['Capadocia', 38.64, 34.83], ['Esmirna', 38.42, 27.14],
    ['Éfeso', 37.94, 27.37], ['Pamukkale', 37.92, 29.12], ['Bodrum', 37.03, 27.43], ['Fethiye', 36.62, 29.12],
    ['Antalya', 36.9, 30.7],
  ],
}

// posicion del nombre de cada pais en el mapa (aprox. el centro)
const COUNTRY_LABELS: Record<string, [number, number]> = {
  España: [38.7, -4.6], Portugal: [39.6, -8.0], Francia: [46.6, 2.4], Mónaco: [43.74, 7.42], Andorra: [42.55, 1.6],
  Italia: [42.8, 12.6], 'San Marino': [43.94, 12.45], Vaticano: [41.9, 12.45], Malta: [35.9, 14.4], Suiza: [46.8, 8.2],
  Liechtenstein: [47.15, 9.55], Alemania: [51.1, 10.4], Austria: [47.6, 14.1], 'Países Bajos': [52.75, 6.0],
  Bélgica: [50.6, 4.6], Luxemburgo: [49.8, 6.1], 'Reino Unido': [53.0, -1.8], Irlanda: [53.2, -8.1],
  Islandia: [64.9, -18.6], Dinamarca: [56.0, 9.3], Suecia: [61.0, 15.0], Noruega: [61.5, 9.0], Finlandia: [62.5, 26.5],
  Estonia: [58.7, 25.5], Letonia: [56.9, 24.9], Lituania: [55.3, 23.9], Polonia: [52.1, 19.4], Chequia: [49.45, 15.7],
  Eslovaquia: [48.7, 19.5], Hungría: [47.1, 19.4], Eslovenia: [46.1, 14.8], Croacia: [45.4, 16.2],
  'Bosnia y Herzegovina': [44.2, 17.8], Montenegro: [42.75, 19.25], Serbia: [44.0, 20.9], Kosovo: [42.6, 20.9],
  Albania: [41.15, 20.17], 'Macedonia del Norte': [41.6, 21.7], Bulgaria: [42.7, 25.3], Rumania: [45.9, 25.0],
  Moldavia: [47.2, 28.5], Ucrania: [49.0, 31.5], Bielorrusia: [53.7, 28.0], Grecia: [39.3, 22.0], Chipre: [35.0, 33.2],
  Turquía: [39.0, 35.0],
}

// paises muy chicos: no escribo el nombre en el mapa general (se superpone con los vecinos)
const MICRO_STATES = new Set(['Mónaco', 'Andorra', 'San Marino', 'Vaticano', 'Liechtenstein', 'Luxemburgo', 'Malta', 'Kosovo'])

const collator = new Intl.Collator('es')

export const CITIES: City[] = Object.entries(BY_COUNTRY)
  .flatMap(([country, rows]) => rows.map(([name, lat, lng]) => ({ name, country, lat, lng })))
  .sort((a, b) => collator.compare(a.name, b.name))

export const COUNTRIES: Country[] = Object.keys(BY_COUNTRY)
  .map((name) => ({ name, lat: COUNTRY_LABELS[name][0], lng: COUNTRY_LABELS[name][1] }))
  .sort((a, b) => collator.compare(a.name, b.name))

export const MAP_COUNTRY_LABELS: Country[] = COUNTRIES.filter((c) => !MICRO_STATES.has(c.name))

// compatibilidad con el codigo viejo que usaba solo los nombres
export const EUROPEAN_CITIES: string[] = CITIES.map((c) => c.name)

const byName = new Map(CITIES.map((c) => [c.name, c]))

export function findCity(name: string): City | undefined {
  return byName.get(name)
}

// para buscar sin importar tildes ni mayusculas: "zurich" encuentra "Zúrich"
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}
