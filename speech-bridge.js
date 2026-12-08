import { TextToSpeech } from '@capacitor-community/text-to-speech';

// The bundled bridge registers the Capacitor native TTS plugin on Android and
// its browser implementation on the web. Keep the page API small and stable.
window.MayKalayTextToSpeech = TextToSpeech;
