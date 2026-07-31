/**
 * Contratos del sistema de módulos de Planazo.
 *
 * El Core (salas, swipes, match, deck) NUNCA conoce un módulo concreto: solo
 * habla estos tipos. Agregar "Restaurantes" o "Bares" = implementar un
 * ModuleAdapter y registrarlo. Cero cambios acá.
 */

/** Distintivo mostrado sobre una card (rating, precio, distancia…). */
export interface Badge {
  label: string;
  kind?: "rating" | "price" | "distance" | "info";
}

/** Acción final tras un match: abrir Maps, comprar entradas, ver tráiler, reservar… */
export interface ItemAction {
  label: string;
  href: string;
  /** Nombre de icono lucide, opcional (el Core decide cómo renderizarlo). */
  icon?: string;
}

/**
 * El ítem swipeable GENÉRICO. Todo módulo produce esta forma; el deck y la
 * card del Core no saben si adentro hay una peli, un bar o un concierto.
 */
export interface SwipeItem {
  /** Id namespaced por proveedor, ej "tmdb:603" o "gplaces:ChIJ…". */
  id: string;
  title: string;
  image: string | null;
  subtitle?: string;
  badges?: Badge[];
  /** Datos crudos del módulo, para reconstruir detalle/acciones sin refetch. */
  meta?: Record<string, unknown>;
}

/** Detalle expandido de un ítem (pantalla de info / overlay de match). */
export interface ItemDetail extends SwipeItem {
  description?: string;
  actions: ItemAction[];
  extra?: Record<string, unknown>;
}

/** Config de sala específica del módulo. Vive en rooms.config (jsonb). */
export type ModuleConfig = Record<string, unknown>;

/** Señales del grupo (mood/contexto) transversales — las consumirá la IA. */
export type RoomContext = Record<string, unknown>;

export interface Geo {
  lat: number;
  lng: number;
}

export interface BuildDeckInput {
  config: ModuleConfig;
  context: RoomContext;
  locale: string;
  location?: Geo;
  page: number;
}

export interface DeckResult {
  page: number;
  totalPages: number;
  items: SwipeItem[];
}

/**
 * Un módulo = este adaptador (lado servidor). Es el ÚNICO contrato que un
 * módulo nuevo debe cumplir para funcionar en Planazo.
 */
export interface ModuleAdapter {
  id: string;
  /** ¿Están sus credenciales/API configuradas? */
  isConfigured(): boolean;
  /** Genera una página de candidatos para el mazo. */
  buildDeck(input: BuildDeckInput): Promise<DeckResult>;
  /** Detalle completo de un ítem (para el sheet de info y el match). */
  getDetail(
    itemId: string,
    ctx: { locale: string; config: ModuleConfig },
  ): Promise<ItemDetail>;
}

/**
 * Metadata client-safe de un módulo, para el selector "¿Qué hacemos hoy?"
 * de la Home. No incluye lógica de servidor: se puede importar en el cliente.
 */
export interface ModuleMeta {
  id: string;
  label: string;
  emoji: string;
  enabled: boolean;
  tagline?: string;
}
