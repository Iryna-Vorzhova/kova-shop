export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      contact_messages: {
        Row: {
          created_at: string;
          email: string;
          handled_at: string | null;
          id: string;
          message: string;
          name: string;
          order_number: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          handled_at?: string | null;
          id?: string;
          message: string;
          name: string;
          order_number?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          handled_at?: string | null;
          id?: string;
          message?: string;
          name?: string;
          order_number?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      exchanges: {
        Row: {
          created_at: string;
          id: string;
          new_variant_id: string;
          order_id: string;
          order_item_id: string;
          pickup_date: string;
          price_difference_grosze: number;
          status: Database["public"]["Enums"]["status_wymiany"];
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          new_variant_id: string;
          order_id: string;
          order_item_id: string;
          pickup_date: string;
          price_difference_grosze?: number;
          status?: Database["public"]["Enums"]["status_wymiany"];
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          new_variant_id?: string;
          order_id?: string;
          order_item_id?: string;
          pickup_date?: string;
          price_difference_grosze?: number;
          status?: Database["public"]["Enums"]["status_wymiany"];
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "exchanges_new_variant_id_fkey";
            columns: ["new_variant_id"];
            isOneToOne: false;
            referencedRelation: "variants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exchanges_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exchanges_order_item_id_fkey";
            columns: ["order_item_id"];
            isOneToOne: false;
            referencedRelation: "order_items";
            referencedColumns: ["id"];
          },
        ];
      };
      faq: {
        Row: {
          answer: string;
          category: string;
          created_at: string;
          id: string;
          is_published: boolean;
          question: string;
          sort_order: number;
          tags: string[];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          answer: string;
          category: string;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          question: string;
          sort_order?: number;
          tags?: string[];
          updated_at?: string;
        };
        Update: {
          answer?: string;
          category?: string;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          question?: string;
          sort_order?: number;
          tags?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      finishes: {
        Row: {
          hex: string | null;
          id: string;
          name: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          hex?: string | null;
          id: string;
          name: string;
          sort_order?: number;
        };
        Update: {
          hex?: string | null;
          id?: string;
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      newsletter: {
        Row: {
          confirmed_at: string | null;
          created_at: string;
          email: string;
          id: string;
          unsubscribed_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          confirmed_at?: string | null;
          created_at?: string;
          email: string;
          id?: string;
          unsubscribed_at?: string | null;
        };
        Update: {
          confirmed_at?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          unsubscribed_at?: string | null;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_name: string;
          quantity: number;
          unit_price_grosze: number;
          variant_id: string | null;
          variant_label: string | null;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          order_id: string;
          product_name: string;
          quantity: number;
          unit_price_grosze: number;
          variant_id?: string | null;
          variant_label?: string | null;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_name?: string;
          quantity?: number;
          unit_price_grosze?: number;
          variant_id?: string | null;
          variant_label?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "variants";
            referencedColumns: ["id"];
          },
        ];
      };
      order_status_history: {
        Row: {
          changed_by: string | null;
          created_at: string;
          id: number;
          note: string | null;
          order_id: string;
          status: Database["public"]["Enums"]["status_zamowienia"];
        };
        ComputedFields: never;
        Insert: {
          changed_by?: string | null;
          created_at?: string;
          id?: never;
          note?: string | null;
          order_id: string;
          status: Database["public"]["Enums"]["status_zamowienia"];
        };
        Update: {
          changed_by?: string | null;
          created_at?: string;
          id?: never;
          note?: string | null;
          order_id?: string;
          status?: Database["public"]["Enums"]["status_zamowienia"];
        };
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          company_name: string | null;
          created_at: string;
          discount_code: string | null;
          discount_grosze: number;
          email: string;
          first_name: string;
          id: string;
          last_name: string;
          nip: string | null;
          number: string;
          paid_at: string | null;
          payment_label: string | null;
          payment_provider: string | null;
          payment_reference: string | null;
          phone: string | null;
          pickup_point: string | null;
          shipping_address: NonNullable<Json>;
          shipping_grosze: number;
          shipping_method: string;
          status: Database["public"]["Enums"]["status_zamowienia"];
          subtotal_grosze: number;
          total_grosze: number;
          tracking_url: string | null;
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          company_name?: string | null;
          created_at?: string;
          discount_code?: string | null;
          discount_grosze?: number;
          email: string;
          first_name: string;
          id?: string;
          last_name: string;
          nip?: string | null;
          number?: string;
          paid_at?: string | null;
          payment_label?: string | null;
          payment_provider?: string | null;
          payment_reference?: string | null;
          phone?: string | null;
          pickup_point?: string | null;
          shipping_address: NonNullable<Json>;
          shipping_grosze?: number;
          shipping_method: string;
          status?: Database["public"]["Enums"]["status_zamowienia"];
          subtotal_grosze: number;
          total_grosze: number;
          tracking_url?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          company_name?: string | null;
          created_at?: string;
          discount_code?: string | null;
          discount_grosze?: number;
          email?: string;
          first_name?: string;
          id?: string;
          last_name?: string;
          nip?: string | null;
          number?: string;
          paid_at?: string | null;
          payment_label?: string | null;
          payment_provider?: string | null;
          payment_reference?: string | null;
          phone?: string | null;
          pickup_point?: string | null;
          shipping_address?: NonNullable<Json>;
          shipping_grosze?: number;
          shipping_method?: string;
          status?: Database["public"]["Enums"]["status_zamowienia"];
          subtotal_grosze?: number;
          total_grosze?: number;
          tracking_url?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      price_history: {
        Row: {
          id: number;
          price_grosze: number;
          valid_from: string;
          valid_to: string | null;
          variant_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: never;
          price_grosze: number;
          valid_from?: string;
          valid_to?: string | null;
          variant_id: string;
        };
        Update: {
          id?: never;
          price_grosze?: number;
          valid_from?: string;
          valid_to?: string | null;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "price_history_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "variants";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          alt: string;
          created_at: string;
          finish_id: string | null;
          height: number;
          id: string;
          is_tile: boolean;
          position: number;
          product_id: string;
          storage_path: string;
          width: number;
        };
        ComputedFields: never;
        Insert: {
          alt: string;
          created_at?: string;
          finish_id?: string | null;
          height: number;
          id?: string;
          is_tile?: boolean;
          position?: number;
          product_id: string;
          storage_path: string;
          width: number;
        };
        Update: {
          alt?: string;
          created_at?: string;
          finish_id?: string | null;
          height?: number;
          id?: string;
          is_tile?: boolean;
          position?: number;
          product_id?: string;
          storage_path?: string;
          width?: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_finish_id_fkey";
            columns: ["finish_id"];
            isOneToOne: false;
            referencedRelation: "finishes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          badge: string | null;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          kind: Database["public"]["Enums"]["rodzaj_produktu"];
          name: string;
          rating: number | null;
          review_count: number;
          short_name: string;
          slug: string;
          sort_order: number;
          specs: NonNullable<Json>;
          tagline: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          badge?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          kind: Database["public"]["Enums"]["rodzaj_produktu"];
          name: string;
          rating?: number | null;
          review_count?: number;
          short_name: string;
          slug: string;
          sort_order?: number;
          specs?: NonNullable<Json>;
          tagline?: string | null;
          updated_at?: string;
        };
        Update: {
          badge?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          kind?: Database["public"]["Enums"]["rodzaj_produktu"];
          name?: string;
          rating?: number | null;
          review_count?: number;
          short_name?: string;
          slug?: string;
          sort_order?: number;
          specs?: NonNullable<Json>;
          tagline?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_path: string | null;
          created_at: string;
          default_address: Json | null;
          first_name: string | null;
          id: string;
          last_name: string | null;
          marketing_consent: boolean;
          phone: string | null;
          role: Database["public"]["Enums"]["rola"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_path?: string | null;
          created_at?: string;
          default_address?: Json | null;
          first_name?: string | null;
          id: string;
          last_name?: string | null;
          marketing_consent?: boolean;
          phone?: string | null;
          role?: Database["public"]["Enums"]["rola"];
          updated_at?: string;
        };
        Update: {
          avatar_path?: string | null;
          created_at?: string;
          default_address?: Json | null;
          first_name?: string | null;
          id?: string;
          last_name?: string | null;
          marketing_consent?: boolean;
          phone?: string | null;
          role?: Database["public"]["Enums"]["rola"];
          updated_at?: string;
        };
        Relationships: [];
      };
      rate_limits: {
        Row: {
          hits: number;
          key: string;
          window_start: string;
        };
        ComputedFields: never;
        Insert: {
          hits?: number;
          key: string;
          window_start: string;
        };
        Update: {
          hits?: number;
          key?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      returns: {
        Row: {
          created_at: string;
          id: string;
          order_id: string;
          reason: string | null;
          refund_grosze: number | null;
          status: Database["public"]["Enums"]["status_zwrotu"];
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          order_id: string;
          reason?: string | null;
          refund_grosze?: number | null;
          status?: Database["public"]["Enums"]["status_zwrotu"];
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          order_id?: string;
          reason?: string | null;
          refund_grosze?: number | null;
          status?: Database["public"]["Enums"]["status_zwrotu"];
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "returns_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          author_name: string;
          avatar_path: string | null;
          body: string;
          city: string | null;
          created_at: string;
          id: string;
          is_featured: boolean;
          is_published: boolean;
          product_id: string;
          rating: number;
          user_id: string | null;
          verified_purchase: boolean;
        };
        ComputedFields: never;
        Insert: {
          author_name: string;
          avatar_path?: string | null;
          body: string;
          city?: string | null;
          created_at?: string;
          id?: string;
          is_featured?: boolean;
          is_published?: boolean;
          product_id: string;
          rating: number;
          user_id?: string | null;
          verified_purchase?: boolean;
        };
        Update: {
          author_name?: string;
          avatar_path?: string | null;
          body?: string;
          city?: string | null;
          created_at?: string;
          id?: string;
          is_featured?: boolean;
          is_published?: boolean;
          product_id?: string;
          rating?: number;
          user_id?: string | null;
          verified_purchase?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      set_items: {
        Row: {
          product_id: string;
          quantity: number;
          set_id: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          product_id: string;
          quantity?: number;
          set_id: string;
          sort_order?: number;
        };
        Update: {
          product_id?: string;
          quantity?: number;
          set_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "set_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "set_items_set_id_fkey";
            columns: ["set_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      training_plan: {
        Row: {
          description: string | null;
          duration_min: number | null;
          rounds: number | null;
          title: string | null;
          video_url: string | null;
          workout_number: number;
        };
        ComputedFields: never;
        Insert: {
          description?: string | null;
          duration_min?: number | null;
          rounds?: number | null;
          title?: string | null;
          video_url?: string | null;
          workout_number: number;
        };
        Update: {
          description?: string | null;
          duration_min?: number | null;
          rounds?: number | null;
          title?: string | null;
          video_url?: string | null;
          workout_number?: number;
        };
        Relationships: [];
      };
      training_progress: {
        Row: {
          completed_at: string;
          user_id: string;
          workout_number: number;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string;
          user_id: string;
          workout_number: number;
        };
        Update: {
          completed_at?: string;
          user_id?: string;
          workout_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: "training_progress_workout_number_fkey";
            columns: ["workout_number"];
            isOneToOne: false;
            referencedRelation: "training_plan";
            referencedColumns: ["workout_number"];
          },
        ];
      };
      variants: {
        Row: {
          compare_at_grosze: number | null;
          created_at: string;
          finish_id: string | null;
          id: string;
          is_active: boolean;
          price_grosze: number;
          product_id: string;
          sku: string;
          sort_order: number;
          stock: number;
          updated_at: string;
          weight_kg: number | null;
        };
        ComputedFields: never;
        Insert: {
          compare_at_grosze?: number | null;
          created_at?: string;
          finish_id?: string | null;
          id?: string;
          is_active?: boolean;
          price_grosze: number;
          product_id: string;
          sku: string;
          sort_order?: number;
          stock?: number;
          updated_at?: string;
          weight_kg?: number | null;
        };
        Update: {
          compare_at_grosze?: number | null;
          created_at?: string;
          finish_id?: string | null;
          id?: string;
          is_active?: boolean;
          price_grosze?: number;
          product_id?: string;
          sku?: string;
          sort_order?: number;
          stock?: number;
          updated_at?: string;
          weight_kg?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "variants_finish_id_fkey";
            columns: ["finish_id"];
            isOneToOne: false;
            referencedRelation: "finishes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      lowest_price_30d: { Args: { p_variant_id: string }; Returns: number };
      oplac_zamowienie: { Args: { p_order: string; p_reference: string }; Returns: boolean };
      rate_limit_hit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number };
        Returns: boolean;
      };
    };
    Enums: {
      rodzaj_produktu: "kettlebell" | "zestaw" | "akcesorium";
      rola: "klient" | "admin";
      status_wymiany: "zgloszona" | "nowa_wyslana" | "zakonczona" | "anulowana";
      status_zamowienia:
        "oczekuje_na_platnosc" | "oplacone" | "spakowane" | "wyslane" | "dostarczone" | "anulowane";
      status_zwrotu: "zgloszony" | "odebrany" | "zwrocony" | "odrzucony";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      rodzaj_produktu: ["kettlebell", "zestaw", "akcesorium"],
      rola: ["klient", "admin"],
      status_wymiany: ["zgloszona", "nowa_wyslana", "zakonczona", "anulowana"],
      status_zamowienia: [
        "oczekuje_na_platnosc",
        "oplacone",
        "spakowane",
        "wyslane",
        "dostarczone",
        "anulowane",
      ],
      status_zwrotu: ["zgloszony", "odebrany", "zwrocony", "odrzucony"],
    },
  },
} as const;
