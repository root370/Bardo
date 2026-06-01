export interface TripleName {
  tibetan: string;
  chinese: string;
  english: string;
}

export interface TimelineEvent {
  year: string;
  era: "BCE" | "CE" | "";
  event: string;
  significance: "primary" | "secondary";
}

export interface FilmRef {
  title: string;
  year: string;
  director?: string;
  type: "documentary" | "fiction" | "experimental";
  note: string;
}

export interface ArtifactDossier {
  id: string;
  code: string;
  name: TripleName;
  tagline: string;
  description: string;
  type: "expedition" | "artifact" | "ritual-kit";
}

export interface SacredSite {
  id: string;
  coordinates: [number, number]; // [lat, lng]
  name: TripleName;
  subtitle: string;
  altitude: string;
  coordinates_display: string;

  myth: {
    sacred_title: string;
    archetype: string;
    body: string;
    mountain?: string;
    mantra?: string;
  };

  art: {
    school: string;
    period: string;
    techniques: string[];
    motifs: string[];
    body: string;
  };

  ritual: {
    primary_ritual: string;
    duration?: string;
    steps: { step: number; title: string; description: string }[];
    mantra?: string;
    offering?: string;
  };

  energy: {
    altitude_note: string;
    staple: string;
    items: { name: TripleName; purpose: string; property: string }[];
  };

  timeline: TimelineEvent[];

  cinema: FilmRef[];

  artifacts: ArtifactDossier[];
}
