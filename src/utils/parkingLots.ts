export interface ParkingLot {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  type: 'İSPARK' | 'Özel' | 'AVM';
  district: string;
}

export const UMRANIYE_PARKING_LOTS: ParkingLot[] = [
  {
    id: '1',
    name: 'İSPARK Ümraniye Katlı Otoparkı',
    address: 'Atatürk Mah. Alemdağ Cad. No: 120, Ümraniye/İstanbul',
    latitude: 41.0252,
    longitude: 29.0964,
    type: 'İSPARK',
    district: 'Ümraniye',
  },
  {
    id: '2',
    name: 'İSPARK Haldun Alagaş Otoparkı',
    address: 'Saray Mah. Alemdağ Cad., Ümraniye/İstanbul',
    latitude: 41.0245,
    longitude: 29.1022,
    type: 'İSPARK',
    district: 'Ümraniye',
  },
  {
    id: '3',
    name: 'Akyaka Park AVM Otoparkı',
    address: 'Saray Mah. Küçüksu Cad. No: 71, Ümraniye/İstanbul',
    latitude: 41.0315,
    longitude: 29.1175,
    type: 'AVM',
    district: 'Ümraniye',
  },
  {
    id: '4',
    name: 'Canpark AVM Otoparkı',
    address: 'Yaman Evler Mah. Alemdağ Cad. No: 169, Ümraniye/İstanbul',
    latitude: 41.0258,
    longitude: 29.1048,
    type: 'AVM',
    district: 'Ümraniye',
  },
  {
    id: '5',
    name: 'İSPARK Santral Otoparkı',
    address: 'Atatürk Mah. Sütçü İmam Cad., Ümraniye/İstanbul',
    latitude: 41.0232,
    longitude: 29.0915,
    type: 'İSPARK',
    district: 'Ümraniye',
  },
  {
    id: '6',
    name: 'Ümraniye Çarşı Otoparkı',
    address: 'Namık Kemal Mah. Sütçü İmam Cad., Ümraniye/İstanbul',
    latitude: 41.0225,
    longitude: 29.0885,
    type: 'Özel',
    district: 'Ümraniye',
  },
];
