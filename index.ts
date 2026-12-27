import { registerRootComponent } from 'expo';
import App from './App';
import { startWidget } from './src/widgetTask';

registerRootComponent(App);
startWidget();
