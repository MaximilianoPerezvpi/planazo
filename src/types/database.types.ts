/**
 * Tipos de la base de datos.
 *
 * Están escritos a mano y coinciden con supabase/migrations/0001_init.sql.
 * Si preferís generarlos automáticamente desde tu proyecto real:
 *   npx supabase gen types typescript --project-id <TU_ID> > src/types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProjectStatus = "active" | "archived";
export type RoomStatus = "lobby" | "deck_building" | "swiping" | "finished";
export type MatchKind = "unanimous" | "quorum";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          status: ProjectStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rooms: {
        Row: {
          id: string;
          code: string;
          host_id: string;
          module: string;
          status: RoomStatus;
          config: Json;
          context: Json;
          locale: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          host_id: string;
          module?: string;
          status?: RoomStatus;
          config?: Json;
          context?: Json;
          locale?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          host_id?: string;
          module?: string;
          status?: RoomStatus;
          config?: Json;
          context?: Json;
          locale?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      room_members: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          nickname: string;
          emoji: string;
          is_host: boolean;
          last_seen: string;
          joined_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          nickname: string;
          emoji?: string;
          is_host?: boolean;
          last_seen?: string;
          joined_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          user_id?: string;
          nickname?: string;
          emoji?: string;
          is_host?: boolean;
          last_seen?: string;
          joined_at?: string;
        };
        Relationships: [];
      };
      swipes: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          item_id: string;
          liked: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          item_id: string;
          liked: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          user_id?: string;
          item_id?: string;
          liked?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          room_id: string;
          item_id: string;
          likes: number;
          kind: MatchKind;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          item_id: string;
          likes: number;
          kind?: MatchKind;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          item_id?: string;
          likes?: number;
          kind?: MatchKind;
          created_at?: string;
        };
        Relationships: [];
      };
      room_items: {
        Row: {
          id: string;
          room_id: string;
          item_id: string;
          position: number;
          payload: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          item_id: string;
          position: number;
          payload: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          item_id?: string;
          position?: number;
          payload?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}

// Atajos cómodos para usar en la app
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type Room = Database["public"]["Tables"]["rooms"]["Row"];
export type RoomMember = Database["public"]["Tables"]["room_members"]["Row"];
export type Swipe = Database["public"]["Tables"]["swipes"]["Row"];
export type Match = Database["public"]["Tables"]["matches"]["Row"];
