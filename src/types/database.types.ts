export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  kindling: {
    Tables: {
      habits: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          colour: number;
          goal: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          name: string;
          colour?: number;
          goal?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          colour?: number;
          goal?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      marks: {
        Row: {
          habit_id: string;
          day: string;
        };
        Insert: {
          habit_id: string;
          day: string;
        };
        Update: {
          habit_id?: string;
          day?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'marks_habit_id_fkey';
            columns: ['habit_id'];
            isOneToOne: false;
            referencedRelation: 'habits';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      fill_demo: {
        Args: { language: string };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
