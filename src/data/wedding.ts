export interface Venue {
  id: string;
  name: string;
  nameGu: string;
  address: string;
  addressGu: string;
  city: 'Ahmedabad' | 'Unjha';
  mapUrl: string;
  query: string;
}

export interface WeddingEvent {
  id: string;
  name: string;
  nameGu: string;
  dayIndex: 0 | 1;
  time: string;
  timeGu: string;
  /** ISO start in IST */
  start: string;
  durationMinutes: number;
  venueId: string;
  attire: string;
  attireGu: string;
  blurb: string;
  blurbGu: string;
  /** icon shown in the sticky event stack */
  icon: 'mandap' | 'haldi' | 'bhojan' | 'jaan' | 'hast';
}

export interface WeddingDay {
  dateLabel: string;
  dateGu: string;
  weekday: string;
  weekdayGu: string;
  tithiGu: string;
  city: string;
  cityGu: string;
}

const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

export const couple = {
  groom: 'Nishit',
  bride: 'Drashti',
  groomGu: 'ચિ. નિશિત',
  brideGu: 'ચિ. દ્રષ્ટિ',
  groomGuName: 'નિશિત',
  brideGuName: 'દ્રષ્ટિ',
  weddingDateLabel: 'Tuesday, 26 January 2027',
  weddingDateGu: 'તા. 26-1-2027, મંગળવાર',
  /** Hast Melap muhurat, used by the countdown */
  weddingStart: '2027-01-26T19:30:00+05:30',
};

export const families = {
  groom: {
    village: 'ગામ મણીપુરા (હાલ અમદાવાદ)',
    villageEn: 'Manipura (now Ahmedabad)',
    parentsGu: 'અ.સૌ. નિર્મળાબેન તથા શ્રી નરેન્દ્રકુમાર પોપટભાઈ પટેલ (મેથાણીયા)',
    parentsEn: 'Smt. Nirmalaben & Shri Narendrakumar Popatbhai Patel (Methaniya)',
  },
  bride: {
    village: 'ગામ ઊંઝા',
    villageEn: 'Unjha',
    parentsGu: 'અ.સૌ. જીજ્ઞાબેન તથા શ્રી નિતીનભાઈ જયંતિભાઈ પટેલ (મોખાત)',
    parentsEn: 'Smt. Jignaben & Shri Nitinbhai Jayantibhai Patel (Mokhat)',
  },
};

export const invocations = [
  '॥ શ્રી ગણેશાય નમઃ ॥',
  '॥ શ્રી ઉમિયા માતાય નમઃ ॥',
  '॥ શ્રી સ્વામિનારાયણ નમઃ ॥',
  '॥ શ્રી બહુચર માતાય નમઃ ॥',
  '॥ શ્રી હનુમંતેય નમઃ ॥',
];

export const invitationGu = [
  'સ્નેહી શ્રી,',
  'હૈયામાં હરખ અને આંગણીયે આસોપાલવના સથવારે આપને આમંત્રણ આપતા અતિ હર્ષ થાય છે.',
  'શ્રી સ્વામિનારાયણ ભગવાનની અસીમકૃપાથી ગામ મણીપુરા (હાલ અમદાવાદ) નિવાસી અ.સૌ. નિર્મળાબેન તથા શ્રી નરેન્દ્રકુમાર પોપટભાઈ પટેલ (મેથાણીયા)ના સુપુત્ર',
  'ચિ. નિશિત',
  'ચિ. દ્રષ્ટિ',
  'ગામ ઊંઝા નિવાસી અ.સૌ. જીજ્ઞાબેન તથા શ્રી નિતીનભાઈ જયંતિભાઈ પટેલ (મોખાત)ની લાડકવાયી સુપુત્રી સાથે સંવત 2083 પોષ વદ-5ને મંગળવારે તા. 26-1-2027ના શુભદિને અગ્નિદેવની સાક્ષીએ રૂડા માંડવા હેઠળ પવિત્ર બંધનથી રૂડી ગાંઠે બંધાશે.',
  'એવી સુમધુર વેળાએ મહેકતી પળોને મહેકાવવા હૈયાનું હેત વરસાવી નવયુગલને શુભાશિષ આપવા આપ સૌની ઉપસ્થિતિ અમારા પરિવારનું ગૌરવ બની રહેશે.',
];

/** Same structure as `invitationGu`: salutation, opening, groom intro, groom, bride, bride intro, closing. */
export const invitationEn = [
  'Dear',
  'With joy in our hearts and auspicious Ashopalav leaves adorning our doorstep, we are delighted to invite you.',
  'By the boundless grace of Shree Swaminarayan Bhagwan, the son of Smt. Nirmalaben & Shri Narendrakumar Popatbhai Patel (Methaniya) of Manipura (now Ahmedabad)',
  'Chi. Nishit',
  'Chi. Drashti',
  'beloved daughter of Smt. Jignaben & Shri Nitinbhai Jayantibhai Patel (Mokhat) of Unjha, will be united in the sacred bond under the auspicious mandap, before Agnidev, on Tuesday, 26 January 2027 (Samvat 2083, Posh Vad 5).',
  'On this sweet occasion, your presence and heartfelt blessings for the newly-weds will be the pride of our family.',
];

export interface Bilingual {
  gu: string;
  en: string;
}

export const firms: Bilingual[] = [
  { gu: 'હરિહર સેલ્સ કોર્પોરેશન — રખિયાલ', en: 'Harihar Sales Corporation — Rakhiyal' },
  { gu: 'ગીયર ટેક એન્જીનીયર્સ — રખિયાલ', en: 'Gear Tech Engineers — Rakhiyal' },
  { gu: 'શ્રીધર લેશરકટ પ્રા. લી. — સાંતેજ', en: 'Shreedhar Lasercut Pvt. Ltd. — Santej' },
  { gu: 'લાપીસ એન્જીનીયરીંગ — સાણંદ', en: 'Lapis Engineering — Sanand' },
];

export const nimantrak = {
  titleGu: 'નિમંત્રક',
  titleEn: 'Hosts',
  names: [
    { gu: 'શ્રી નરેન્દ્રકુમાર પોપટભાઈ પટેલ', en: 'Shri Narendrakumar Popatbhai Patel' },
    { gu: 'અ.સૌ. નિર્મળાબેન નરેન્દ્રકુમાર પટેલ', en: 'Smt. Nirmalaben Narendrakumar Patel' },
  ] as Bilingual[],
  addressGu: 'બી-16, રાજરતન બંગ્લોઝ, એમ.બી. પટેલ ફાર્મની પાસે, જશોદાનગર, અમદાવાદ-382445.',
  addressEn: 'B-16, Rajratan Bungalows, Near M.B. Patel Farm, Jashodanagar, Ahmedabad-382445.',
  phoneDisplay: '98252 84251',
  closingGu: 'મેથાણીયા પરિવારના હરખના તેડા',
  closingEn: 'A joyful invitation from the Methaniya family',
};

export const whatsappNumber = '919825284251';

export const venues: Venue[] = [
  {
    id: 'home',
    name: 'B-16, Rajratan Bungalows',
    nameGu: 'બી-16, રાજરતન બંગ્લોઝ',
    address: 'Near M.B. Patel Farm, Jashodanagar, Ahmedabad',
    addressGu: 'જશોદાનગર, અમદાવાદ',
    city: 'Ahmedabad',
    mapUrl: 'https://maps.app.goo.gl/8U6wGjGhUGp1ED7V6?g_st=ia',
    query: 'Rajratan Bungalows, Jashodanagar, Ahmedabad',
  },
  {
    id: 'palkhi',
    name: 'Palkhi Party Plot',
    nameGu: 'પાલખી પાર્ટી પ્લોટ',
    address: 'Near M.B. Farm, Jashodanagar, Ahmedabad',
    addressGu: 'એમ.બી. ફાર્મ પાસે, જશોદાનગર, અમદાવાદ',
    city: 'Ahmedabad',
    mapUrl: 'https://maps.app.goo.gl/9qjpUex28S4yC59QA',
    query: 'Palkhi Party Plot, Jashodanagar, Ahmedabad',
  },
  {
    id: 'utara',
    name: 'Umiya Yatri Bhavan',
    nameGu: 'ઉમિયા યાત્રી ભવન',
    address: 'Unjha, Mehsana',
    addressGu: 'ઊંઝા',
    city: 'Unjha',
    mapUrl: 'https://maps.app.goo.gl/CPZ9r69jT9kxTGzi8',
    query: 'Umiya Yatri Bhavan, Unjha',
  },
  {
    id: 'namen',
    name: 'Namen Mataji Party Plot',
    nameGu: 'નમેણ માતાજી પાર્ટી પ્લોટ',
    address: 'Kamli Road, Unjha',
    addressGu: 'કામલી રોડ, ઊંઝા',
    city: 'Unjha',
    mapUrl: 'https://maps.app.goo.gl/KFVXVUcVSFa9CAtdA',
    query: 'Namen Mataji Party Plot, Kamli Road, Unjha',
  },
];

export const venueById = (id: string) => venues.find((v) => v.id === id)!;
export const venueEmbed = (v: Venue) => mapsEmbed(v.query);
export const venueLink = (v: Venue) => v.mapUrl;

export const days: WeddingDay[] = [
  {
    dateLabel: '25 January 2027',
    dateGu: 'તા. 25-1-2027',
    weekday: 'Monday',
    weekdayGu: 'સોમવાર',
    tithiGu: 'સંવત 2083 પોષ વદ-4',
    city: 'Ahmedabad',
    cityGu: 'અમદાવાદ',
  },
  {
    dateLabel: '26 January 2027',
    dateGu: 'તા. 26-1-2027',
    weekday: 'Tuesday',
    weekdayGu: 'મંગળવાર',
    tithiGu: 'સંવત 2083 પોષ વદ-5',
    city: 'Ahmedabad → Unjha',
    cityGu: 'અમદાવાદ → ઊંઝા',
  },
];

export const events: WeddingEvent[] = [
  {
    id: 'mandap',
    name: 'Mandap Muhurat',
    nameGu: 'મંડપ મુહૂર્ત',
    dayIndex: 0,
    time: '2:45 PM',
    timeGu: 'બપોરે 2-45 કલાકે',
    start: '2027-01-25T14:45:00+05:30',
    durationMinutes: 90,
    venueId: 'home',
    attire: 'Traditional — kurta & bandhani / patola saree',
    attireGu: 'પરંપરાગત — કુર્તા અને બાંધણી / પટોળા સાડી',
    blurb: 'The sacred first pillar of the mandap is raised with prayers to Shree Ganesh for an auspicious beginning.',
    blurbGu: 'શ્રી ગણેશની પ્રાર્થના સાથે શુભ શરૂઆત માટે મંડપનો પ્રથમ સ્તંભ રોપાશે.',
    icon: 'mandap',
  },
  {
    id: 'haldi',
    name: 'Haldi Rasam',
    nameGu: 'હલ્દી રસમ',
    dayIndex: 0,
    time: '4:30 PM',
    timeGu: 'સાંજે 4-30 કલાકે',
    start: '2027-01-25T16:30:00+05:30',
    durationMinutes: 120,
    venueId: 'palkhi',
    attire: 'Shades of yellow & marigold — clothes you don’t mind getting haldi on!',
    attireGu: 'પીળા અને ગલગોટા રંગના વસ્ત્રો — હળદર લાગે તો ચિંતા નહીં!',
    blurb: 'Pithi, laughter and turmeric blessings from the family to make the groom glow.',
    blurbGu: 'પીઠી, હાસ્ય અને હળદરના આશીર્વાદથી વરરાજાને ચમકાવીએ.',
    icon: 'haldi',
  },
  {
    id: 'bhojan',
    name: 'Swaruchi Bhojan',
    nameGu: 'સ્વરુચિ ભોજન',
    dayIndex: 0,
    time: '7:00 PM',
    timeGu: 'સાંજે 7-00 કલાકે',
    start: '2027-01-25T19:00:00+05:30',
    durationMinutes: 150,
    venueId: 'palkhi',
    attire: 'Festive evening wear',
    attireGu: 'ઉત્સવના સાંજના વસ્ત્રો',
    blurb: 'An evening of Gujarati flavours under the twinkling lights with family and friends.',
    blurbGu: 'ઝગમગતી રોશની નીચે પરિવાર અને મિત્રો સાથે ગુજરાતી સ્વાદની સાંજ.',
    icon: 'bhojan',
  },
  {
    id: 'jaan',
    name: 'Jaan Prasthan',
    nameGu: 'જાન પ્રસ્થાન',
    dayIndex: 1,
    time: '11:50 AM',
    timeGu: 'બપોરે 11-50 કલાકે',
    start: '2027-01-26T11:50:00+05:30',
    durationMinutes: 180,
    venueId: 'home',
    attire: 'Royal ethnic — safa / pagdi for the jaaniyas',
    attireGu: 'શાહી પરંપરાગત — જાનૈયાઓ માટે સાફો / પાઘડી',
    blurb: 'The baraat sets off from Ahmedabad to Unjha with dhol, shehnai and dancing hearts.',
    blurbGu: 'ઢોલ, શરણાઈ અને નાચતાં હૈયાં સાથે જાન અમદાવાદથી ઊંઝા પ્રસ્થાન કરશે.',
    icon: 'jaan',
  },
  {
    id: 'hastmelap',
    name: 'Hast Melap',
    nameGu: 'હસ્ત મેળાપ',
    dayIndex: 1,
    time: '7:30 PM',
    timeGu: 'સાંજે 7-30 કલાકે',
    start: '2027-01-26T19:30:00+05:30',
    durationMinutes: 180,
    venueId: 'namen',
    attire: 'Grand traditional — sherwani, gharchola, panetar',
    attireGu: 'ભવ્ય પરંપરાગત — શેરવાની, ઘરચોળું, પાનેતર',
    blurb: 'Before Agnidev, Nishit & Drashti join hands and take the sacred pheras into forever.',
    blurbGu: 'અગ્નિદેવની સાક્ષીએ નિશિત અને દ્રષ્ટિ હસ્ત મેળાપ કરી સપ્તપદીના ફેરા ફરશે.',
    icon: 'hast',
  },
];

export const utara = {
  titleGu: 'ઉતારા સ્થળ',
  title: 'Utara (Stay)',
  venueId: 'utara',
};

export const gallery = [
  { src: '/gallery/1.png', alt: 'Nishit', h: 'tall' },
  { src: '/gallery/2.png', alt: 'Engagement memories', h: 'short' },
  { src: '/gallery/3.png', alt: 'Family moments', h: 'mid' },
  { src: '/gallery/8.png', alt: 'Drashti', h: 'tall' },
] as const;

export const loveStory = {
  en: 'It all began on the lawns of CHARUSAT, beneath the shade of the old water tank. What started as a simple friendship blossomed into seven beautiful years of love, laughter and countless memories. From Ahmedabad’s lively pols to the sacred lanes of Unjha, two families, two hearts and one timeless story came together. With the blessings of Maa Umiya and our elders, Nishit and Drashti are ready to begin their forever.',
  gu: 'ચારુસેટની લીલીછમ લોન પર, જૂની પાણીની ટાંકીની છાંયે શરૂ થઈ હતી એક નાનકડી ઓળખાણ... મિત્રતાથી શરૂ થયેલી આ સફર, સાત વર્ષના પ્રેમ, હાસ્ય અને અણમોલ યાદોમાં ખીલી ઊઠી. અમદાવાદની જીવંત પોળોથી લઈને ઊંઝાની પવિત્ર ગલીઓ સુધી, બે પરિવાર, બે હૈયાં અને એક અવિસ્મરણીય પ્રેમકહાની એક થઈ. મા ઉમિયા અને વડીલોના આશીર્વાદ સાથે, નિશિત અને દ્રષ્ટિ હવે જીવનભરની સંગાથની નવી સફર શરૂ કરવા જઈ રહ્યાં છે.',
};
