// Runs after npm install. Android widgets cannot animate freely, but they can flip through pictures. This teaches
// react-native-android-widget to do that: a "dark" tree labelled "frames:<w>:<h>:<right>:<bottom>:<ms>" is not a dark
// theme but a loop of small pictures, shown over the widget at that spot (sizes in dp). It stops the install if the library changes.
import fs from 'node:fs';
const R = 'node_modules/react-native-android-widget/android/src/main/', J = R + 'java/com/reactnativeandroidwidget/RNWidget.java';
const swap = (file, pairs) => { let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); if (s.includes('rn_widget_flipper')) return; for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${file} changed: check scripts/patch-widget.mjs`); s = s.replace(a, b); } fs.writeFileSync(file, s); };
swap(J, [
  ['        ReadableMap dark = config.getMap("dark");\n', `        ReadableMap dark = config.getMap("dark");
        ReadableMap frames = null;
        if (dark != null && dark.hasKey("props") && dark.getMap("props").hasKey("accessibilityLabel") && dark.getMap("props").getString("accessibilityLabel").startsWith("frames:")) {
            frames = dark;
            dark = null;
        }
`],
  ['        AppWidgetManager.getInstance(appContext)\n            .updateAppWidget(widgetId, remoteWidgetView);', `        remoteWidgetView.removeAllViews(R.id.rn_widget_flipper);
        if (frames != null) {
            String[] at = frames.getMap("props").getString("accessibilityLabel").split(":");
            int w = Integer.parseInt(at[1]), h = Integer.parseInt(at[2]);
            int right = RNWidgetUtil.dpToPx(appContext, Integer.parseInt(at[3])), bottom = RNWidgetUtil.dpToPx(appContext, Integer.parseInt(at[4]));
            int left = Math.max(0, RNWidgetUtil.dpToPx(appContext, RNWidgetUtil.getWidgetWidth(appContext, widgetId) - w) - right);
            int top = Math.max(0, RNWidgetUtil.dpToPx(appContext, RNWidgetUtil.getWidgetHeight(appContext, widgetId) - h) - bottom);
            RNWidgetImageProvider.deleteCollectionImages(appContext, widgetId, 9, "light");
            com.facebook.react.bridge.ReadableArray children = frames.getArray("children");
            for (int i = 0; i < children.size(); i++) {
                Bitmap picture = drawViewToBitmap(WidgetFactory.buildWidgetFromRoot(appContext, Arguments.makeNativeMap(children.getMap(i).toHashMap()), w, h).getRootView());
                String name = RNWidgetImageProvider.writeImage(appContext, "widget_" + widgetId + "_mode_light_collection_9_" + i, picture);
                RemoteViews frame = new RemoteViews(appContext.getPackageName(), R.layout.rn_widget_frame);
                frame.setImageViewUri(R.id.rn_widget_frame_image, RNWidgetImageProvider.getImageUri(appContext, name));
                frame.setViewPadding(R.id.rn_widget_frame, left, top, right, bottom);
                remoteWidgetView.addView(R.id.rn_widget_flipper, frame);
            }
            remoteWidgetView.setInt(R.id.rn_widget_flipper, "setFlipInterval", Integer.parseInt(at[5]));
        }

        AppWidgetManager.getInstance(appContext)
            .updateAppWidget(widgetId, remoteWidgetView);`],
]);
const flip = `    <ViewFlipper
        android:id="@+id/rn_widget_flipper"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:autoStart="true"
        android:flipInterval="180" />

`;
for (const l of ['layout', 'layout-night']) swap(`${R}res/${l}/rn_widget.xml`, [['    <FrameLayout\n        android:id="@+id/rn_widget_clickable_container"', flip + '    <FrameLayout\n        android:id="@+id/rn_widget_clickable_container"']]);
fs.writeFileSync(`${R}res/layout/rn_widget_frame.xml`, `<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/rn_widget_frame"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <ImageView
        android:id="@+id/rn_widget_frame_image"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="fitCenter" />
</FrameLayout>
`);
