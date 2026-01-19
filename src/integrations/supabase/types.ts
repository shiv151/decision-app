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
      api_request_params: {
        Row: {
          api_id: string
          created_at: string
          id: string
          is_active: boolean | null
          param_data_type: Database["public"]["Enums"]["param_data_type"] | null
          param_id: string
          param_max_len: number | null
          param_min_len: number | null
          parameter_label: string | null
          parameter_request_json_path: string | null
          updated_at: string
        }
        Insert: {
          api_id: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          param_data_type?:
            | Database["public"]["Enums"]["param_data_type"]
            | null
          param_id: string
          param_max_len?: number | null
          param_min_len?: number | null
          parameter_label?: string | null
          parameter_request_json_path?: string | null
          updated_at?: string
        }
        Update: {
          api_id?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          param_data_type?:
            | Database["public"]["Enums"]["param_data_type"]
            | null
          param_id?: string
          param_max_len?: number | null
          param_min_len?: number | null
          parameter_label?: string | null
          parameter_request_json_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_request_params_api_id_fkey"
            columns: ["api_id"]
            isOneToOne: false
            referencedRelation: "data_source_api_master"
            referencedColumns: ["api_id"]
          },
        ]
      }
      bank_configuration: {
        Row: {
          bank_address: string | null
          bank_name: string
          created_at: string
          id: string
          logo_url: string | null
          primary_color: string | null
          secondary_color: string | null
          updated_at: string
        }
        Insert: {
          bank_address?: string | null
          bank_name?: string
          created_at?: string
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          updated_at?: string
        }
        Update: {
          bank_address?: string | null
          bank_name?: string
          created_at?: string
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      capture_mode_master: {
        Row: {
          capture_mode_code: string
          capture_mode_id: string
          capture_mode_name: string
          created_at: string
          is_active: boolean | null
          supports_ai_extraction: boolean | null
          supports_multiple_files: boolean | null
        }
        Insert: {
          capture_mode_code: string
          capture_mode_id: string
          capture_mode_name: string
          created_at?: string
          is_active?: boolean | null
          supports_ai_extraction?: boolean | null
          supports_multiple_files?: boolean | null
        }
        Update: {
          capture_mode_code?: string
          capture_mode_id?: string
          capture_mode_name?: string
          created_at?: string
          is_active?: boolean | null
          supports_ai_extraction?: boolean | null
          supports_multiple_files?: boolean | null
        }
        Relationships: []
      }
      case_assessment_versions: {
        Row: {
          assessed_at: string
          assessed_by: string | null
          assessment_type: string
          case_id: string
          case360_data: Json | null
          compliance_score: number | null
          compliance360_data: Json | null
          created_at: string
          final_decision: string | null
          flags_count: number | null
          id: string
          indicator_values_snapshot: Json | null
          rules_passed: number | null
          total_rules: number | null
          version_number: number
        }
        Insert: {
          assessed_at?: string
          assessed_by?: string | null
          assessment_type?: string
          case_id: string
          case360_data?: Json | null
          compliance_score?: number | null
          compliance360_data?: Json | null
          created_at?: string
          final_decision?: string | null
          flags_count?: number | null
          id?: string
          indicator_values_snapshot?: Json | null
          rules_passed?: number | null
          total_rules?: number | null
          version_number?: number
        }
        Update: {
          assessed_at?: string
          assessed_by?: string | null
          assessment_type?: string
          case_id?: string
          case360_data?: Json | null
          compliance_score?: number | null
          compliance360_data?: Json | null
          created_at?: string
          final_decision?: string | null
          flags_count?: number | null
          id?: string
          indicator_values_snapshot?: Json | null
          rules_passed?: number | null
          total_rules?: number | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "case_assessment_versions_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_collaterals: {
        Row: {
          case_id: string
          collateral_id: string | null
          collateral_type: Database["public"]["Enums"]["collateral_type"]
          created_at: string
          id: string
          reference_id: string | null
          reference_name: string
        }
        Insert: {
          case_id: string
          collateral_id?: string | null
          collateral_type?: Database["public"]["Enums"]["collateral_type"]
          created_at?: string
          id?: string
          reference_id?: string | null
          reference_name: string
        }
        Update: {
          case_id?: string
          collateral_id?: string | null
          collateral_type?: Database["public"]["Enums"]["collateral_type"]
          created_at?: string
          id?: string
          reference_id?: string | null
          reference_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_collaterals_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_data_source_instances: {
        Row: {
          case_id: string
          created_at: string
          data_source_id: string
          entity_id: string | null
          id: string
          instance_number: number
          level: string
          status: Database["public"]["Enums"]["data_source_status"]
          updated_at: string
        }
        Insert: {
          case_id: string
          created_at?: string
          data_source_id: string
          entity_id?: string | null
          id?: string
          instance_number?: number
          level: string
          status?: Database["public"]["Enums"]["data_source_status"]
          updated_at?: string
        }
        Update: {
          case_id?: string
          created_at?: string
          data_source_id?: string
          entity_id?: string | null
          id?: string
          instance_number?: number
          level?: string
          status?: Database["public"]["Enums"]["data_source_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_data_source_instances_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_data_source_instances_data_source_id_fkey"
            columns: ["data_source_id"]
            isOneToOne: false
            referencedRelation: "data_source_master"
            referencedColumns: ["source_id"]
          },
        ]
      }
      case_documents: {
        Row: {
          case_id: string
          created_at: string
          doc_mapping_id: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          instance_id: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          case_id: string
          created_at?: string
          doc_mapping_id: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          instance_id: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          case_id?: string
          created_at?: string
          doc_mapping_id?: string
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          instance_id?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "case_documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_documents_doc_mapping_id_fkey"
            columns: ["doc_mapping_id"]
            isOneToOne: false
            referencedRelation: "data_source_doc_mapping"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_documents_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "case_data_source_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      case_indicator_values: {
        Row: {
          case_id: string
          created_at: string
          id: string
          indicator_id: string
          indicator_value: string | null
          instance_id: string
          updated_at: string
        }
        Insert: {
          case_id: string
          created_at?: string
          id?: string
          indicator_id: string
          indicator_value?: string | null
          instance_id: string
          updated_at?: string
        }
        Update: {
          case_id?: string
          created_at?: string
          id?: string
          indicator_id?: string
          indicator_value?: string | null
          instance_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_indicator_values_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_indicator_values_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "case_data_source_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      case_reference_ids: {
        Row: {
          case_id: string
          created_at: string
          id: string
          reference_value: string
        }
        Insert: {
          case_id: string
          created_at?: string
          id?: string
          reference_value: string
        }
        Update: {
          case_id?: string
          created_at?: string
          id?: string
          reference_value?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_reference_ids_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_stakeholders: {
        Row: {
          case_id: string
          created_at: string
          id: string
          reference_id: string | null
          reference_name: string
          role: Database["public"]["Enums"]["stakeholder_role"]
          stakeholder_id: string | null
        }
        Insert: {
          case_id: string
          created_at?: string
          id?: string
          reference_id?: string | null
          reference_name: string
          role?: Database["public"]["Enums"]["stakeholder_role"]
          stakeholder_id?: string | null
        }
        Update: {
          case_id?: string
          created_at?: string
          id?: string
          reference_id?: string | null
          reference_name?: string
          role?: Database["public"]["Enums"]["stakeholder_role"]
          stakeholder_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "case_stakeholders_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          assessed_at: string | null
          case_id: string
          created_at: string
          current_assessment_version: number | null
          final_decision: string | null
          id: string
          ppd_id: string
          reference_name: string | null
          status: Database["public"]["Enums"]["case_status"]
          updated_at: string
        }
        Insert: {
          assessed_at?: string | null
          case_id: string
          created_at?: string
          current_assessment_version?: number | null
          final_decision?: string | null
          id?: string
          ppd_id: string
          reference_name?: string | null
          status?: Database["public"]["Enums"]["case_status"]
          updated_at?: string
        }
        Update: {
          assessed_at?: string | null
          case_id?: string
          created_at?: string
          current_assessment_version?: number | null
          final_decision?: string | null
          id?: string
          ppd_id?: string
          reference_name?: string | null
          status?: Database["public"]["Enums"]["case_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cases_ppd_id_fkey"
            columns: ["ppd_id"]
            isOneToOne: false
            referencedRelation: "product_program_decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      data_source_api_mapping: {
        Row: {
          api_id: string
          created_at: string
          data_source_id: string
          id: string
          is_active: boolean | null
        }
        Insert: {
          api_id: string
          created_at?: string
          data_source_id: string
          id?: string
          is_active?: boolean | null
        }
        Update: {
          api_id?: string
          created_at?: string
          data_source_id?: string
          id?: string
          is_active?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "data_source_api_mapping_api_id_fkey"
            columns: ["api_id"]
            isOneToOne: false
            referencedRelation: "data_source_api_master"
            referencedColumns: ["api_id"]
          },
        ]
      }
      data_source_api_master: {
        Row: {
          api_id: string
          api_name: string
          created_at: string
          is_active: boolean | null
          processor_response_json_indicators: Json | null
          request_json: Json | null
          response_json: Json | null
          updated_at: string
        }
        Insert: {
          api_id: string
          api_name: string
          created_at?: string
          is_active?: boolean | null
          processor_response_json_indicators?: Json | null
          request_json?: Json | null
          response_json?: Json | null
          updated_at?: string
        }
        Update: {
          api_id?: string
          api_name?: string
          created_at?: string
          is_active?: boolean | null
          processor_response_json_indicators?: Json | null
          request_json?: Json | null
          response_json?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      data_source_doc_mapping: {
        Row: {
          created_at: string
          data_source_id: string
          document_name: string
          file_types_allowed: Json | null
          id: string
          is_active: boolean | null
          max_file_count: number | null
          max_size_mb: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_source_id: string
          document_name: string
          file_types_allowed?: Json | null
          id?: string
          is_active?: boolean | null
          max_file_count?: number | null
          max_size_mb?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_source_id?: string
          document_name?: string
          file_types_allowed?: Json | null
          id?: string
          is_active?: boolean | null
          max_file_count?: number | null
          max_size_mb?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      data_source_master: {
        Row: {
          created_at: string
          data_source_group: string
          entity_type: Database["public"]["Enums"]["entity_type"] | null
          is_periodic: boolean | null
          level: Database["public"]["Enums"]["data_source_level"]
          max_instances: number | null
          min_instances: number | null
          multiple_instance: boolean | null
          period: string | null
          source_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_source_group: string
          entity_type?: Database["public"]["Enums"]["entity_type"] | null
          is_periodic?: boolean | null
          level: Database["public"]["Enums"]["data_source_level"]
          max_instances?: number | null
          min_instances?: number | null
          multiple_instance?: boolean | null
          period?: string | null
          source_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_source_group?: string
          entity_type?: Database["public"]["Enums"]["entity_type"] | null
          is_periodic?: boolean | null
          level?: Database["public"]["Enums"]["data_source_level"]
          max_instances?: number | null
          min_instances?: number | null
          multiple_instance?: boolean | null
          period?: string | null
          source_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      ds_capture_mode_mapping: {
        Row: {
          api_version: string | null
          capture_mode_id: string
          created_at: string
          data_source_id: string
          ds_capture_mode_map_id: string
          is_active: boolean | null
          is_default: boolean | null
          mandatory_flag: boolean | null
          max_files_allowed: number | null
        }
        Insert: {
          api_version?: string | null
          capture_mode_id: string
          created_at?: string
          data_source_id: string
          ds_capture_mode_map_id: string
          is_active?: boolean | null
          is_default?: boolean | null
          mandatory_flag?: boolean | null
          max_files_allowed?: number | null
        }
        Update: {
          api_version?: string | null
          capture_mode_id?: string
          created_at?: string
          data_source_id?: string
          ds_capture_mode_map_id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          mandatory_flag?: boolean | null
          max_files_allowed?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ds_capture_mode_mapping_capture_mode_id_fkey"
            columns: ["capture_mode_id"]
            isOneToOne: false
            referencedRelation: "capture_mode_master"
            referencedColumns: ["capture_mode_id"]
          },
          {
            foreignKeyName: "ds_capture_mode_mapping_data_source_id_fkey"
            columns: ["data_source_id"]
            isOneToOne: false
            referencedRelation: "data_source_master"
            referencedColumns: ["source_id"]
          },
        ]
      }
      indicator_change_log: {
        Row: {
          case_id: string
          changed_at: string
          changed_by: string | null
          id: string
          indicator_id: string
          instance_id: string
          new_value: string | null
          old_value: string | null
        }
        Insert: {
          case_id: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          indicator_id: string
          instance_id: string
          new_value?: string | null
          old_value?: string | null
        }
        Update: {
          case_id?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          indicator_id?: string
          instance_id?: string
          new_value?: string | null
          old_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "indicator_change_log_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      indicator_master: {
        Row: {
          created_at: string
          data_source_id: string | null
          data_type: string | null
          derivation_logic: string | null
          derivation_type: string | null
          enum_data: Json | null
          indicator_category: string | null
          indicator_code: string
          indicator_id: string
          indicator_name: string
          indicator_type: string | null
          is_active: boolean | null
          max_value: number | null
          min_value: number | null
          old_data_source_id: string | null
          unit: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_source_id?: string | null
          data_type?: string | null
          derivation_logic?: string | null
          derivation_type?: string | null
          enum_data?: Json | null
          indicator_category?: string | null
          indicator_code: string
          indicator_id: string
          indicator_name: string
          indicator_type?: string | null
          is_active?: boolean | null
          max_value?: number | null
          min_value?: number | null
          old_data_source_id?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_source_id?: string | null
          data_type?: string | null
          derivation_logic?: string | null
          derivation_type?: string | null
          enum_data?: Json | null
          indicator_category?: string | null
          indicator_code?: string
          indicator_id?: string
          indicator_name?: string
          indicator_type?: string | null
          is_active?: boolean | null
          max_value?: number | null
          min_value?: number | null
          old_data_source_id?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicator_master_data_source_id_fkey"
            columns: ["data_source_id"]
            isOneToOne: false
            referencedRelation: "data_source_master"
            referencedColumns: ["source_id"]
          },
        ]
      }
      module_permissions: {
        Row: {
          can_access: boolean
          created_at: string
          id: string
          module_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          can_access?: boolean
          created_at?: string
          id?: string
          module_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          can_access?: boolean
          created_at?: string
          id?: string
          module_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      policy_indicator_map: {
        Row: {
          created_at: string
          failure_reason_code: string | null
          failure_reason_text: string | null
          indicator_id: string | null
          is_active: boolean | null
          policy_id: string
          policy_indicator_map_id: string
          rule_operator: string | null
          rule_value: string | null
          rule_weight: number | null
          sequence_order: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          failure_reason_code?: string | null
          failure_reason_text?: string | null
          indicator_id?: string | null
          is_active?: boolean | null
          policy_id: string
          policy_indicator_map_id: string
          rule_operator?: string | null
          rule_value?: string | null
          rule_weight?: number | null
          sequence_order?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          failure_reason_code?: string | null
          failure_reason_text?: string | null
          indicator_id?: string | null
          is_active?: boolean | null
          policy_id?: string
          policy_indicator_map_id?: string
          rule_operator?: string | null
          rule_value?: string | null
          rule_weight?: number | null
          sequence_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "policy_indicator_map_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "policy_master"
            referencedColumns: ["policy_id"]
          },
        ]
      }
      policy_master: {
        Row: {
          created_at: string
          decision_outcome_type: string | null
          description: string | null
          effective_from: string | null
          effective_to: string | null
          is_active: boolean | null
          override_allowed: boolean | null
          policy_code: string
          policy_dimension: string | null
          policy_id: string
          policy_name: string
          policy_type: string | null
          status: string | null
          updated_at: string
          version: string | null
        }
        Insert: {
          created_at?: string
          decision_outcome_type?: string | null
          description?: string | null
          effective_from?: string | null
          effective_to?: string | null
          is_active?: boolean | null
          override_allowed?: boolean | null
          policy_code: string
          policy_dimension?: string | null
          policy_id: string
          policy_name: string
          policy_type?: string | null
          status?: string | null
          updated_at?: string
          version?: string | null
        }
        Update: {
          created_at?: string
          decision_outcome_type?: string | null
          description?: string | null
          effective_from?: string | null
          effective_to?: string | null
          is_active?: boolean | null
          override_allowed?: boolean | null
          policy_code?: string
          policy_dimension?: string | null
          policy_id?: string
          policy_name?: string
          policy_type?: string | null
          status?: string | null
          updated_at?: string
          version?: string | null
        }
        Relationships: []
      }
      ppd_data_sources: {
        Row: {
          created_at: string
          data_source_id: string
          id: string
          ppd_id: string
        }
        Insert: {
          created_at?: string
          data_source_id: string
          id?: string
          ppd_id: string
        }
        Update: {
          created_at?: string
          data_source_id?: string
          id?: string
          ppd_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ppd_data_sources_data_source_id_fkey"
            columns: ["data_source_id"]
            isOneToOne: false
            referencedRelation: "data_source_master"
            referencedColumns: ["source_id"]
          },
          {
            foreignKeyName: "ppd_data_sources_ppd_id_fkey"
            columns: ["ppd_id"]
            isOneToOne: false
            referencedRelation: "product_program_decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      ppd_policies: {
        Row: {
          created_at: string
          id: string
          policy_category: string
          policy_description: string | null
          policy_name: string
          ppd_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          policy_category: string
          policy_description?: string | null
          policy_name: string
          ppd_id: string
        }
        Update: {
          created_at?: string
          id?: string
          policy_category?: string
          policy_description?: string | null
          policy_name?: string
          ppd_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ppd_policies_ppd_id_fkey"
            columns: ["ppd_id"]
            isOneToOne: false
            referencedRelation: "product_program_decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      ppd_reviews: {
        Row: {
          action: string
          comments: string | null
          created_at: string
          id: string
          ppd_id: string
          reviewed_by: string | null
        }
        Insert: {
          action: string
          comments?: string | null
          created_at?: string
          id?: string
          ppd_id: string
          reviewed_by?: string | null
        }
        Update: {
          action?: string
          comments?: string | null
          created_at?: string
          id?: string
          ppd_id?: string
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ppd_reviews_ppd_id_fkey"
            columns: ["ppd_id"]
            isOneToOne: false
            referencedRelation: "product_program_decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      product_master: {
        Row: {
          active_flag: boolean
          collateral_type: string | null
          created_at: string
          currency: string
          description: string | null
          max_amount: number | null
          max_interest_rate_pct: number | null
          max_tenure_months: number | null
          min_amount: number | null
          min_interest_rate_pct: number | null
          min_tenure_months: number | null
          product_code: string
          product_id: string
          product_name: string
          product_type: string
          secured_flag: boolean
          segment: string
          updated_at: string
        }
        Insert: {
          active_flag?: boolean
          collateral_type?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          max_amount?: number | null
          max_interest_rate_pct?: number | null
          max_tenure_months?: number | null
          min_amount?: number | null
          min_interest_rate_pct?: number | null
          min_tenure_months?: number | null
          product_code: string
          product_id: string
          product_name: string
          product_type: string
          secured_flag?: boolean
          segment: string
          updated_at?: string
        }
        Update: {
          active_flag?: boolean
          collateral_type?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          max_amount?: number | null
          max_interest_rate_pct?: number | null
          max_tenure_months?: number | null
          min_amount?: number | null
          min_interest_rate_pct?: number | null
          min_tenure_months?: number | null
          product_code?: string
          product_id?: string
          product_name?: string
          product_type?: string
          secured_flag?: boolean
          segment?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_program_decisions: {
        Row: {
          allow_multiple_collaterals: boolean
          allow_multiple_stakeholders: boolean
          change_summary: string | null
          change_type: string | null
          collateral_required: boolean
          created_at: string
          custom_product_name: string | null
          custom_program_name: string | null
          decision_type: Database["public"]["Enums"]["decision_type"]
          description: string | null
          id: string
          max_collaterals: number | null
          max_stakeholders: number | null
          name: string
          ppd_code: string | null
          previous_snapshot: Json | null
          product_id: string | null
          program_id: string | null
          status: Database["public"]["Enums"]["ppd_status"]
          submitted_at: string | null
          submitted_by: string | null
          updated_at: string
        }
        Insert: {
          allow_multiple_collaterals?: boolean
          allow_multiple_stakeholders?: boolean
          change_summary?: string | null
          change_type?: string | null
          collateral_required?: boolean
          created_at?: string
          custom_product_name?: string | null
          custom_program_name?: string | null
          decision_type?: Database["public"]["Enums"]["decision_type"]
          description?: string | null
          id?: string
          max_collaterals?: number | null
          max_stakeholders?: number | null
          name: string
          ppd_code?: string | null
          previous_snapshot?: Json | null
          product_id?: string | null
          program_id?: string | null
          status?: Database["public"]["Enums"]["ppd_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string
        }
        Update: {
          allow_multiple_collaterals?: boolean
          allow_multiple_stakeholders?: boolean
          change_summary?: string | null
          change_type?: string | null
          collateral_required?: boolean
          created_at?: string
          custom_product_name?: string | null
          custom_program_name?: string | null
          decision_type?: Database["public"]["Enums"]["decision_type"]
          description?: string | null
          id?: string
          max_collaterals?: number | null
          max_stakeholders?: number | null
          name?: string
          ppd_code?: string | null
          previous_snapshot?: Json | null
          product_id?: string | null
          program_id?: string | null
          status?: Database["public"]["Enums"]["ppd_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_program_decisions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_master"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_program_decisions_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "program_master"
            referencedColumns: ["program_id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      program_master: {
        Row: {
          active_flag: boolean
          assessment_method: string | null
          banking_mode: string | null
          channels_supported: string[] | null
          created_at: string
          decision_scope: string | null
          description: string | null
          foir_cap_pct: number | null
          gst_required_flag: boolean
          is_default_flag: boolean
          ltv_cap_pct: number | null
          min_bureau_score: number | null
          primary_data_sources: string[] | null
          product_id: string
          program_code: string
          program_id: string
          program_name: string
          risk_tier: string | null
          updated_at: string
        }
        Insert: {
          active_flag?: boolean
          assessment_method?: string | null
          banking_mode?: string | null
          channels_supported?: string[] | null
          created_at?: string
          decision_scope?: string | null
          description?: string | null
          foir_cap_pct?: number | null
          gst_required_flag?: boolean
          is_default_flag?: boolean
          ltv_cap_pct?: number | null
          min_bureau_score?: number | null
          primary_data_sources?: string[] | null
          product_id: string
          program_code: string
          program_id: string
          program_name: string
          risk_tier?: string | null
          updated_at?: string
        }
        Update: {
          active_flag?: boolean
          assessment_method?: string | null
          banking_mode?: string | null
          channels_supported?: string[] | null
          created_at?: string
          decision_scope?: string | null
          description?: string | null
          foir_cap_pct?: number | null
          gst_required_flag?: boolean
          is_default_flag?: boolean
          ltv_cap_pct?: number | null
          min_bureau_score?: number | null
          primary_data_sources?: string[] | null
          product_id?: string
          program_code?: string
          program_id?: string
          program_name?: string
          risk_tier?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_master_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_master"
            referencedColumns: ["product_id"]
          },
        ]
      }
      rule_master: {
        Row: {
          created_at: string
          flag_code: string | null
          indicator_id: string | null
          is_active: boolean | null
          operator: string | null
          rule_id: string
          rule_name: string
          rule_pack_id: string
          sequence: number | null
          threshold_lookup: string | null
          threshold_value: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          flag_code?: string | null
          indicator_id?: string | null
          is_active?: boolean | null
          operator?: string | null
          rule_id: string
          rule_name: string
          rule_pack_id: string
          sequence?: number | null
          threshold_lookup?: string | null
          threshold_value?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          flag_code?: string | null
          indicator_id?: string | null
          is_active?: boolean | null
          operator?: string | null
          rule_id?: string
          rule_name?: string
          rule_pack_id?: string
          sequence?: number | null
          threshold_lookup?: string | null
          threshold_value?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rule_master_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "indicator_master"
            referencedColumns: ["indicator_id"]
          },
        ]
      }
      user_product_access: {
        Row: {
          can_access: boolean
          created_at: string
          id: string
          product_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          can_access?: boolean
          created_at?: string
          id?: string
          product_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          can_access?: boolean
          created_at?: string
          id?: string
          product_id?: string
          updated_at?: string
          user_id?: string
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
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
      [_ in never]: never
    }
    Functions: {
      can_access_module: {
        Args: { _module_name: string; _user_id: string }
        Returns: boolean
      }
      can_access_product: {
        Args: { _product_id: string; _user_id: string }
        Returns: boolean
      }
      get_accessible_products: { Args: { _user_id: string }; Returns: string[] }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "user"
      case_status: "draft" | "in_progress" | "completed" | "cancelled"
      collateral_type:
        | "immovable_property"
        | "machinery"
        | "equipment"
        | "stock"
        | "movable_property"
        | "gold"
        | "others"
      data_source_level: "Case" | "Co-Applicant" | "Collateral"
      data_source_status:
        | "pending"
        | "input_complete"
        | "processing"
        | "processed"
        | "failed"
        | "not_applicable"
      decision_type: "ftr" | "ipa" | "approval" | "other"
      entity_type: "Individual" | "Entity" | "Both"
      param_data_type: "Number" | "Text" | "Date" | "Time" | "DateTime"
      ppd_status:
        | "draft"
        | "active"
        | "archived"
        | "pending_review"
        | "approved"
      stakeholder_role:
        | "applicant"
        | "co_applicant"
        | "operational_contact"
        | "others"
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
      app_role: ["super_admin", "admin", "user"],
      case_status: ["draft", "in_progress", "completed", "cancelled"],
      collateral_type: [
        "immovable_property",
        "machinery",
        "equipment",
        "stock",
        "movable_property",
        "gold",
        "others",
      ],
      data_source_level: ["Case", "Co-Applicant", "Collateral"],
      data_source_status: [
        "pending",
        "input_complete",
        "processing",
        "processed",
        "failed",
        "not_applicable",
      ],
      decision_type: ["ftr", "ipa", "approval", "other"],
      entity_type: ["Individual", "Entity", "Both"],
      param_data_type: ["Number", "Text", "Date", "Time", "DateTime"],
      ppd_status: ["draft", "active", "archived", "pending_review", "approved"],
      stakeholder_role: [
        "applicant",
        "co_applicant",
        "operational_contact",
        "others",
      ],
    },
  },
} as const
