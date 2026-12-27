import React from 'react';
import { FlexWidget, ImageWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { lineFor, outlookText, sky, UI, type Lang } from './copy';
import type { Prefs } from './store';
import { deg, font } from './ui';
import { type Forecast, hourAt, isNight, moodOf, type Mood, nowAt, outlook, tempAt } from './weather';
import { widgetScene } from './widgetScene';

/** Head-and-shoulders pictures: his face stays big even on a tiny widget. */
const BUST: Record<Mood, number> = {
  pleasant: require('../assets/kid/pleasant-bust.webp'), rain: require('../assets/kid/rain-bust.webp'), heat: require('../assets/kid/heat-bust.webp'),
  smog: require('../assets/kid/smog-bust.webp'), cold: require('../assets/kid/cold-bust.webp'), storm: require('../assets/kid/storm-bust.webp'),
};
const shade = { textShadowColor: '#00000059', textShadowRadius: 5, textShadowOffset: { width: 0, height: 1 } } as const;
const say = (lang: Lang, size: number) => lang === 'ur' ? { fontFamily: font.ur, fontSize: Math.round(size * 0.84) } : { fontFamily: font.strong, fontSize: size };

type Props = { width: number; height: number; prefs: Prefs; data: Forecast | null; ms: number };
export function MarkhorWidget({ width: w, height: h, prefs: { place, lang, f }, data, ms }: Props) {
  const now = data && nowAt(data, ms), day = data && now && now.day >= 0 ? data.days[now.day] : null;
  const box = { width: 'match_parent', height: 'match_parent' } as const;
  if (!day || !now) return (
    <FlexWidget clickAction="OPEN_APP" style={{ ...box, backgroundColor: '#2583cc', borderRadius: 28, justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 }}>
      <TextWidget text={lang === 'ur' ? 'موسم کے لیے کھولیں' : 'Open me for the weather'} style={{ color: '#ffffff', textAlign: 'center', ...say(lang, 15) }} />
      <ImageWidget image={BUST.pleasant} imageWidth={Math.round(Math.min(w, h - 44))} imageHeight={Math.round(Math.min(w, h - 44))} />
    </FlexWidget>);

  const hour = hourAt(day, now.t), mood = moodOf(hour), night = isNight(day, now.t), wide = w >= 250;
  const temp = deg(tempAt(day, now.t), f), city = (lang === 'ur' && place.ur) || place.name, cityLang: Lang = lang === 'ur' && place.ur ? 'ur' : 'en';
  const next = outlook(day, now.t), what = sky(hour, lang), kid = Math.round(wide ? Math.min(h * 0.98, w * 0.5) : Math.min(w * 0.92, h * 0.74));
  const tall = h >= 150, line = wide && h >= 130, size = wide ? Math.min(58, h * 0.34) : Math.min(50, h * 0.27);
  return (
    <OverlapWidget clickAction="OPEN_APP" accessibilityLabel={`${city}, ${temp}, ${what}. ${outlookText(next, lang)}`} style={{ ...box, borderRadius: 28, overflow: 'hidden' }}>
      <SvgWidget svg={widgetScene(Math.round(w), Math.round(h), mood, day, now.t, hour)} style={box} />
      <FlexWidget style={{ ...box, justifyContent: 'flex-end', alignItems: 'flex-end', paddingRight: wide ? 6 : 0 }}>
        <ImageWidget image={BUST[mood]} imageWidth={kid} imageHeight={kid} />
      </FlexWidget>
      <FlexWidget style={{ ...box, justifyContent: line ? 'space-between' : 'flex-start', alignItems: 'flex-start', paddingLeft: 16, paddingTop: 10, paddingBottom: 14, paddingRight: 12 }}>
        <FlexWidget style={{ alignItems: 'flex-start' }}>
          {tall || wide ? <TextWidget text={city} maxLines={1} truncate="END" style={{ color: '#ffffff', ...shade, ...say(cityLang, 14) }} /> : null}
          <TextWidget text={temp} maxLines={1} allowFontScaling={false} style={{ color: '#ffffff', fontFamily: font.big, fontSize: size, lineHeight: size * 1.08, ...shade }} />
          {wide ? <TextWidget text={next.kind === 'at' || next.kind === 'until' ? outlookText(next, lang) : what} maxLines={1} style={{ color: '#ffffff', ...shade, ...say(lang, 14) }} /> : null}
        </FlexWidget>
        {line ? <FlexWidget style={{ backgroundColor: '#ffffff', borderRadius: 16, borderBottomRightRadius: 4, paddingHorizontal: 12, paddingVertical: lang === 'ur' ? 2 : 8, width: Math.round(w - kid * 0.86 - 22) }}>
          <TextWidget text={lineFor(mood, hour, night, now.day + Math.floor(now.t / 3), lang)} maxLines={2} truncate="END" style={{ color: '#17222e', textAlign: lang === 'ur' ? 'right' : 'left', ...say(lang, 13) }} />
        </FlexWidget> : null}
      </FlexWidget>
    </OverlapWidget>);
}
