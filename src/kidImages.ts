import type { ImageSourcePropType } from 'react-native';
import type { Mood } from './weather';
export const MOODS: Mood[] = ['pleasant', 'rain', 'heat', 'smog', 'cold', 'storm'];
/** All six pictures share one 760 x 968 frame, so he never shifts when the mood changes. */
export const KID: Record<Mood, ImageSourcePropType> = {
  pleasant: require('../assets/kid/pleasant.webp'), rain: require('../assets/kid/rain.webp'), heat: require('../assets/kid/heat.webp'),
  smog: require('../assets/kid/smog.webp'), cold: require('../assets/kid/cold.webp'), storm: require('../assets/kid/storm.webp'),
};
export const FACE: Record<Mood, ImageSourcePropType> = {
  pleasant: require('../assets/kid/pleasant-face.webp'), rain: require('../assets/kid/rain-face.webp'), heat: require('../assets/kid/heat-face.webp'),
  smog: require('../assets/kid/smog-face.webp'), cold: require('../assets/kid/cold-face.webp'), storm: require('../assets/kid/storm-face.webp'),
};
export const RATIO = 760 / 968;
