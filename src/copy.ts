import { type Hour, type Mood, type Outlook, type Place, isFog, isSnow } from './weather.ts';
export type Lang = 'en' | 'ur';
type T = Record<Lang, string>;
const t = (en: string, ur: string): T => ({ en, ur });

export const CITIES: Place[] = [
  { name: 'Peshawar', ur: 'پشاور', lat: 34.008, lon: 71.579 },
  { name: 'Lahore', ur: 'لاہور', lat: 31.558, lon: 74.351 },
  { name: 'Karachi', ur: 'کراچی', lat: 24.861, lon: 67.01 },
  { name: 'Islamabad', ur: 'اسلام آباد', lat: 33.722, lon: 73.043 },
  { name: 'Quetta', ur: 'کوئٹہ', lat: 30.184, lon: 67.001 },
  { name: 'Multan', ur: 'ملتان', lat: 30.196, lon: 71.475 },
  { name: 'Abbottabad', ur: 'ایبٹ آباد', lat: 34.146, lon: 73.212 },
  { name: 'Skardu', ur: 'سکردو', lat: 35.29, lon: 75.634 },
];

// `when` keeps a line back unless the numbers make it true.
type Line = T & { when?: (h: Hour) => boolean };
const icy = (h: Hour) => h.temp <= 1;
const DAY: Record<Mood, Line[]> = {
  pleasant: [
    t("Gully cricket weather. I'm batting first.", 'گلی کرکٹ کا موسم ہے۔ پہلی باری میری۔'),
    t('Perfect out there. Staying in is not allowed.', 'موسم کمال ہے۔ آج کمرے میں بیٹھنا منع ہے۔'),
    t('No umbrella, no drama, no excuses.', 'نہ چھتری، نہ ڈرامہ، نہ کوئی بہانہ۔'),
  ],
  rain: [
    t('Take an umbrella. My horns ruined mine.', 'چھتری لے جائیں۔ میری تو سینگوں نے پھاڑ دی۔'),
    t("Pakora weather. That's the official forecast.", 'پکوڑوں کا موسم ہے۔ یہی اصل پیشگوئی ہے۔'),
    t('On a bike? Go slow. Puddles hide potholes.', 'بائیک آہستہ چلائیں۔ گڑھے پانی میں چھپے ہیں۔'),
  ],
  heat: [
    t("This isn't weather. It's a tandoor.", 'یہ موسم نہیں، تندور ہے۔'),
    t("Stay in from 12 to 4. Drink before you're thirsty.", 'بارہ سے چار بجے تک اندر رہیں۔ پیاس سے پہلے پانی پئیں۔'),
    t("I was a whole markhor this morning. Now I'm soup.", 'صبح میں پورا مارخور تھا۔ اب شوربہ ہوں۔'),
  ],
  smog: [
    t('If you can see the air, wear a mask.', 'ہوا نظر آ رہی ہو تو ماسک پہن لیں۔'),
    t('Skip the run today. Your lungs say thanks.', 'آج دوڑ رہنے دیں۔ پھیپھڑے دعا دیں گے۔'),
    t('Shut the windows. The view is cancelled.', 'کھڑکیاں بند رکھیں۔ باہر کا نظارہ منسوخ ہے۔'),
  ],
  cold: [
    t('Wear the shawl. And the other shawl.', 'شال پہن لیں۔ پھر اس کے اوپر ایک اور شال۔'),
    t('One chai for drinking, one for holding.', 'ایک چائے پینے کے لیے، ایک ہاتھ گرم کرنے کے لیے۔'),
    { ...t('It may be icy. Walk like a penguin, not a markhor.', 'پھسلن ہو سکتی ہے۔ پینگوئن کی طرح چلیں، مارخور کی طرح نہیں۔'), when: icy },
  ],
  storm: [
    t('Rough weather. Charge your phone now.', 'موسم خراب ہے۔ ابھی فون چارج کر لیں۔'),
    t('Stay inside, away from trees. My shawl is leaving.', 'اندر رہیں، درختوں سے دور۔ میری شال تو اڑ رہی ہے۔'),
    t('If the light goes, I own a lantern.', 'بجلی گئی تو فکر نہیں، لالٹین میرے پاس ہے۔'),
  ],
};
const NIGHT: Record<Mood, Line[]> = {
  pleasant: [t('Good night for chai on the roof.', 'چھت پر چائے کے لیے اچھی رات ہے۔'), t('Nothing to worry about. Go to sleep.', 'فکر کی کوئی بات نہیں۔ سو جائیں۔')],
  rain: [t('Rain on the roof. Bring the laundry in.', 'چھت پر بارش ہے۔ کپڑے اتار لیں۔'), t('Best sleeping sound there is.', 'اس سے اچھی لوری کوئی نہیں۔')],
  heat: [t('Still hot. Keep water next to your bed.', 'رات بھی گرم ہے۔ پانی پاس رکھ کر سوئیں۔'), t("Even the moon is sweating.", 'آج تو چاند کو بھی پسینہ آ رہا ہے۔')],
  smog: [t('Thick air tonight. Keep the windows shut.', 'رات کی ہوا خراب ہے۔ کھڑکیاں بند رکھیں۔'), t("I counted the stars. There are none.", 'میں نے تارے گنے۔ ایک بھی نہیں ملا۔')],
  cold: [t('Turn the gas heater off before you sleep.', 'سونے سے پہلے گیس ہیٹر بند کر دیں۔'), t('Two blankets. This is not a debate.', 'دو کمبل لیں۔ اس پر بحث نہیں ہو گی۔')],
  storm: [t('Loud night. Unplug the TV and stay in.', 'رات شور والی ہے۔ ٹی وی کا پلگ نکال دیں۔'), t('I am not scared. You are scared.', 'میں نہیں ڈر رہا۔ آپ ڈر رہے ہیں۔')],
};
export function lineFor(m: Mood, h: Hour, night: boolean, i: number, lang: Lang) {
  const pool = (night ? NIGHT : DAY)[m].filter(l => !l.when || l.when(h));
  return pool[i % pool.length][lang];
}

export function sky(h: Hour, lang: Lang) {
  const c = h.code;
  const s = c >= 95 ? t('Thunderstorm', 'گرج چمک') : isSnow(h) ? t('Snow', 'برف باری') : isFog(h) ? t('Fog', 'دھند')
    : c >= 80 ? t('Showers', 'بوندا باندی') : c >= 61 ? t('Rain', 'بارش') : c >= 51 ? t('Drizzle', 'ہلکی بارش')
    : c === 3 ? t('Overcast', 'گہرے بادل') : c === 2 ? t('Partly cloudy', 'جزوی بادل') : t('Clear', 'صاف آسمان');
  return s[lang];
}

export function hourName(h: number, lang: Lang) {
  h = Math.floor(h) % 24;
  const n = h % 12 || 12;
  if (lang === 'en') return n + (h < 12 ? ' am' : ' pm');
  return `${h < 4 ? 'رات' : h < 12 ? 'صبح' : h < 16 ? 'دوپہر' : h < 20 ? 'شام' : 'رات'} ${n} بجے`;
}
export function clockName(x: number) {
  const m = Math.round(x * 60), h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
export function outlookText(o: Outlook, lang: Lang) {
  const en = o.snow ? 'Snow' : 'Rain', ur = o.snow ? 'برف باری' : 'بارش';
  if (o.kind === 'until') return lang === 'en' ? `${en} until ${hourName(o.hour, lang)}` : `${hourName(o.hour, lang)} تک ${ur}`;
  if (o.kind === 'at') return lang === 'en' ? `${en} from ${hourName(o.hour, lang)}` : `${hourName(o.hour, lang)} سے ${ur}`;
  if (o.kind === 'wetAll') return lang === 'en' ? `${en} for the rest of the day` : `باقی سارا دن ${ur}`;
  return lang === 'en' ? 'Dry for the rest of the day' : 'باقی دن خشک رہے گا';
}

export function aqiName(a: number, lang: Lang) {
  return (a <= 50 ? t('Good', 'اچھی') : a <= 100 ? t('Moderate', 'درمیانی') : a <= 150 ? t('Poor for sensitive people', 'حساس افراد کے لیے خراب')
    : a <= 200 ? t('Unhealthy', 'مضر صحت') : a <= 300 ? t('Very unhealthy', 'انتہائی مضر') : t('Hazardous', 'خطرناک'))[lang];
}
export function tips(m: Mood, h: Hour, lang: Lang) {
  const wear = m === 'rain' ? t('Umbrella and closed shoes', 'چھتری اور بند جوتے') : m === 'heat' ? t('Loose, light cotton and a cap', 'ڈھیلے ہلکے کپڑے اور ٹوپی')
    : m === 'cold' || h.feels <= 7 ? t('Shawl, jacket and warm socks', 'شال، جیکٹ اور گرم موزے') : h.feels <= 16 ? t('A light jacket or shawl', 'ہلکی جیکٹ یا شال')
    : h.feels >= 30 ? t('Light cotton', 'ہلکے سوتی کپڑے') : t('Whatever you like', 'جو دل چاہے');
  const bike = m === 'storm' ? t('Wait until it passes', 'موسم ٹھیک ہونے تک رک جائیں') : m === 'rain' ? t('Go slow, roads are slippery', 'آہستہ چلائیں، سڑک پھسلن والی ہے')
    : isSnow(h) || h.temp <= 1 ? t('Better not, there may be ice', 'بہتر ہے نہ چلائیں، برف ہو سکتی ہے') : isFog(h) ? t('Lights on, keep your distance', 'لائٹ جلائیں، فاصلہ رکھیں')
    : m === 'heat' ? t('Avoid the middle of the day', 'دوپہر کو نہ چلائیں') : t('Good to ride', 'بائیک کے لیے اچھا وقت');
  const a = h.aqi;
  const air = a == null ? t('No air data for this hour', 'اس وقت کا ڈیٹا نہیں') : a > 150 ? t('Wear an N95 mask outside', 'باہر N95 ماسک پہنیں')
    : a > 100 ? t('Mask up if you have asthma', 'دمہ ہو تو ماسک پہنیں') : t('Fine to breathe', 'ہوا ٹھیک ہے');
  return { wear: wear[lang], bike: bike[lang], air: air[lang] };
}

export const UI = {
  now: t('Now', 'ابھی'), today: t('Today', 'آج'), wipe: t('Wipe the glass', 'شیشہ صاف کریں'),
  details: t('Details', 'تفصیل'), wear: t('Wear', 'پہنیں'), bike: t('Bike', 'بائیک'), air: t('Air', 'ہوا'),
  feels: t('Feels like', 'محسوس'), humidity: t('Humidity', 'نمی'), wind: t('Wind', 'ہوا کی رفتار'), uv: t('UV index', 'یو وی'),
  aqi: t('Air quality (US AQI)', 'فضائی معیار (AQI)'), chance: t('Rain chance', 'بارش کا امکان'), sunrise: t('Sunrise', 'طلوع'), sunset: t('Sunset', 'غروب'),
  where: t('Where to?', 'کہاں چلیں؟'), search: t('Search any city', 'کوئی بھی شہر تلاش کریں'), mine: t('Use my location', 'میری لوکیشن'),
  myPlace: t('My location', 'میری لوکیشن'), noLoc: t("Couldn't get your location. Pick a city instead.", 'لوکیشن نہیں ملی۔ شہر چن لیں۔'),
  none: t('No city found.', 'کوئی شہر نہیں ملا۔'), searchFail: t('Search needs internet.', 'تلاش کے لیے انٹرنیٹ چاہیے۔'),
  fail: t("I can't reach the weather. Check your internet.", 'موسم تک رسائی نہیں۔ انٹرنیٹ چیک کریں۔'), retry: t('Try again', 'دوبارہ کوشش'),
  offline: t('Offline. Showing the last forecast.', 'آف لائن۔ پچھلی پیشگوئی دکھا رہا ہوں۔'), loading: t('Looking outside…', 'باہر دیکھ رہا ہوں…'),
  widget: t('Add the widget to your Home screen', 'ہوم اسکرین پر ویجٹ لگائیں'),
  widgetHow: t('Touch and hold your Home screen, tap Widgets, then find Markhor Weather.', 'ہوم اسکرین کو دبا کر رکھیں، Widgets کھولیں اور Markhor Weather چنیں۔'),
  close: t('Close', 'بند کریں'), credit: t('Weather data by Open-Meteo.com (CC BY 4.0)', 'موسم کا ڈیٹا: Open-Meteo.com (CC BY 4.0)'),
};
const WD: Record<Lang, string[]> = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'] };
export const weekday = (date: string, lang: Lang) => WD[lang][new Date(date + 'T12:00:00Z').getUTCDay()];

/* ---------- the nightly game ---------- */
const each = (o: Record<Mood, T>) => o;
export const G = {
  kit: each({ pleasant: t('Cricket bat', 'کرکٹ بیٹ'), rain: t('Umbrella and boots', 'چھتری اور بوٹ'), heat: t('Vest and lemonade', 'بنیان اور لیموں پانی'), smog: t('Mask', 'ماسک'), cold: t('Two shawls and chai', 'دو شالیں اور چائے'), storm: t('Lantern', 'لالٹین') }),
  was: each({ pleasant: t('it is a fine day', 'دن اچھا ہے'), rain: t('it is raining today', 'آج بارش ہے'), heat: t('it is boiling today', 'آج شدید گرمی ہے'), smog: t('the air is bad today', 'آج ہوا خراب ہے'), cold: t('it is freezing today', 'آج سخت سردی ہے'), storm: t('there is a storm today', 'آج طوفان ہے') }),
  ringTitle: t('Pack my bag?', 'میرا بیگ تیار کریں؟'),
  ringStreak: (n: number, l: Lang) => l === 'en' ? `Night ${n}. Pack my bag?` : `رات نمبر ${n}۔ بیگ تیار کریں؟`,
  ringPlain: t("I leave in the morning and I don't know what to wear.", 'صبح نکلنا ہے اور سمجھ نہیں آ رہا کیا پہنوں۔'),
  ringFor: each({
    pleasant: t('Tomorrow looks lovely. I will need very little.', 'کل کا موسم اچھا لگ رہا ہے۔ زیادہ سامان نہیں چاہیے۔'),
    rain: t('I smell rain. Come and pack before it finds me.', 'بارش کی خوشبو آ رہی ہے۔ جلدی سے بیگ تیار کریں۔'),
    heat: t('Tomorrow will cook me. Help me pack.', 'کل میں پک جاؤں گا۔ بیگ تیار کروا دیں۔'),
    smog: t('Tomorrow the air has a texture. Help me pack.', 'کل ہوا خراب ہو گی۔ بیگ تیار کروا دیں۔'),
    cold: t('My horns are cold already. Help me pack.', 'ابھی سے سینگ ٹھنڈے ہو رہے ہیں۔ بیگ تیار کروا دیں۔'),
    storm: t('Something loud is coming tomorrow. Help me pack.', 'کل کچھ شور مچانے والا آ رہا ہے۔ بیگ تیار کروا دیں۔'),
  }),
  tickle: {
    horns: t('Careful. Those pick up the weather signal.', 'خیال سے۔ موسم کے سگنل یہیں سے آتے ہیں۔'),
    ears: t('I heard that.', 'میں نے سن لیا۔'),
    nose: t('Boop received.', 'ناک پر حملہ!'),
    belly: t('Stop! That tickles!', 'بس کریں! گدگدی ہوتی ہے!'),
    feet: t('Dance? Fine. One dance.', 'ناچوں؟ اچھا، بس ایک بار۔'),
  } as Record<string, T>,
  tickleAll: t('You found every ticklish spot. Up 50 m!', 'آپ نے گدگدی کی ہر جگہ ڈھونڈ لی۔ 50 میٹر اوپر!'),
  pack: t('Pack', 'بیگ'), packed: t('Packed', 'تیار'), ask: t('Pack my bag for tomorrow?', 'کل کے لیے میرا بیگ تیار کریں؟'),
  title: t('What do I take tomorrow?', 'کل کیا لے کر جاؤں؟'), swipe: t('Swipe to change my outfit', 'لباس بدلنے کے لیے سوائپ کریں'),
  high: t('High', 'زیادہ'), low: t('Low', 'کم'), rain: t('Rain', 'بارش'), wind: t('Gusts', 'جھکڑ'), air: t('AQI', 'AQI'),
  go: t('Pack it', 'بیگ تیار'), change: t('Change the bag', 'بیگ بدلیں'),
  done: t('Packed. See you in the morning.', 'بیگ تیار ہے۔ صبح ملتے ہیں۔'), nights: t('night streak', 'راتیں لگاتار'),
  spareWon: t('Seven nights! You earned a spare chai. It saves your streak if you miss a night.', 'سات راتیں! آپ نے ایک اضافی چائے جیت لی۔ ایک رات چھوٹ جائے تو سلسلہ بچا لے گی۔'),
  spareUsed: t('A spare chai saved your streak.', 'اضافی چائے نے آپ کا سلسلہ بچا لیا۔'),
  climb: t('The climb', 'چڑھائی'), best: t('Best', 'بہترین'), spare: t('Spare chai', 'اضافی چائے'),
  how: t('Pack his bag each night to climb. If it suits the day, he climbs 80 m more. Miss a night and the streak restarts, but he never slides down.', 'ہر رات بیگ تیار کریں تو یہ اوپر چڑھتا ہے۔ سامان موسم کے مطابق ہو تو 80 میٹر اور۔ رات چھوٹے تو سلسلہ دوبارہ شروع ہوتا ہے، مگر یہ نیچے نہیں آتا۔'),
  top: t('He is on top of K2. There is nowhere higher in Pakistan.', 'یہ کے ٹو کی چوٹی پر ہے۔ پاکستان میں اس سے اوپر کچھ نہیں۔'),
  toGo: (m: number, p: { en: string; ur: string }, l: Lang) => l === 'en' ? `${m.toLocaleString('en')} m to ${p.en}` : `${p.ur} تک ${m.toLocaleString('en')} میٹر`,
  remind: t('Remind me every night', 'ہر رات یاد دلائیں'), remindOn: t('Every night at', 'ہر رات'), off: t('Turn off', 'بند کریں'), setIt: t('Turn on', 'آن کریں'),
  noPerm: t('Notifications are blocked. Allow them for Markhor Weather in your phone settings.', 'نوٹیفکیشن بند ہیں۔ فون کی سیٹنگز میں Markhor Weather کے لیے کھولیں۔'),
  hour: t('Hour', 'گھنٹہ'), minute: t('Minute', 'منٹ'),
  result: (hit: boolean, pick: Mood, real: Mood, gain: number, l: Lang) => {
    const up = gain ? (l === 'en' ? ` Up ${gain} m.` : ` ${gain} میٹر اوپر!`) : '';
    if (l === 'en') return hit ? `You packed well: ${G.was[real].en}.${up}` : `${G.kit[pick].en}? But ${G.was[real].en}. Try again tonight.`;
    return hit ? `زبردست تیاری! ${G.was[real].ur}۔${up}` : `${G.kit[pick].ur}؟ مگر ${G.was[real].ur}۔ آج رات پھر کوشش کریں۔`;
  },
};
