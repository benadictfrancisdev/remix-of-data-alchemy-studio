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
      agent_jobs: {
        Row: {
          analysis_config: NonNullable<Json>
          created_at: string
          dataset_config: NonNullable<Json>
          dataset_source: string
          id: string
          is_active: boolean
          last_error: string | null
          last_run_at: string | null
          last_status: string
          name: string
          next_run_at: string | null
          retry_count: number
          schedule_interval_hours: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_config?: NonNullable<Json>
          created_at?: string
          dataset_config?: NonNullable<Json>
          dataset_source?: string
          id?: string
          is_active?: boolean
          last_error?: string | null
          last_run_at?: string | null
          last_status?: string
          name: string
          next_run_at?: string | null
          retry_count?: number
          schedule_interval_hours?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_config?: NonNullable<Json>
          created_at?: string
          dataset_config?: NonNullable<Json>
          dataset_source?: string
          id?: string
          is_active?: boolean
          last_error?: string | null
          last_run_at?: string | null
          last_status?: string
          name?: string
          next_run_at?: string | null
          retry_count?: number
          schedule_interval_hours?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_reports: {
        Row: {
          ai_narrative: string | null
          anomalies: Json | null
          confidence_score: number | null
          cost_inr: number | null
          created_at: string
          forecasts: Json | null
          id: string
          insights: Json | null
          job_id: string
          tokens_used: number | null
          user_id: string
          visualisation_config: Json | null
        }
        ComputedFields: never
        Insert: {
          ai_narrative?: string | null
          anomalies?: Json | null
          confidence_score?: number | null
          cost_inr?: number | null
          created_at?: string
          forecasts?: Json | null
          id?: string
          insights?: Json | null
          job_id: string
          tokens_used?: number | null
          user_id: string
          visualisation_config?: Json | null
        }
        Update: {
          ai_narrative?: string | null
          anomalies?: Json | null
          confidence_score?: number | null
          cost_inr?: number | null
          created_at?: string
          forecasts?: Json | null
          id?: string
          insights?: Json | null
          job_id?: string
          tokens_used?: number | null
          user_id?: string
          visualisation_config?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_reports_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "agent_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_run_logs: {
        Row: {
          created_at: string
          duration_ms: number | null
          id: string
          job_id: string
          message: string | null
          status: string
          step: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_ms?: number | null
          id?: string
          job_id: string
          message?: string | null
          status?: string
          step: string
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          id?: string
          job_id?: string
          message?: string | null
          status?: string
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_run_logs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "agent_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_rate_limit: {
        Row: {
          created_at: string
          id: string
          identity_hash: string
          request_count: number
          scope: string
          updated_at: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          identity_hash: string
          request_count?: number
          scope: string
          updated_at?: string
          window_start: string
        }
        Update: {
          created_at?: string
          id?: string
          identity_hash?: string
          request_count?: number
          scope?: string
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      ai_response_cache: {
        Row: {
          action: string
          cache_key: string
          created_at: string
          expires_at: string
          hit_count: number
          id: string
          model_used: string | null
          response: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          cache_key: string
          created_at?: string
          expires_at?: string
          hit_count?: number
          id?: string
          model_used?: string | null
          response: NonNullable<Json>
        }
        Update: {
          action?: string
          cache_key?: string
          created_at?: string
          expires_at?: string
          hit_count?: number
          id?: string
          model_used?: string | null
          response?: NonNullable<Json>
        }
        Relationships: []
      }
      analyses: {
        Row: {
          analysis_type: string
          created_at: string
          dataset_id: string
          id: string
          insights: Json | null
          recommendations: Json | null
          statistics: Json | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_type: string
          created_at?: string
          dataset_id: string
          id?: string
          insights?: Json | null
          recommendations?: Json | null
          statistics?: Json | null
          summary?: string | null
        }
        Update: {
          analysis_type?: string
          created_at?: string
          dataset_id?: string
          id?: string
          insights?: Json | null
          recommendations?: Json | null
          statistics?: Json | null
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analyses_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "datasets"
            referencedColumns: ["id"]
          },
        ]
      }
      api_usage: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          request_count: number
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          request_count?: number
          user_id: string
          window_start?: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          request_count?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      automation_actions: {
        Row: {
          action_config: NonNullable<Json>
          action_type: string
          created_at: string
          dataset_name: string | null
          id: string
          is_active: boolean | null
          last_triggered_at: string | null
          trigger_condition: NonNullable<Json>
          trigger_count: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_config: NonNullable<Json>
          action_type: string
          created_at?: string
          dataset_name?: string | null
          id?: string
          is_active?: boolean | null
          last_triggered_at?: string | null
          trigger_condition: NonNullable<Json>
          trigger_count?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          action_config?: NonNullable<Json>
          action_type?: string
          created_at?: string
          dataset_name?: string | null
          id?: string
          is_active?: boolean | null
          last_triggered_at?: string | null
          trigger_condition?: NonNullable<Json>
          trigger_count?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      business_context_memory: {
        Row: {
          content: NonNullable<Json>
          context_type: string
          created_at: string
          dataset_name: string | null
          expires_at: string | null
          id: string
          importance: string | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          context_type: string
          created_at?: string
          dataset_name?: string | null
          expires_at?: string | null
          id?: string
          importance?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: NonNullable<Json>
          context_type?: string
          created_at?: string
          dataset_name?: string | null
          expires_at?: string | null
          id?: string
          importance?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          chart_suggestion: Json | null
          content: string
          created_at: string
          id: string
          role: string
          sentiment: Json | null
          session_id: string
          suggestions: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chart_suggestion?: Json | null
          content: string
          created_at?: string
          id?: string
          role: string
          sentiment?: Json | null
          session_id: string
          suggestions?: string[] | null
          user_id: string
        }
        Update: {
          chart_suggestion?: Json | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          sentiment?: Json | null
          session_id?: string
          suggestions?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "conversation_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_sessions: {
        Row: {
          created_at: string
          dataset_name: string
          id: string
          is_active: boolean
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dataset_name: string
          id?: string
          is_active?: boolean
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dataset_name?: string
          id?: string
          is_active?: boolean
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_topups: {
        Row: {
          credits: number
          id: string
          is_active: boolean
          name: string
          price_usd: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          credits: number
          id?: string
          is_active?: boolean
          name: string
          price_usd: number
          slug: string
        }
        Update: {
          credits?: number
          id?: string
          is_active?: boolean
          name?: string
          price_usd?: number
          slug?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          action: string
          amount: number
          created_at: string
          feature: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          amount: number
          created_at?: string
          feature?: string | null
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          amount?: number
          created_at?: string
          feature?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      dashboard_collaborators: {
        Row: {
          created_at: string
          dashboard_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dashboard_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          dashboard_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_collaborators_dashboard_id_fkey"
            columns: ["dashboard_id"]
            isOneToOne: false
            referencedRelation: "dashboards"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboards: {
        Row: {
          calculated_fields: NonNullable<Json>
          created_at: string
          dataset_id: string | null
          description: string | null
          filters: NonNullable<Json>
          id: string
          is_template: boolean
          layout: NonNullable<Json>
          name: string
          theme: NonNullable<Json>
          tiles: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calculated_fields?: NonNullable<Json>
          created_at?: string
          dataset_id?: string | null
          description?: string | null
          filters?: NonNullable<Json>
          id?: string
          is_template?: boolean
          layout?: NonNullable<Json>
          name: string
          theme?: NonNullable<Json>
          tiles?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          calculated_fields?: NonNullable<Json>
          created_at?: string
          dataset_id?: string | null
          description?: string | null
          filters?: NonNullable<Json>
          id?: string
          is_template?: boolean
          layout?: NonNullable<Json>
          name?: string
          theme?: NonNullable<Json>
          tiles?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      data_chats: {
        Row: {
          content: string
          created_at: string
          dataset_id: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          dataset_id: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          created_at?: string
          dataset_id?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_chats_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "datasets"
            referencedColumns: ["id"]
          },
        ]
      }
      database_connections: {
        Row: {
          connection_status: string | null
          created_at: string
          database_name: string
          db_type: string
          encrypted_password: string
          host: string
          id: string
          is_active: boolean
          last_connected_at: string | null
          name: string
          port: number
          ssl_enabled: boolean
          updated_at: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          connection_status?: string | null
          created_at?: string
          database_name: string
          db_type: string
          encrypted_password: string
          host: string
          id?: string
          is_active?: boolean
          last_connected_at?: string | null
          name: string
          port: number
          ssl_enabled?: boolean
          updated_at?: string
          user_id: string
          username: string
        }
        Update: {
          connection_status?: string | null
          created_at?: string
          database_name?: string
          db_type?: string
          encrypted_password?: string
          host?: string
          id?: string
          is_active?: boolean
          last_connected_at?: string | null
          name?: string
          port?: number
          ssl_enabled?: boolean
          updated_at?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      datasets: {
        Row: {
          cleaned_data: Json | null
          column_count: number | null
          columns: Json | null
          created_at: string
          file_size: number | null
          id: string
          name: string
          original_filename: string
          raw_data: Json | null
          row_count: number | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cleaned_data?: Json | null
          column_count?: number | null
          columns?: Json | null
          created_at?: string
          file_size?: number | null
          id?: string
          name: string
          original_filename: string
          raw_data?: Json | null
          row_count?: number | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cleaned_data?: Json | null
          column_count?: number | null
          columns?: Json | null
          created_at?: string
          file_size?: number | null
          id?: string
          name?: string
          original_filename?: string
          raw_data?: Json | null
          row_count?: number | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      decision_log: {
        Row: {
          actual_outcome: string | null
          created_at: string | null
          dataset_name: string | null
          decision: string
          expected_outcome: string | null
          id: string
          reasoning: string | null
          resolved_at: string | null
          status: string | null
          tile_id: string | null
          tile_title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_outcome?: string | null
          created_at?: string | null
          dataset_name?: string | null
          decision: string
          expected_outcome?: string | null
          id?: string
          reasoning?: string | null
          resolved_at?: string | null
          status?: string | null
          tile_id?: string | null
          tile_title?: string | null
          user_id: string
        }
        Update: {
          actual_outcome?: string | null
          created_at?: string | null
          dataset_name?: string | null
          decision?: string
          expected_outcome?: string | null
          id?: string
          reasoning?: string | null
          resolved_at?: string | null
          status?: string | null
          tile_id?: string | null
          tile_title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      entities: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          display_name: string | null
          entity_type: string
          external_id: string | null
          id: string
          org_id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          display_name?: string | null
          entity_type: string
          external_id?: string | null
          id?: string
          org_id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          display_name?: string | null
          entity_type?: string
          external_id?: string | null
          id?: string
          org_id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "entities_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entities_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      event_alerts: {
        Row: {
          channels: NonNullable<Json>
          created_at: string
          enabled: boolean
          id: string
          last_triggered_at: string | null
          name: string
          org_id: string
          query: NonNullable<Json>
          tenant_id: string
          threshold: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channels?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          last_triggered_at?: string | null
          name: string
          org_id: string
          query?: NonNullable<Json>
          tenant_id: string
          threshold?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          channels?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          last_triggered_at?: string | null
          name?: string
          org_id?: string
          query?: NonNullable<Json>
          tenant_id?: string
          threshold?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_alerts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_alerts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      event_audit_log: {
        Row: {
          action: string
          actor: string
          at: string
          diff: NonNullable<Json>
          id: string
          org_id: string | null
          target_id: string | null
          target_type: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor: string
          at?: string
          diff?: NonNullable<Json>
          id?: string
          org_id?: string | null
          target_id?: string | null
          target_type: string
          tenant_id: string
        }
        Update: {
          action?: string
          actor?: string
          at?: string
          diff?: NonNullable<Json>
          id?: string
          org_id?: string | null
          target_id?: string | null
          target_type?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_audit_log_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      event_relations: {
        Row: {
          from_event: string
          id: string
          relation: string
          to_event: string
        }
        ComputedFields: never
        Insert: {
          from_event: string
          id?: string
          relation: string
          to_event: string
        }
        Update: {
          from_event?: string
          id?: string
          relation?: string
          to_event?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_relations_from_event_fkey"
            columns: ["from_event"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_relations_to_event_fkey"
            columns: ["to_event"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_saved_views: {
        Row: {
          columns: NonNullable<Json>
          created_at: string
          filters: NonNullable<Json>
          id: string
          is_shared: boolean
          name: string
          org_id: string | null
          scope: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          columns?: NonNullable<Json>
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          is_shared?: boolean
          name: string
          org_id?: string | null
          scope?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          columns?: NonNullable<Json>
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          is_shared?: boolean
          name?: string
          org_id?: string | null
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_saved_views_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tags: {
        Row: {
          event_id: string
          id: string
          tag: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          tag: string
        }
        Update: {
          event_id?: string
          id?: string
          tag?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tags_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_types: {
        Row: {
          category: string | null
          created_at: string
          display_name: string
          id: string
          key: string
          schema: NonNullable<Json>
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          display_name: string
          id?: string
          key: string
          schema?: NonNullable<Json>
          tenant_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          display_name?: string
          id?: string
          key?: string
          schema?: NonNullable<Json>
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          actor: NonNullable<Json>
          business_context: NonNullable<Json>
          confidence: number | null
          correlation_id: string | null
          entity_id: string | null
          event_type_id: string | null
          event_type_key: string
          id: string
          ingested_at: string
          metadata: NonNullable<Json>
          occurred_at: string
          org_id: string
          parent_event_id: string | null
          payload_hash: string | null
          processing_time_ms: number | null
          severity: Database["public"]["Enums"]["event_severity"]
          source_id: string | null
          status: Database["public"]["Enums"]["event_status"]
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: NonNullable<Json>
          business_context?: NonNullable<Json>
          confidence?: number | null
          correlation_id?: string | null
          entity_id?: string | null
          event_type_id?: string | null
          event_type_key: string
          id?: string
          ingested_at?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          org_id: string
          parent_event_id?: string | null
          payload_hash?: string | null
          processing_time_ms?: number | null
          severity?: Database["public"]["Enums"]["event_severity"]
          source_id?: string | null
          status?: Database["public"]["Enums"]["event_status"]
          tenant_id: string
        }
        Update: {
          actor?: NonNullable<Json>
          business_context?: NonNullable<Json>
          confidence?: number | null
          correlation_id?: string | null
          entity_id?: string | null
          event_type_id?: string | null
          event_type_key?: string
          id?: string
          ingested_at?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          org_id?: string
          parent_event_id?: string | null
          payload_hash?: string | null
          processing_time_ms?: number | null
          severity?: Database["public"]["Enums"]["event_severity"]
          source_id?: string | null
          status?: Database["public"]["Enums"]["event_status"]
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_event_type_id_fkey"
            columns: ["event_type_id"]
            isOneToOne: false
            referencedRelation: "event_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "source_systems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_history: {
        Row: {
          created_at: string
          dataset_name: string | null
          feature: string
          id: string
          input_summary: NonNullable<Json>
          output: NonNullable<Json>
          pinned: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dataset_name?: string | null
          feature: string
          id?: string
          input_summary?: NonNullable<Json>
          output: NonNullable<Json>
          pinned?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dataset_name?: string | null
          feature?: string
          id?: string
          input_summary?: NonNullable<Json>
          output?: NonNullable<Json>
          pinned?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      forecasts: {
        Row: {
          ai_narrative: string | null
          ai_recommendations: Json | null
          anomalies_detected: Json | null
          change_percent: number | null
          confidence_intervals: NonNullable<Json>
          confidence_score: number
          cost_inr: number | null
          created_at: string
          current_value: number | null
          dataset_name: string
          decomposition: Json | null
          forecast_horizon: string
          id: string
          method: string
          patterns: Json | null
          predicted_values: NonNullable<Json>
          target_column: string
          tokens_used: number | null
          trend: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_narrative?: string | null
          ai_recommendations?: Json | null
          anomalies_detected?: Json | null
          change_percent?: number | null
          confidence_intervals?: NonNullable<Json>
          confidence_score?: number
          cost_inr?: number | null
          created_at?: string
          current_value?: number | null
          dataset_name: string
          decomposition?: Json | null
          forecast_horizon?: string
          id?: string
          method?: string
          patterns?: Json | null
          predicted_values?: NonNullable<Json>
          target_column: string
          tokens_used?: number | null
          trend?: string
          user_id: string
        }
        Update: {
          ai_narrative?: string | null
          ai_recommendations?: Json | null
          anomalies_detected?: Json | null
          change_percent?: number | null
          confidence_intervals?: NonNullable<Json>
          confidence_score?: number
          cost_inr?: number | null
          created_at?: string
          current_value?: number | null
          dataset_name?: string
          decomposition?: Json | null
          forecast_horizon?: string
          id?: string
          method?: string
          patterns?: Json | null
          predicted_values?: NonNullable<Json>
          target_column?: string
          tokens_used?: number | null
          trend?: string
          user_id?: string
        }
        Relationships: []
      }
      job_history: {
        Row: {
          completed_at: string | null
          error_message: string | null
          execution_time_ms: number | null
          id: string
          job_id: string
          records_synced: number | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          error_message?: string | null
          execution_time_ms?: number | null
          id?: string
          job_id: string
          records_synced?: number | null
          started_at?: string
          status: string
        }
        Update: {
          completed_at?: string | null
          error_message?: string | null
          execution_time_ms?: number | null
          id?: string
          job_id?: string
          records_synced?: number | null
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_history_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "scheduled_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      live_connector_runs: {
        Row: {
          connector_id: string
          created_at: string
          duration_ms: number | null
          error: string | null
          id: string
          row_count: number | null
          status: string
          triggered_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connector_id: string
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          row_count?: number | null
          status: string
          triggered_by?: string | null
          user_id: string
        }
        Update: {
          connector_id?: string
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          row_count?: number | null
          status?: string
          triggered_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_connector_runs_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "live_connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      live_connectors: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          dataset_id: string | null
          encrypted_secrets: string | null
          id: string
          is_active: boolean
          last_error: string | null
          last_row_count: number | null
          last_run_at: string | null
          last_status: string
          name: string
          next_run_at: string | null
          schedule: string
          source_type: string
          updated_at: string
          user_id: string
          webhook_token: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          dataset_id?: string | null
          encrypted_secrets?: string | null
          id?: string
          is_active?: boolean
          last_error?: string | null
          last_row_count?: number | null
          last_run_at?: string | null
          last_status?: string
          name: string
          next_run_at?: string | null
          schedule?: string
          source_type: string
          updated_at?: string
          user_id: string
          webhook_token?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          dataset_id?: string | null
          encrypted_secrets?: string | null
          id?: string
          is_active?: boolean
          last_error?: string | null
          last_row_count?: number | null
          last_run_at?: string | null
          last_status?: string
          name?: string
          next_run_at?: string | null
          schedule?: string
          source_type?: string
          updated_at?: string
          user_id?: string
          webhook_token?: string | null
        }
        Relationships: []
      }
      org_members: {
        Row: {
          created_at: string
          id: string
          org_id: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          settings: NonNullable<Json>
          slug: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          settings?: NonNullable<Json>
          slug: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          settings?: NonNullable<Json>
          slug?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_inr: number
          created_at: string
          id: string
          metadata: Json | null
          razorpay_order_id: string
          razorpay_payment_id: string | null
          status: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          created_at?: string
          id?: string
          metadata?: Json | null
          razorpay_order_id: string
          razorpay_payment_id?: string | null
          status?: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          amount_inr?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          razorpay_order_id?: string
          razorpay_payment_id?: string | null
          status?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          id: string
          max_dashboards: number | null
          max_datasets: number | null
          max_rows: number | null
          max_share_links: number | null
          monthly_ai_credits: number
          pdf_export: boolean
        }
        ComputedFields: never
        Insert: {
          id: string
          max_dashboards?: number | null
          max_datasets?: number | null
          max_rows?: number | null
          max_share_links?: number | null
          monthly_ai_credits?: number
          pdf_export?: boolean
        }
        Update: {
          id?: string
          max_dashboards?: number | null
          max_datasets?: number | null
          max_rows?: number | null
          max_share_links?: number | null
          monthly_ai_credits?: number
          pdf_export?: boolean
        }
        Relationships: []
      }
      processing_history: {
        Row: {
          at: string
          event_id: string
          id: string
          latency_ms: number | null
          message: string | null
          stage: string
          status: Database["public"]["Enums"]["event_status"]
        }
        ComputedFields: never
        Insert: {
          at?: string
          event_id: string
          id?: string
          latency_ms?: number | null
          message?: string | null
          stage: string
          status: Database["public"]["Enums"]["event_status"]
        }
        Update: {
          at?: string
          event_id?: string
          id?: string
          latency_ms?: number | null
          message?: string | null
          stage?: string
          status?: Database["public"]["Enums"]["event_status"]
        }
        Relationships: [
          {
            foreignKeyName: "processing_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      processing_queue: {
        Row: {
          attempts: number
          created_at: string
          event_id: string
          id: string
          locked_at: string | null
          locked_by: string | null
          next_run_at: string
          priority: number
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_id: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          next_run_at?: string
          priority?: number
        }
        Update: {
          attempts?: number
          created_at?: string
          event_id?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          next_run_at?: string
          priority?: number
        }
        Relationships: [
          {
            foreignKeyName: "processing_queue_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      razorpay_plans: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          mode: string
          period: string
          razorpay_plan_id: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          id?: string
          mode: string
          period: string
          razorpay_plan_id: string
          tier: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          mode?: string
          period?: string
          razorpay_plan_id?: string
          tier?: string
        }
        Relationships: [
          {
            foreignKeyName: "razorpay_plans_tier_fkey"
            columns: ["tier"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      razorpay_subscriptions: {
        Row: {
          cancel_at_cycle_end: boolean
          created_at: string
          current_end: string | null
          granted_access: boolean
          id: string
          mode: string
          status: string
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_cycle_end?: boolean
          created_at?: string
          current_end?: string | null
          granted_access?: boolean
          id: string
          mode: string
          status?: string
          tier: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_cycle_end?: boolean
          created_at?: string
          current_end?: string | null
          granted_access?: boolean
          id?: string
          mode?: string
          status?: string
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "razorpay_subscriptions_tier_fkey"
            columns: ["tier"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      razorpay_webhook_events: {
        Row: {
          event: string
          event_id: string
          processed_at: string | null
          received_at: string
          subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          event: string
          event_id: string
          processed_at?: string | null
          received_at?: string
          subscription_id?: string | null
        }
        Update: {
          event?: string
          event_id?: string
          processed_at?: string | null
          received_at?: string
          subscription_id?: string | null
        }
        Relationships: []
      }
      saved_queries: {
        Row: {
          connection_id: string | null
          created_at: string
          execution_count: number | null
          generated_sql: string
          id: string
          is_favorite: boolean | null
          last_executed_at: string | null
          name: string
          natural_language_query: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_id?: string | null
          created_at?: string
          execution_count?: number | null
          generated_sql: string
          id?: string
          is_favorite?: boolean | null
          last_executed_at?: string | null
          name: string
          natural_language_query: string
          user_id: string
        }
        Update: {
          connection_id?: string | null
          created_at?: string
          execution_count?: number | null
          generated_sql?: string
          id?: string
          is_favorite?: boolean | null
          last_executed_at?: string | null
          name?: string
          natural_language_query?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_queries_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "database_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_jobs: {
        Row: {
          connector_config: NonNullable<Json>
          connector_type: string
          created_at: string
          cron_expression: string | null
          id: string
          is_active: boolean
          last_run_at: string | null
          last_run_message: string | null
          last_run_status: string | null
          name: string
          next_run_at: string | null
          records_synced: number | null
          schedule_type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          connector_config: NonNullable<Json>
          connector_type: string
          created_at?: string
          cron_expression?: string | null
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          last_run_message?: string | null
          last_run_status?: string | null
          name: string
          next_run_at?: string | null
          records_synced?: number | null
          schedule_type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          connector_config?: NonNullable<Json>
          connector_type?: string
          created_at?: string
          cron_expression?: string | null
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          last_run_message?: string | null
          last_run_status?: string | null
          name?: string
          next_run_at?: string | null
          records_synced?: number | null
          schedule_type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      share_view_log: {
        Row: {
          id: string
          ip_hash: string
          is_bot: boolean
          share_id: string
          ua_hash: string | null
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip_hash: string
          is_bot?: boolean
          share_id: string
          ua_hash?: string | null
          viewed_at?: string
        }
        Update: {
          id?: string
          ip_hash?: string
          is_bot?: boolean
          share_id?: string
          ua_hash?: string | null
          viewed_at?: string
        }
        Relationships: []
      }
      shared_dashboards: {
        Row: {
          created_at: string
          dataset_name: string | null
          description: string | null
          expires_at: string | null
          id: string
          is_active: boolean
          is_password_protected: boolean
          last_viewed_at: string | null
          password_hash: string | null
          share_token: string
          snapshot: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dataset_name?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          is_password_protected?: boolean
          last_viewed_at?: string | null
          password_hash?: string | null
          share_token: string
          snapshot?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          dataset_name?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          is_password_protected?: boolean
          last_viewed_at?: string | null
          password_hash?: string | null
          share_token?: string
          snapshot?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      source_systems: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          description: string | null
          error_count: number
          events_imported: number
          health_score: number
          id: string
          kind: Database["public"]["Enums"]["source_kind"]
          last_sync_at: string | null
          latency_ms: number | null
          name: string
          org_id: string
          status: Database["public"]["Enums"]["source_status"]
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          error_count?: number
          events_imported?: number
          health_score?: number
          id?: string
          kind: Database["public"]["Enums"]["source_kind"]
          last_sync_at?: string | null
          latency_ms?: number | null
          name: string
          org_id: string
          status?: Database["public"]["Enums"]["source_status"]
          tenant_id: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          error_count?: number
          events_imported?: number
          health_score?: number
          id?: string
          kind?: Database["public"]["Enums"]["source_kind"]
          last_sync_at?: string | null
          latency_ms?: number | null
          name?: string
          org_id?: string
          status?: Database["public"]["Enums"]["source_status"]
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_systems_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "source_systems_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          annual_price_usd: number
          created_at: string
          duration_hours: number
          features: NonNullable<Json>
          id: string
          is_active: boolean
          limits: NonNullable<Json>
          name: string
          price_inr: number
          price_usd: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          annual_price_usd?: number
          created_at?: string
          duration_hours: number
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          limits?: NonNullable<Json>
          name: string
          price_inr: number
          price_usd: number
          slug: string
        }
        Update: {
          annual_price_usd?: number
          created_at?: string
          duration_hours?: number
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          limits?: NonNullable<Json>
          name?: string
          price_inr?: number
          price_usd?: number
          slug?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          period_end: string | null
          plan_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          period_end?: string | null
          plan_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          period_end?: string | null
          plan_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_user_id: string
          plan: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_user_id: string
          plan?: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_user_id?: string
          plan?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      usage: {
        Row: {
          ai_credits_used: number
          period_start: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_credits_used?: number
          period_start: string
          user_id: string
        }
        Update: {
          ai_credits_used?: number
          period_start?: string
          user_id?: string
        }
        Relationships: []
      }
      user_credits: {
        Row: {
          balance: number
          credits_reset_at: string
          monthly_credits: number
          plan_slug: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          credits_reset_at?: string
          monthly_credits?: number
          plan_slug?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          credits_reset_at?: string
          monthly_credits?: number
          plan_slug?: string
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
      user_session_state: {
        Row: {
          id: string
          state_key: string
          state_value: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          state_key: string
          state_value: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          state_key?: string
          state_value?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          plan_id: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          starts_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          referral_code: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          referral_code?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          referral_code?: string | null
        }
        Relationships: []
      }
      webhook_data: {
        Row: {
          headers: Json | null
          id: string
          payload: NonNullable<Json>
          processed: boolean | null
          received_at: string | null
          source_ip: string | null
          user_id: string | null
          webhook_id: string
        }
        ComputedFields: never
        Insert: {
          headers?: Json | null
          id?: string
          payload: NonNullable<Json>
          processed?: boolean | null
          received_at?: string | null
          source_ip?: string | null
          user_id?: string | null
          webhook_id: string
        }
        Update: {
          headers?: Json | null
          id?: string
          payload?: NonNullable<Json>
          processed?: boolean | null
          received_at?: string | null
          source_ip?: string | null
          user_id?: string | null
          webhook_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_razorpay_subscription: {
        Args: {
          _current_end: string
          _grants: boolean
          _id: string
          _period_end: string
          _status: string
        }
        Returns: Json
      }
      can_access_dashboard: {
        Args: { _dash: string; _uid: string }
        Returns: boolean
      }
      can_edit_dashboard: {
        Args: { _dash: string; _uid: string }
        Returns: boolean
      }
      check_rate_limit: {
        Args: {
          p_endpoint: string
          p_max_requests?: number
          p_user_id: string
          p_window_minutes?: number
        }
        Returns: boolean
      }
      consume_ai_credits: {
        Args: { _cost: number; _feature?: string; _uid: string }
        Returns: Json
      }
      consume_ai_rate_limit: {
        Args: {
          _identity_hash: string
          _max_requests: number
          _scope: string
          _window_seconds: number
        }
        Returns: Json
      }
      delete_user_data: { Args: { _uid: string }; Returns: Json }
      effective_plan: {
        Args: { _uid: string }
        Returns: {
          id: string
          max_dashboards: number | null
          max_datasets: number | null
          max_rows: number | null
          max_share_links: number | null
          monthly_ai_credits: number
          pdf_export: boolean
        }
        SetofOptions: {
          from: "*"
          to: "plans"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ensure_default_workspace: {
        Args: { _email?: string; _uid: string }
        Returns: {
          org_id: string
          tenant_id: string
        }[]
      }
      get_connector_by_webhook_token: {
        Args: { p_token: string }
        Returns: {
          id: string
          name: string
          user_id: string
        }[]
      }
      get_shared_dashboard: {
        Args: { p_token: string }
        Returns: {
          created_at: string
          dataset_name: string
          description: string
          expires_at: string
          id: string
          is_password_protected: boolean
          snapshot: Json
          title: string
        }[]
      }
      has_org_role: {
        Args: {
          _org: string
          _roles: Database["public"]["Enums"]["org_role"][]
          _uid: string
        }
        Returns: boolean
      }
      has_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"]; _uid: string }
        Returns: boolean
      }
      is_org_member: { Args: { _org: string; _uid: string }; Returns: boolean }
      is_owner: { Args: { row_user_id: string }; Returns: boolean }
      plan_usage: { Args: { _uid: string }; Returns: Json }
      refund_ai_credits: {
        Args: {
          _cost: number
          _feature?: string
          _period?: string
          _uid: string
        }
        Returns: Json
      }
      user_org_ids: { Args: { _uid: string }; Returns: string[] }
    }
    Enums: {
      app_role: "admin" | "user"
      event_severity: "info" | "warn" | "error" | "critical"
      event_status:
        | "pending"
        | "processing"
        | "processed"
        | "failed"
        | "skipped"
      org_role: "owner" | "admin" | "editor" | "viewer"
      source_kind:
        | "erp"
        | "crm"
        | "finance"
        | "hrms"
        | "pos"
        | "marketing"
        | "iot"
        | "api"
        | "csv"
        | "excel"
        | "sql"
        | "mongodb"
        | "postgres"
        | "webhook"
        | "other"
      source_status:
        | "connected"
        | "degraded"
        | "disconnected"
        | "error"
        | "pending"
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
      app_role: ["admin", "user"],
      event_severity: ["info", "warn", "error", "critical"],
      event_status: ["pending", "processing", "processed", "failed", "skipped"],
      org_role: ["owner", "admin", "editor", "viewer"],
      source_kind: [
        "erp",
        "crm",
        "finance",
        "hrms",
        "pos",
        "marketing",
        "iot",
        "api",
        "csv",
        "excel",
        "sql",
        "mongodb",
        "postgres",
        "webhook",
        "other",
      ],
      source_status: [
        "connected",
        "degraded",
        "disconnected",
        "error",
        "pending",
      ],
    },
  },
} as const
