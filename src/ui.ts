export const font = { big: 'Baloo2_800ExtraBold', head: 'Baloo2_700Bold', text: 'Figtree_500Medium', strong: 'Figtree_700Bold', ur: 'NotoNastaliqUrdu_600SemiBold' };
/** Nastaliq letters hang low and stack high, so Urdu text needs about twice the line height. */
export const urdu = (size: number) => ({ fontFamily: font.ur, fontSize: size, lineHeight: Math.round(size * 2.15), writingDirection: 'rtl' as const });
export const deg = (c: number, f: boolean) => `${Math.round(f ? (c * 9) / 5 + 32 : c)}°`;
