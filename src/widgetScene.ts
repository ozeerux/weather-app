// The little sky behind the widget, as one SVG string. Plain code, so it can be drawn in a browser too.
import { mix, paletteAt } from './palette.ts';
import { type Day, isSnow, type Hour, type Mood } from './weather.ts';

export function widgetScene(w: number, h: number, mood: Mood, day: Day, t: number, hour: Hour) {
  const p = paletteAt(mood, day, t), g = h * 0.84, wet = mood === 'rain' || mood === 'storm', light = t >= day.sunrise && t <= day.sunset;
  const cloud = mix(p.top, p.bottom, 0.45), n = Math.round(w / 14);
  const words = (x: number, y: number) => x < w * 0.46 && y < h * 0.56; // keep drops and flakes off the text
  let s = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.bottom}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/>`;
  if (!wet && !light && hour.code < 3) for (let i = 0; i < n; i++) if (!words((i * 97 + 13) % w, (i * 61 + 9) % (h * 0.55))) s += `<circle cx="${(i * 97 + 13) % w}" cy="${(i * 61 + 9) % (h * 0.55)}" r="${i % 3 ? 1 : 1.7}" fill="#ffffff" fill-opacity="${i % 2 ? 0.6 : 0.95}"/>`;
  if (!wet && hour.code < 3) s += light ? `<circle cx="${w - h * 0.2}" cy="${h * 0.24}" r="${h * 0.2}" fill="#ffffff" fill-opacity="0.18"/><circle cx="${w - h * 0.2}" cy="${h * 0.24}" r="${h * 0.13}" fill="#ffe48a"/>` : `<circle cx="${w - h * 0.17}" cy="${h * 0.2}" r="${h * 0.09}" fill="#fff3cf"/>`;
  else for (const [x, y, k] of [[-14, h * 0.3, 1.2], [w * 0.52, -8, 1.5]]) s += `<path transform="translate(${x} ${y}) scale(${k})" d="M12 40a16 16 0 0 1 4-31 26 26 0 0 1 48-3 19 19 0 0 1 22 34z" fill="${cloud}"/>`;
  s += `<path d="M0 ${g}L${w * 0.16} ${h * 0.6}L${w * 0.27} ${h * 0.72}L${w * 0.46} ${h * 0.5}L${w * 0.62} ${h * 0.7}L${w * 0.8} ${h * 0.54}L${w} ${h * 0.74}V${h}H0z" fill="${p.far}"/>`
    + `<path d="M0 ${h * 0.86}Q${w * 0.3} ${h * 0.68} ${w * 0.6} ${h * 0.8}T${w} ${h * 0.78}V${h}H0z" fill="${p.mid}"/><path d="M0 ${h * 0.93}Q${w / 2} ${h * 0.8} ${w} ${h * 0.93}V${h}H0z" fill="${p.ground}"/>`;
  if (wet) for (let i = 0; i < n * 1.6; i++) { const x = (i * 53) % w, y = (i * 89) % h; if (!words(x, y)) s += `<path d="M${x} ${y}l-3 11" stroke="#eaf6fb" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.55"/>`; }
  if (isSnow(hour)) for (let i = 0; i < n * 1.6; i++) if (!words((i * 53) % w, (i * 89) % h)) s += `<circle cx="${(i * 53) % w}" cy="${(i * 89) % h}" r="${1.2 + (i % 3) * 0.7}" fill="#ffffff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
}
