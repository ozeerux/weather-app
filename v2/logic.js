// Rules without any drawing, so they can be tested.
const clock=h=>h===0||h===24?'midnight':h===12?'noon':(h%12||12)+(h%24<12?' am':' pm');
const WET={rain:'Rain',storm:'Storm',snow:'Snow'};
/** "Rain from 3 pm to 8 pm." for the hours from now on. */
function outlook(hs){const w=h=>WET[h.kind],a=hs.findIndex(w);if(a<0)return'No rain in the next 24 hours.';const e=hs.findIndex((h,i)=>i>a&&!w(h)),n=WET[hs[a].kind];
  if(a===0)return e<0?`${n} all day and night.`:`${n} until ${clock(hs[e].h)}.`;return e<0?`${n} from ${clock(hs[a].h)}.`:`${n} from ${clock(hs[a].h)} to ${clock(hs[e].h)}.`}
const wear=(k,f)=>k==='smog'?'Wear a mask. Keep windows shut.':k==='storm'?'Stay inside if you can.':k==='rain'?(f<14?'Umbrella and a warm jacket.':'Take an umbrella.'):k==='snow'||f<=3?'Big coat, hat and gloves.':f<=12?'Take a warm jacket.':f<=19?'A light jacket is enough.':f<=31?'T-shirt weather.':f<=37?'Light clothes and a cap.':'Loose clothes, water, shade.';
const uvName=u=>u<3?'Low':u<6?'Wear sunscreen':u<8?'High, cover up':'Very high, find shade';
const airName=a=>a==null?'No reading here':a<=50?'Good':a<=100?'Okay':a<=150?'Bad for asthma':a<=200?'Unhealthy':a<=300?'Very unhealthy':'Dangerous';
const windName=w=>w<12?'Calm':w<30?'Breezy':w<50?'Strong':'Very strong';
const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/** A brushing day ends at 4 am, so half past midnight still counts for tonight. */
const brushDay=d=>dayKey(new Date(d.getTime()-4*36e5));
const daysApart=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);
const streakNow=(b,t)=>b&&b.last&&daysApart(b.last,t)<=1?b.streak:0;
function brushed(b,t){if(b&&b.last===t)return b;const s=streakNow(b,t)+1;return{last:t,streak:s,best:Math.max(s,b&&b.best||0)}}
