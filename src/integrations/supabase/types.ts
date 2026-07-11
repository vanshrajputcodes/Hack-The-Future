export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          code: string
          coin_reward: number
          created_at: string
          description: string
          icon: string
          id: string
          kind: string
          threshold: number
          title: string
          xp_reward: number
        }
        Insert: {
          code: string
          coin_reward?: number
          created_at?: string
          description: string
          icon?: string
          id?: string
          kind?: string
          threshold?: number
          title: string
          xp_reward?: number
        }
        Update: {
          code?: string
          coin_reward?: number
          created_at?: string
          description?: string
          icon?: string
          id?: string
          kind?: string
          threshold?: number
          title?: string
          xp_reward?: number
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          value: Json
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          value: Json
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          value?: Json
        }
        Relationships: []
      }
      ai_questions: {
        Row: {
          category: string
          constraints_text: string | null
          created_at: string | null
          description: string
          difficulty: string
          examples: string
          hints: string[] | null
          id: string
          solution: string
          starter_code: string
          test_cases: Json
          title: string
          user_id: string
        }
        Insert: {
          category: string
          constraints_text?: string | null
          created_at?: string | null
          description: string
          difficulty: string
          examples: string
          hints?: string[] | null
          id?: string
          solution: string
          starter_code: string
          test_cases: Json
          title: string
          user_id: string
        }
        Update: {
          category?: string
          constraints_text?: string | null
          created_at?: string | null
          description?: string
          difficulty?: string
          examples?: string
          hints?: string[] | null
          id?: string
          solution?: string
          starter_code?: string
          test_cases?: Json
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      challenge_completions: {
        Row: {
          challenge_id: string
          code: string | null
          coins_awarded: number
          completed_at: string
          id: string
          user_id: string
          xp_awarded: number
        }
        Insert: {
          challenge_id: string
          code?: string | null
          coins_awarded?: number
          completed_at?: string
          id?: string
          user_id: string
          xp_awarded?: number
        }
        Update: {
          challenge_id?: string
          code?: string | null
          coins_awarded?: number
          completed_at?: string
          id?: string
          user_id?: string
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_completions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          active_from: string
          active_to: string | null
          cadence: string
          coin_reward: number
          created_at: string
          description: string
          difficulty: string
          id: string
          is_active: boolean
          starter_code: string | null
          test_cases: Json
          title: string
          updated_at: string
          xp_reward: number
        }
        Insert: {
          active_from?: string
          active_to?: string | null
          cadence: string
          coin_reward?: number
          created_at?: string
          description: string
          difficulty?: string
          id?: string
          is_active?: boolean
          starter_code?: string | null
          test_cases?: Json
          title: string
          updated_at?: string
          xp_reward?: number
        }
        Update: {
          active_from?: string
          active_to?: string | null
          cadence?: string
          coin_reward?: number
          created_at?: string
          description?: string
          difficulty?: string
          id?: string
          is_active?: boolean
          starter_code?: string | null
          test_cases?: Json
          title?: string
          updated_at?: string
          xp_reward?: number
        }
        Relationships: []
      }
      focus_room_members: {
        Row: {
          display_name: string | null
          joined_at: string
          room_id: string
          user_id: string
        }
        Insert: {
          display_name?: string | null
          joined_at?: string
          room_id: string
          user_id: string
        }
        Update: {
          display_name?: string | null
          joined_at?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "focus_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_room_messages: {
        Row: {
          content: string
          created_at: string
          display_name: string | null
          id: string
          room_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          display_name?: string | null
          id?: string
          room_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          display_name?: string | null
          id?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_room_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "focus_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_room_requests: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          room_id: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          room_id: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          room_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_room_requests_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "focus_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_room_status: {
        Row: {
          break_count: number
          display_name: string | null
          focus_score: number
          phone_secs: number
          room_id: string
          status: string
          study_secs: number
          updated_at: string
          user_id: string
        }
        Insert: {
          break_count?: number
          display_name?: string | null
          focus_score?: number
          phone_secs?: number
          room_id: string
          status?: string
          study_secs?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          break_count?: number
          display_name?: string | null
          focus_score?: number
          phone_secs?: number
          room_id?: string
          status?: string
          study_secs?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_room_status_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "focus_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_rooms: {
        Row: {
          code: string
          created_at: string
          id: string
          leader_id: string
          max_members: number
          name: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          leader_id: string
          max_members?: number
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          leader_id?: string
          max_members?: number
          name?: string
        }
        Relationships: []
      }
      leaderboard_fake_users: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          display_name: string
          id: string
          is_active: boolean | null
          masked_email: string
          problems_solved: number | null
          total_score: number | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          display_name: string
          id?: string
          is_active?: boolean | null
          masked_email: string
          problems_solved?: number | null
          total_score?: number | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string
          id?: string
          is_active?: boolean | null
          masked_email?: string
          problems_solved?: number | null
          total_score?: number | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string
          read: boolean
          title: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      plan_purchase_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string
          email: string | null
          full_name: string
          id: string
          note: string | null
          plan_id: string | null
          plan_name: string
          status: string
          updated_at: string
          user_id: string | null
          whatsapp: string
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          note?: string | null
          plan_id?: string | null
          plan_name: string
          status?: string
          updated_at?: string
          user_id?: string | null
          whatsapp: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          note?: string | null
          plan_id?: string | null
          plan_name?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_purchase_requests_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          billing_cycle: string
          created_at: string
          description: string | null
          features: Json
          id: string
          is_active: boolean
          is_featured: boolean
          name: string
          price_inr: number
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          billing_cycle?: string
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          is_active?: boolean
          is_featured?: boolean
          name: string
          price_inr?: number
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          billing_cycle?: string
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          is_active?: boolean
          is_featured?: boolean
          name?: string
          price_inr?: number
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      problems: {
        Row: {
          acceptance_rate: number | null
          category: Database["public"]["Enums"]["problem_category"]
          companies: string[] | null
          constraints_text: string | null
          created_at: string | null
          description: string
          difficulty: Database["public"]["Enums"]["problem_difficulty"]
          examples: string
          hints: string[] | null
          id: string
          slug: string
          solution: string
          starter_code: string
          title: string
        }
        Insert: {
          acceptance_rate?: number | null
          category: Database["public"]["Enums"]["problem_category"]
          companies?: string[] | null
          constraints_text?: string | null
          created_at?: string | null
          description: string
          difficulty: Database["public"]["Enums"]["problem_difficulty"]
          examples: string
          hints?: string[] | null
          id?: string
          slug: string
          solution: string
          starter_code: string
          title: string
        }
        Update: {
          acceptance_rate?: number | null
          category?: Database["public"]["Enums"]["problem_category"]
          companies?: string[] | null
          constraints_text?: string | null
          created_at?: string | null
          description?: string
          difficulty?: Database["public"]["Enums"]["problem_difficulty"]
          examples?: string
          hints?: string[] | null
          id?: string
          slug?: string
          solution?: string
          starter_code?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          balance: number | null
          coins: number
          created_at: string | null
          display_name: string | null
          easy_solved: number | null
          email: string
          hard_solved: number | null
          id: string
          is_premium: boolean
          last_active_date: string | null
          level: number
          medium_solved: number | null
          premium_until: string | null
          problems_solved: number | null
          streak: number | null
          total_score: number | null
          updated_at: string | null
          upi_id: string | null
          user_id: string
          xp: number
        }
        Insert: {
          avatar_url?: string | null
          balance?: number | null
          coins?: number
          created_at?: string | null
          display_name?: string | null
          easy_solved?: number | null
          email: string
          hard_solved?: number | null
          id?: string
          is_premium?: boolean
          last_active_date?: string | null
          level?: number
          medium_solved?: number | null
          premium_until?: string | null
          problems_solved?: number | null
          streak?: number | null
          total_score?: number | null
          updated_at?: string | null
          upi_id?: string | null
          user_id: string
          xp?: number
        }
        Update: {
          avatar_url?: string | null
          balance?: number | null
          coins?: number
          created_at?: string | null
          display_name?: string | null
          easy_solved?: number | null
          email?: string
          hard_solved?: number | null
          id?: string
          is_premium?: boolean
          last_active_date?: string | null
          level?: number
          medium_solved?: number | null
          premium_until?: string | null
          problems_solved?: number | null
          streak?: number | null
          total_score?: number | null
          updated_at?: string | null
          upi_id?: string | null
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      submissions: {
        Row: {
          ai_problem_id: string | null
          code: string
          created_at: string | null
          error_message: string | null
          id: string
          problem_id: string | null
          score: number | null
          status: string
          user_id: string
        }
        Insert: {
          ai_problem_id?: string | null
          code: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          problem_id?: string | null
          score?: number | null
          status: string
          user_id: string
        }
        Update: {
          ai_problem_id?: string | null
          code?: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          problem_id?: string | null
          score?: number | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          coin_delta: number
          created_at: string
          id: string
          reason: string
          ref_id: string | null
          user_id: string
          xp_delta: number
        }
        Insert: {
          coin_delta?: number
          created_at?: string
          id?: string
          reason: string
          ref_id?: string | null
          user_id: string
          xp_delta?: number
        }
        Update: {
          coin_delta?: number
          created_at?: string
          id?: string
          reason?: string
          ref_id?: string | null
          user_id?: string
          xp_delta?: number
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string | null
          id: string
          processed_at: string | null
          status: string
          upi_id: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string | null
          id?: string
          processed_at?: string | null
          status?: string
          upi_id: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string | null
          id?: string
          processed_at?: string | null
          status?: string
          upi_id?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_challenge: { Args: { _challenge_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_focus_room_leader: {
        Args: { _room_id: string; _user_id: string }
        Returns: boolean
      }
      is_focus_room_member: {
        Args: { _room_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      problem_category:
        | "arrays"
        | "strings"
        | "linked-lists"
        | "trees"
        | "graphs"
        | "dynamic-programming"
        | "sorting"
        | "searching"
        | "stack-queue"
        | "recursion"
        | "math"
        | "bit-manipulation"
        | "hash-table"
        | "two-pointers"
        | "sliding-window"
      problem_difficulty: "easy" | "medium" | "hard"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      problem_category: [
        "arrays",
        "strings",
        "linked-lists",
        "trees",
        "graphs",
        "dynamic-programming",
        "sorting",
        "searching",
        "stack-queue",
        "recursion",
        "math",
        "bit-manipulation",
        "hash-table",
        "two-pointers",
        "sliding-window",
      ],
      problem_difficulty: ["easy", "medium", "hard"],
    },
  },
} as const
