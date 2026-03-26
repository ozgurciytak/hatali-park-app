export interface Neighborhood {
  id: string;
  name: string;
}

export interface District {
  id: string;
  name: string;
  neighborhoods: Neighborhood[];
}

export interface Province {
  id: string;
  name: string;
  districts: District[];
}

export const TURKISH_LOCATIONS: Province[] = [
  {
    id: '34',
    name: 'İstanbul',
    districts: [
      {
        id: '34-31',
        name: 'Ümraniye',
        neighborhoods: [
          { id: '34-31-1', name: 'Atatürk' },
          { id: '34-31-2', name: 'Çakmak' },
          { id: '34-31-3', name: 'Ihlamurkuyu' },
          { id: '34-31-4', name: 'Namık Kemal' },
          { id: '34-31-5', name: 'Tantavi' },
          { id: '34-31-6', name: 'Yamanevler' },
          { id: '34-31-7', name: 'Armağanevler' },
          { id: '34-31-8', name: 'Site' },
          { id: '34-31-9', name: 'Altınşehir' },
          { id: '34-31-10', name: 'Şerifali' },
        ],
      },
      {
        id: '34-32',
        name: 'Üsküdar',
        neighborhoods: [
          { id: '34-32-1', name: 'Acıbadem' },
          { id: '34-32-2', name: 'Altunizade' },
          { id: '34-32-3', name: 'Kuzguncuk' },
        ],
      },
      {
        id: '34-33',
        name: 'Ataşehir',
        neighborhoods: [
          { id: '34-33-1', name: 'Barbaros' },
          { id: '34-33-2', name: 'Batı Ataşehir' },
        ],
      },
    ],
  },
  {
    id: '06',
    name: 'Ankara',
    districts: [
      {
        id: '06-1',
        name: 'Çankaya',
        neighborhoods: [
          { id: '06-1-1', name: 'Bahçelievler' },
          { id: '06-1-2', name: 'Kızılay' },
        ],
      },
    ],
  },
];
