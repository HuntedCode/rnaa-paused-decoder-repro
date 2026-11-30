// Minimal reproduction: a loaded or paused <Audio> keeps its decoder thread waking every 10 ms.
// Steps and the measuring script are in README.md.
import { StatusBar } from 'expo-status-bar';
import { useMemo, useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { Audio, AudioContext, type AudioTagHandle } from 'react-native-audio-api';

export default function App() {
  const context = useMemo(() => new AudioContext(), []);
  const audio = useRef<AudioTagHandle>(null);
  const [state, setState] = useState('loading');

  return (
    <View style={styles.container}>
      <Text style={styles.state}>{state}</Text>
      <Audio
        ref={audio}
        source={require('./assets/tone.wav')}
        context={context}
        loop
        onLoad={() => setState('loaded')}
        onPlay={() => setState('playing')}
        onPause={() => setState('paused')}
        onError={(error) => setState(`error: ${error.message}`)}
      />
      <Button title="Play" onPress={() => audio.current?.play()} />
      <Button title="Pause" onPress={() => audio.current?.pause()} />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  state: { fontSize: 20 },
});
