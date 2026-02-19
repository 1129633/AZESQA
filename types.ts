
export interface Message {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 image data
  sources?: { uri: string; title: string }[];
}

export interface TranscriptionEntry {
  id: string;
  text: string;
  role: 'user' | 'model';
  timestamp: number;
}

export interface AudioVisualizerProps {
  isListening: boolean;
  isThinking: boolean;
  audioData?: Float32Array;
}
