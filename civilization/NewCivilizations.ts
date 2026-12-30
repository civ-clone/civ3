import Civilization from '@civ-clone/core-civilization/Civilization';
import Leader from '@civ-clone/core-civilization/Leader';
import { Egyptian } from '@civ-clone/base-civilization-egyptian/Egyptian';
import { French } from '@civ-clone/base-civilization-french/French';
import { Portuguese } from '@civ-clone/base-civilizations/Portuguese/Portuguese';

// The civilizations of Civilization III that no other package has, and the leaders of those and of some that others do.

export class Arabian extends Civilization {}
export class Byzantine extends Civilization {}
export class Dutch extends Civilization {}
export class Hittite extends Civilization {}
export class Iroquois extends Civilization {}
export class Korean extends Civilization {}
export class Mayan extends Civilization {}
export class Ottoman extends Civilization {}

const leaderOf = (civilization: typeof Civilization, name: string) =>
  class extends Leader {
    static civilization(): typeof Civilization {
      return civilization;
    }

    name(): string {
      return name;
    }
  };

export class Cleopatra extends leaderOf(Egyptian, 'Cleopatra') {}
export class HarunAlRashid extends leaderOf(Arabian, 'Harun al-Rashid') {}
export class HenryTheNavigator extends leaderOf(Portuguese, 'Henry the Navigator') {}
export class Hiawatha extends leaderOf(Iroquois, 'Hiawatha') {}
export class JoanOfArc extends leaderOf(French, 'Joan of Arc') {}
export class MursiliI extends leaderOf(Hittite, 'Mursili I') {}
export class OsmanI extends leaderOf(Ottoman, 'Osman I') {}
export class SmokeJaguar extends leaderOf(Mayan, 'Smoke Jaguar') {}
export class TaejoWangGeon extends leaderOf(Korean, 'Taejo Wang Geon') {}
export class Theodora extends leaderOf(Byzantine, 'Theodora') {}
export class WilliamOfOrange extends leaderOf(Dutch, 'William of Orange') {}

/** What each new civilization is called, and its colours. */
export const newAttributes: [
  typeof Civilization,
  { people: string; nation: string; colors: string[] }
][] = [
  [Arabian, { people: 'Arabian', nation: 'Arabia', colors: ['#0B6E4F', '#F4E3B2'] }],
  [Byzantine, { people: 'Byzantine', nation: 'Byzantium', colors: ['#7A1F5C', '#E8C468'] }],
  [Dutch, { people: 'Dutch', nation: 'The Netherlands', colors: ['#E8731A', '#1F3A70'] }],
  [Hittite, { people: 'Hittite', nation: 'The Hittites', colors: ['#8C4A2F', '#9ED0C4'] }],
  [Iroquois, { people: 'Iroquois', nation: 'The Iroquois', colors: ['#6A7FBF', '#F2F0E6'] }],
  [Korean, { people: 'Korean', nation: 'Korea', colors: ['#C9D6E8', '#B3202A'] }],
  [Mayan, { people: 'Maya', nation: 'The Maya', colors: ['#2FA38C', '#7B2D26'] }],
  [Ottoman, { people: 'Ottoman', nation: 'The Ottomans', colors: ['#1E7F3C', '#FFFFFF'] }],
];

/** Names for each new civilization's cities, the first its capital. */
export const newCityNames: [typeof Civilization, string[]][] = [
  [Arabian, ['Mecca', 'Medina', 'Damascus', 'Baghdad', 'Basra', 'Kufa', 'Mosul', 'Aleppo', 'Fustat', 'Samarra', 'Jeddah', 'Taif', 'Sanaa', 'Aden', 'Muscat', 'Najran', 'Khaybar', 'Yanbu', 'Homs', 'Hama', 'Wasit', 'Raqqa', 'Anbar', 'Tikrit', 'Karbala', 'Najaf']],
  [Byzantine, ['Constantinople', 'Thessalonica', 'Nicaea', 'Trebizond', 'Adrianople', 'Nicomedia', 'Ephesus', 'Smyrna', 'Antioch', 'Attaleia', 'Mystras', 'Amorium', 'Caesarea', 'Sinope', 'Philippopolis', 'Dyrrhachium', 'Ravenna', 'Chalcedon', 'Heraclea', 'Iconium', 'Sardica', 'Serres', 'Monemvasia', 'Cherson', 'Dorostolon']],
  [Dutch, ['Amsterdam', 'Rotterdam', 'Utrecht', 'Leiden', 'Delft', 'Haarlem', 'Groningen', 'Eindhoven', 'Breda', 'Nijmegen', 'Arnhem', 'Maastricht', 'Zwolle', 'Deventer', 'Gouda', 'Alkmaar', 'Hoorn', 'Enkhuizen', 'Dordrecht', 'Middelburg', 'Vlissingen', 'Leeuwarden', 'Amersfoort', 'Tilburg', 'Zutphen']],
  [Hittite, ['Hattusa', 'Nesa', 'Kussara', 'Tarhuntassa', 'Sapinuwa', 'Samuha', 'Nerik', 'Arinna', 'Carchemish', 'Purushanda', 'Tapikka', 'Sarissa', 'Alalakh', 'Zippalanda', 'Ankuwa', 'Hupisna', 'Tuwanuwa', 'Lawazantiya', 'Kummanni', 'Ussa', 'Hakpis', 'Wilusa', 'Apasa', 'Millawanda', 'Ikkuwaniya']],
  [Iroquois, ['Onondaga', 'Oneida', 'Cayuga', 'Seneca', 'Mohawk', 'Tuscarora', 'Ganondagan', 'Canajoharie', 'Kanesatake', 'Akwesasne', 'Kahnawake', 'Oswego', 'Tioga', 'Onaquaga', 'Canandaigua', 'Ganienkeh', 'Chenango', 'Cattaraugus', 'Tonawanda', 'Ohsweken', 'Geneseo', 'Otsiningo', 'Kanadaseaga', 'Caughnawaga', 'Ossernenon']],
  [Korean, ['Seoul', 'Pyongyang', 'Gyeongju', 'Kaesong', 'Busan', 'Incheon', 'Daegu', 'Jeonju', 'Gwangju', 'Suwon', 'Wonsan', 'Hamhung', 'Gongju', 'Buyeo', 'Jinju', 'Andong', 'Cheongju', 'Chungju', 'Gangneung', 'Haeju', 'Uiju', 'Naju', 'Ulsan', 'Mokpo', 'Yeosu']],
  [Mayan, ['Tikal', 'Palenque', 'Copan', 'Calakmul', 'Uxmal', 'Caracol', 'Yaxchilan', 'Quirigua', 'Coba', 'Tulum', 'Piedras Negras', 'Bonampak', 'Mayapan', 'Lamanai', 'Seibal', 'Dos Pilas', 'Naranjo', 'Kabah', 'Sayil', 'Labna', 'Edzna', 'Becan', 'Altun Ha', 'Xunantunich', 'Tonina']],
  [Ottoman, ['Istanbul', 'Bursa', 'Edirne', 'Ankara', 'Konya', 'Izmir', 'Trabzon', 'Sivas', 'Erzurum', 'Kayseri', 'Amasya', 'Manisa', 'Kutahya', 'Antalya', 'Adana', 'Diyarbakir', 'Gaziantep', 'Iznik', 'Sogut', 'Samsun', 'Bitlis', 'Tokat', 'Gelibolu', 'Bolu', 'Aydin']],
];
