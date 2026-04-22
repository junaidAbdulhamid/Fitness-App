import { File, Paths } from 'expo-file-system';
import { Audio } from 'expo-av';
import { logger } from '../../core/logger';

// Daniel — deep, authoritative. Change VOICE_ID to swap voices.
const VOICE_ID = 'onwK4e9ZLuTAKqWW03F9';
const API_URL = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`;
const MODEL_ID = 'eleven_turbo_v2';

let currentSound: Audio.Sound | null = null;
let audioSessionReady = false;

export async function initAudioSession(): Promise<void> {
  if (audioSessionReady) return;
  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
    shouldDuckAndroid: false,
  });
  audioSessionReady = true;
}

function sanitizeKey(text: string): string {
  return text.replace(/[^a-z0-9]/gi, '_').toLowerCase().slice(0, 48);
}

async function arrayBufferToBase64(buffer: ArrayBuffer): Promise<string> {
  const uint8 = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < uint8.length; i++) {
    binary += String.fromCharCode(uint8[i]);
  }
  return btoa(binary);
}

export async function fetchAndCacheAudio(text: string): Promise<string> {
  const audioFile = new File(Paths.cache, 'formai_tts', sanitizeKey(text) + '.mp3');

  if (audioFile.exists) return audioFile.uri;

  const apiKey = process.env.EXPO_PUBLIC_ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('EXPO_PUBLIC_ELEVENLABS_API_KEY not set');

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.75,
        style: 0.3,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) throw new Error(`ElevenLabs ${response.status}`);

  const buffer = await response.arrayBuffer();
  const base64 = await arrayBufferToBase64(buffer);

  audioFile.create({ intermediates: true });
  audioFile.write(base64, { encoding: 'base64' });

  logger.debug(`ElevenLabs cached: "${text.slice(0, 30)}..."`);
  return audioFile.uri;
}

export async function playAudioFile(uri: string): Promise<void> {
  if (currentSound) {
    try { await currentSound.stopAsync(); } catch { /* ignore */ }
    try { await currentSound.unloadAsync(); } catch { /* ignore */ }
    currentSound = null;
  }

  await initAudioSession();

  return new Promise((resolve) => {
    Audio.Sound.createAsync({ uri })
      .then(({ sound }) => {
        currentSound = sound;
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            sound.unloadAsync().catch(() => null);
            if (currentSound === sound) currentSound = null;
            resolve();
          }
        });
        sound.playAsync().catch(() => resolve());
      })
      .catch(() => resolve());
  });
}

export async function speakWithElevenLabs(text: string): Promise<void> {
  const uri = await fetchAndCacheAudio(text);
  await playAudioFile(uri);
}

export function stopAudio(): void {
  if (currentSound) {
    currentSound.stopAsync().catch(() => null);
    currentSound.unloadAsync().catch(() => null);
    currentSound = null;
  }
}
