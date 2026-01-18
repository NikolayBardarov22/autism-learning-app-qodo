// Minimal Web Speech API typings for TypeScript usage in the browser
// This prevents TS errors when referencing SpeechRecognition and related types.

export {};

declare global {
  interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
  }

  interface SpeechRecognitionResult extends ArrayLike<SpeechRecognitionAlternative> {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }

  interface SpeechRecognitionResultList extends ArrayLike<SpeechRecognitionResult> {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }

  interface SpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;

    start(): void;
    stop(): void;
    abort?: () => void;

    onaudioend?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onaudiostart?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onend: ((this: SpeechRecognition, ev: Event) => any) | null;
    onerror: ((this: SpeechRecognition, ev: Event) => any) | null;
    onnomatch?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
    onsoundend?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onsoundstart?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onspeechend?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onspeechstart?: ((this: SpeechRecognition, ev: Event) => any) | null;
    onstart?: ((this: SpeechRecognition, ev: Event) => any) | null;
  }

  interface Window {
    webkitSpeechRecognition?: {
      new (): SpeechRecognition;
    };
    SpeechRecognition?: {
      new (): SpeechRecognition;
    };
  }
}
