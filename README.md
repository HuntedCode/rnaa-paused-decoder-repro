# react-native-audio-api: a paused file source's decoder polls every 10 ms

Minimal reproduction for react-native-audio-api 1.0.2 (Expo SDK 58, React Native 0.88.1). One
screen with an `<Audio>` playing a bundled 60 s tone (`assets/tone.wav`, about -30 dBFS) on a
loop, and Play and Pause buttons.

## What happens

Once the file has loaded, its `SeekDecoderDaemon` thread decodes until the frame channel is full.
From then on, while nothing consumes frames (before the first Play, and after Pause),
`threadFunction()` fails `try_send` and sleeps `SLEEP_DURATION_ON_FULL` (10 ms), over and over,
until the node is destroyed. Each paused file costs about 130 wakeups a second.

## Run it

```sh
npm install
npx expo run:android --variant release
```

## Measure it

`top -H` samples by tick and mostly misses wakeups this short, so `measure.sh` reads each
thread's exact run time and wakeup count from `/proc/<pid>/task/<tid>/schedstat`:

```sh
sh measure.sh 10   # each thread's wakeups and CPU over 10 s
```

Run it after the screen shows `loaded`, again while playing, and again after Pause. The decoder
thread is the one started from the JS thread, so it carries its name (`mqt_v_js`).

## Results (Samsung Galaxy A15 5G, Android 16, release build)

| State | Decoder thread |
| --- | --- |
| Loaded, never played | 132 wakeups/s, 0.97% of a core |
| Playing | 132 wakeups/s, 4.85% (decoding) |
| Paused | 135 wakeups/s, 0.91% |

An app that the system freezes in the background stops paying for it there, which is likely why it
goes unnoticed. An app that stays alive (a foreground service, step counting, a media session)
pays it for every loaded file, all day.
