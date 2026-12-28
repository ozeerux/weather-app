// The Home screen widget, in the look chosen in Settings.
import React from 'react';
import { Platform } from 'react-native';
import { FlexWidget, ImageWidget, OverlapWidget, registerWidgetTaskHandler, requestPinWidget, requestWidgetUpdate, TextWidget } from 'react-native-android-widget';
import { cacheKey, load, save } from '../store';
import { deg } from '../ui';
import { type Forecast, nowAt } from '../weather';
import { fetchNow } from './fetchNow';
import { type Prefs, readPrefs } from './prefs';
import { FRAMES } from './frames';
import { type Kind, toHome } from './toHome';

type Look = Kind | 'night';
type Hex = `#${string}`;
const BG: Record<Look, [Hex, Hex]> = { clear: ['#FFB400', '#3A1700'], cloud: ['#17B8A4', '#00312B'], rain: ['#2A62FF', '#FFFFFF'], snow: ['#A9DBFF', '#082C55'], heat: ['#FF4A1C', '#390800'], smog: ['#C39B62', '#2B1C08'], storm: ['#5325E0', '#FFFFFF'], night: ['#8A1259', '#FFFFFF'] };
const AIR: Record<Look, [Hex, Hex]> = { clear: ['#0E6FE0', '#5AACF7'], cloud: ['#2F6DAE', '#6FA3D0'], rain: ['#1D3A66', '#4F7199'], snow: ['#4470A3', '#7FA6CD'], heat: ['#D94E08', '#F08A2C'], smog: ['#7A5D33', '#A88349'], storm: ['#120F33', '#3D357C'], night: ['#060B2E', '#2A2F80'] };
const WORD: Record<Look, string> = { clear: 'Clear', cloud: 'Cloudy', rain: 'Rain', snow: 'Snow', heat: 'Very hot', smog: 'Smog', storm: 'Storm', night: 'Clear night' };
const WET: Partial<Record<Kind, string>> = { rain: 'Rain', storm: 'Storm', snow: 'Snow' };
const at = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

type Props = { width: number; height: number; prefs: Prefs; data: Forecast | null; ms: number };
/** Two layers: `light` is the background with the words, `dark` is a loop of twelve small pictures of him (see scripts/patch-widget.mjs). */
export function badalWidget({ width: w, height: h, prefs: { place, page }, data, ms }: Props) {
  const all = { width: 'match_parent', height: 'match_parent' } as const, d = data && toHome(data, place.name, ms), sky = page.look === 'sky', wide = w >= 230;
  const o = d?.hours[0], k: Look = o ? (o.night && (o.kind === 'clear' || o.kind === 'cloud') ? 'night' : o.kind) : 'clear';
  const ink: Hex = sky ? '#FFFFFF' : BG[k][1], box = { ...all, borderRadius: 28, overflow: 'hidden' as const, ...(sky ? { backgroundGradient: { from: AIR[k][0], to: AIR[k][1], orientation: 'TOP_BOTTOM' as const } } : { backgroundColor: BG[k][0] }) };
  const temp = o ? deg(o.t, !!page.f) : '–', next = d && !WET[d.hours[0].kind] ? d.hours.findIndex(x => WET[x.kind]) : -1;
  const line = !d ? 'Open me for the weather' : next > 0 && next < 14 ? `${WET[d.hours[next].kind]} at ${at(d.hours[next].h)}` : `${WORD[k]}, feels ${deg(o!.feels, !!page.f)}`;
  const T = (text: string, size: number, big = false, color: Hex = ink) => <TextWidget text={text} maxLines={1} truncate="END" allowFontScaling={false} style={{ color, fontSize: size, fontFamily: big ? 'BagelFatOne' : 'GabaritoBold' }} />;
  const mouth = !wide && !sky && !!o; // small and "Big face": the temperature sits in his mouth, as in the app
  const s = Math.floor(mouth ? Math.min(w, h) : wide ? Math.min(h, w * 0.52) : Math.min(w * 0.94, h * 0.66)), right = wide ? 0 : Math.floor((w - s) / 2);
  const light = <OverlapWidget clickAction="OPEN_APP" accessibilityLabel={`${place.name}, ${temp}. ${line}`} style={box}>
    {mouth ? <FlexWidget style={all} /> : <FlexWidget style={{ ...all, justifyContent: wide ? 'center' : 'flex-start', alignItems: wide ? 'flex-start' : 'center', paddingLeft: wide ? 20 : 8, paddingRight: wide ? s : 8, paddingTop: wide ? 0 : 10 }}>
      {wide ? T(place.name, 15) : null}{T(temp, Math.round(wide ? Math.min(58, h * 0.36) : Math.min(42, h * 0.23)), true)}{wide ? T(line, 15) : null}
    </FlexWidget>}
  </OverlapWidget>;
  const dark = <FlexWidget accessibilityLabel={`frames:${s}:${s}:${right}:0:180`} style={all}>
    {FRAMES[`${sky ? 's' : 'f'}_${k}`].map((pic, i) => <OverlapWidget key={i} style={all}>
      <ImageWidget image={pic} imageWidth={s} imageHeight={s} />
      {mouth ? <FlexWidget style={{ ...all, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: Math.round(s * (k === 'smog' ? 0.235 : 0.215)) }}>{T(temp, Math.round(s * 0.155), true, k === 'smog' ? '#1A2938' : '#FFF7E6')}</FlexWidget> : <FlexWidget style={all} />}
    </OverlapWidget>)}
  </FlexWidget>;
  return { light, dark };
}

const NAME = 'Badal', on = Platform.OS === 'android';
export function startWidget() {
  if (on) registerWidgetTaskHandler(async ({ widgetAction, widgetInfo: i, renderWidget }) => {
    if (widgetAction === 'WIDGET_DELETED') return;
    const prefs = await readPrefs(), key = cacheKey(prefs.place); let data = await load<Forecast>(key);
    const show = () => renderWidget(badalWidget({ width: i.width, height: i.height, prefs, data, ms: Date.now() }));
    show(); // the saved forecast first, so it is never empty on a slow network
    if (!data || Date.now() - data.fetchedAt > 25 * 60e3 || nowAt(data, Date.now()).day < 0) try { data = await fetchNow(prefs.place); await save(key, data); show(); } catch { /* offline: the saved one still covers this hour */ }
  });
}
export const refreshWidget = (prefs: Prefs, data: Forecast | null) => { if (on) requestWidgetUpdate({ widgetName: NAME, renderWidget: i => badalWidget({ width: i.width, height: i.height, prefs, data, ms: Date.now() }) }).catch(() => {}); };
/** Opens Android's own "Add to Home screen" box. False when this launcher has none. */
export const addWidget = async () => on && requestPinWidget({ widgetName: NAME }).catch(() => false);
