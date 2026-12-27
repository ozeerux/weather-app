import React from 'react';
import { Platform } from 'react-native';
import { registerWidgetTaskHandler, requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget';
import { cacheKey, FIRST, load, PREFS, Prefs, save } from './store';
import { fetchForecast, Forecast, nowAt } from './weather';
import { MarkhorWidget } from './Widget';

const NAME = 'Markhor', on = Platform.OS === 'android';
/** Runs without the app being open: when the widget is added or resized, and about every 30 minutes after that. */
export function startWidget() {
  if (!on) return;
  registerWidgetTaskHandler(async ({ widgetAction, widgetInfo, renderWidget }) => {
    if (widgetAction === 'WIDGET_DELETED') return;
    const prefs = (await load<Prefs>(PREFS)) ?? FIRST, key = cacheKey(prefs.place);
    let data = await load<Forecast>(key);
    const show = () => renderWidget(<MarkhorWidget width={widgetInfo.width} height={widgetInfo.height} prefs={prefs} data={data} ms={Date.now()} />);
    show(); // the saved forecast first, so it never sits empty while the network is slow
    if (!data || Date.now() - data.fetchedAt > 25 * 60e3 || nowAt(data, Date.now()).day < 0) {
      try { data = await fetchForecast(prefs.place); await save(key, data); show(); } catch { /* offline: the saved forecast still covers this hour */ }
    }
  });
}
/** Redraws a placed widget as soon as the app has something new. */
export function refreshWidget(prefs: Prefs, data: Forecast | null) {
  if (on) requestWidgetUpdate({ widgetName: NAME, renderWidget: i => <MarkhorWidget width={i.width} height={i.height} prefs={prefs} data={data} ms={Date.now()} /> }).catch(() => {});
}
/** Opens Android's own "Add to Home screen" box. False when this phone's launcher has none. */
export const addWidget = async () => on && requestPinWidget({ widgetName: NAME }).catch(() => false);
export const canAddWidget = on;
