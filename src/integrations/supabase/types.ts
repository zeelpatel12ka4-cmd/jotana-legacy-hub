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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      alumni_registrations: {
        Row: {
          consent: boolean
          created_at: string
          current_address: string | null
          current_city: string | null
          email: string | null
          full_name: string
          id: string
          mobile: string
          poster_category: string
          study_from: number
          study_to: number
          updated_at: string
          village: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          current_address?: string | null
          current_city?: string | null
          email?: string | null
          full_name: string
          id?: string
          mobile: string
          poster_category?: string
          study_from: number
          study_to: number
          updated_at?: string
          village: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          current_address?: string | null
          current_city?: string | null
          email?: string | null
          full_name?: string
          id?: string
          mobile?: string
          poster_category?: string
          study_from?: number
          study_to?: number
          updated_at?: string
          village?: string
        }
        Relationships: []
      }
      donation_interests: {
        Row: {
          category: string
          city: string | null
          created_at: string
          donor_email: string | null
          donor_name: string
          donor_phone: string
          expected_amount: number
          follow_up_status: string
          id: string
          message: string | null
          preferred_method: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          city?: string | null
          created_at?: string
          donor_email?: string | null
          donor_name: string
          donor_phone: string
          expected_amount: number
          follow_up_status?: string
          id?: string
          message?: string | null
          preferred_method: string
          updated_at?: string
        }
        Update: {
          category?: string
          city?: string | null
          created_at?: string
          donor_email?: string | null
          donor_name?: string
          donor_phone?: string
          expected_amount?: number
          follow_up_status?: string
          id?: string
          message?: string | null
          preferred_method?: string
          updated_at?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number
          category: string
          created_at: string
          donor_address: string | null
          donor_email: string
          donor_name: string
          donor_phone: string
          id: string
          manual_created_at: string | null
          manual_created_by: string | null
          manual_created_by_email: string | null
          mode: string
          money_donor_name: string | null
          offline_payment_method: string | null
          offline_payment_reference: string | null
          payment_date: string | null
          payu_mihpayid: string | null
          payu_payment_mode: string | null
          payu_status: string | null
          receipt_delivery_status: string
          receipt_download_requested_at: string | null
          receipt_issued_at: string | null
          receipt_number: string | null
          status: string
          txnid: string
          updated_at: string
          verification_source: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          donor_address?: string | null
          donor_email: string
          donor_name: string
          donor_phone: string
          id?: string
          manual_created_at?: string | null
          manual_created_by?: string | null
          manual_created_by_email?: string | null
          mode?: string
          money_donor_name?: string | null
          offline_payment_method?: string | null
          offline_payment_reference?: string | null
          payment_date?: string | null
          payu_mihpayid?: string | null
          payu_payment_mode?: string | null
          payu_status?: string | null
          receipt_delivery_status?: string
          receipt_download_requested_at?: string | null
          receipt_issued_at?: string | null
          receipt_number?: string | null
          status?: string
          txnid: string
          updated_at?: string
          verification_source?: string | null
          verified_at?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          donor_address?: string | null
          donor_email?: string
          donor_name?: string
          donor_phone?: string
          id?: string
          manual_created_at?: string | null
          manual_created_by?: string | null
          manual_created_by_email?: string | null
          mode?: string
          money_donor_name?: string | null
          offline_payment_method?: string | null
          offline_payment_reference?: string | null
          payment_date?: string | null
          payu_mihpayid?: string | null
          payu_payment_mode?: string | null
          payu_status?: string | null
          receipt_delivery_status?: string
          receipt_download_requested_at?: string | null
          receipt_issued_at?: string | null
          receipt_number?: string | null
          status?: string
          txnid?: string
          updated_at?: string
          verification_source?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      donor_pledges: {
        Row: {
          address: string
          admin_note: string | null
          admin_publish_approved: boolean
          created_at: string
          donor_name: string
          email: string | null
          id: string
          message: string | null
          mobile: string
          pledged_amount: number | null
          publish_consent: boolean
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          address: string
          admin_note?: string | null
          admin_publish_approved?: boolean
          created_at?: string
          donor_name: string
          email?: string | null
          id?: string
          message?: string | null
          mobile: string
          pledged_amount?: number | null
          publish_consent?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          address?: string
          admin_note?: string | null
          admin_publish_approved?: boolean
          created_at?: string
          donor_name?: string
          email?: string | null
          id?: string
          message?: string | null
          mobile?: string
          pledged_amount?: number | null
          publish_consent?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: []
      }
      leaderboard_donors: {
        Row: {
          address: string
          created_at: string
          created_by: string | null
          donation_received_status: string
          donor_name: string
          id: string
          mobile: string | null
          received_on: string | null
          received_through: string | null
          reference: string | null
          total: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          created_by?: string | null
          donation_received_status?: string
          donor_name: string
          id?: string
          mobile?: string | null
          received_on?: string | null
          received_through?: string | null
          reference?: string | null
          total: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: string
          created_at?: string
          created_by?: string | null
          donation_received_status?: string
          donor_name?: string
          id?: string
          mobile?: string | null
          received_on?: string | null
          received_through?: string | null
          reference?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      offline_collections: {
        Row: {
          amount: number
          collected_on: string
          created_at: string
          id: string
          interest_id: string
          mode: string
          notes: string | null
          recorded_by: string
          recorded_by_email: string | null
          reference: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          status: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          collected_on: string
          created_at?: string
          id?: string
          interest_id: string
          mode: string
          notes?: string | null
          recorded_by: string
          recorded_by_email?: string | null
          reference?: string | null
          reversal_reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount?: number
          collected_on?: string
          created_at?: string
          id?: string
          interest_id?: string
          mode?: string
          notes?: string | null
          recorded_by?: string
          recorded_by_email?: string | null
          reference?: string | null
          reversal_reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "offline_collections_interest_id_fkey"
            columns: ["interest_id"]
            isOneToOne: false
            referencedRelation: "donation_interests"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_notes: string | null
          created_at: string
          description: string | null
          donor_email: string | null
          donor_name: string
          donor_phone: string
          id: string
          problem_type: string
          receipt_link_created_at: string | null
          receipt_link_revoked_at: string | null
          receipt_token_hash: string | null
          receipt_txnid: string | null
          reference: string | null
          status: string
          ticket_number: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          description?: string | null
          donor_email?: string | null
          donor_name: string
          donor_phone: string
          id?: string
          problem_type: string
          receipt_link_created_at?: string | null
          receipt_link_revoked_at?: string | null
          receipt_token_hash?: string | null
          receipt_txnid?: string | null
          reference?: string | null
          status?: string
          ticket_number?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          description?: string | null
          donor_email?: string | null
          donor_name?: string
          donor_phone?: string
          id?: string
          problem_type?: string
          receipt_link_created_at?: string | null
          receipt_link_revoked_at?: string | null
          receipt_token_hash?: string | null
          receipt_txnid?: string | null
          reference?: string | null
          status?: string
          ticket_number?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      donation_leaderboard_public: {
        Row: {
          address: string | null
          created_at: string | null
          donor_name: string | null
          total: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string | null
          donor_name?: string | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          donor_name?: string | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_leaderboard_donation: {
        Args: { _amount: number; _donor_id: string }
        Returns: {
          address: string
          created_at: string
          donor_name: string
          id: string
          mobile: string
          total: number
          updated_at: string
        }[]
      }
      claim_initial_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      issue_donation_receipt: { Args: { _txnid: string }; Returns: string }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
