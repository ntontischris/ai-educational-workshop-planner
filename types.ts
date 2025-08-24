export interface DiadikasiaDidaskalias {
  eisagogi: string;
  kyria_drastiriotita: string;
  symperasma_kai_syzitisi: string;
}

export interface Lesson {
  titelos: string;
  arithmos_mathimatos: number;
  diarkeia: string;
  perilipsi: string;
  stoxoi: string[];
  ylika: string[];
  proetoimasia_ekpaideytikou: string;
  diadikasia_didaskalias: DiadikasiaDidaskalias;
  diaforopoiisi: string;
  axiologisi: string;
  epektasi_drastiriotitas?: string;
}

// Types for Multimodal Chat
export interface TextPart {
  text: string;
}
export interface InlineDataPart {
  inlineData: {
    mimeType: string;
    data: string;
  };
}
export type Part = TextPart | InlineDataPart;

export interface ChatMessage {
  role: 'user' | 'model';
  parts: Part[];
}