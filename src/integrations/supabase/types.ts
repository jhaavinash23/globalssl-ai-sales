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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      agent_memory: {
        Row: {
          id: string
          key: string
          scope: string
          scope_id: string | null
          updated_at: string
          value: Json
        }
        Insert: {
          id?: string
          key: string
          scope: string
          scope_id?: string | null
          updated_at?: string
          value?: Json
        }
        Update: {
          id?: string
          key?: string
          scope?: string
          scope_id?: string | null
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      agent_runs: {
        Row: {
          action: string
          agent: string
          company_id: string | null
          confidence: number | null
          conversation_id: string | null
          created_at: string
          decision: string | null
          duration_ms: number | null
          error: string | null
          id: string
          input: Json
          lead_id: string | null
          model: string | null
          output: Json
          status: string
          tools_used: Json
        }
        Insert: {
          action: string
          agent: string
          company_id?: string | null
          confidence?: number | null
          conversation_id?: string | null
          created_at?: string
          decision?: string | null
          duration_ms?: number | null
          error?: string | null
          id?: string
          input?: Json
          lead_id?: string | null
          model?: string | null
          output?: Json
          status?: string
          tools_used?: Json
        }
        Update: {
          action?: string
          agent?: string
          company_id?: string | null
          confidence?: number | null
          conversation_id?: string | null
          created_at?: string
          decision?: string | null
          duration_ms?: number | null
          error?: string | null
          id?: string
          input?: Json
          lead_id?: string | null
          model?: string | null
          output?: Json
          status?: string
          tools_used?: Json
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_runs_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_runs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_prompts: {
        Row: {
          content: string
          created_at: string
          id: string
          is_active: boolean
          key: string
          version: number
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_active?: boolean
          key: string
          version?: number
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_active?: boolean
          key?: string
          version?: number
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_type: string
          created_at: string
          detail: Json
          entity: string | null
          entity_id: string | null
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_type?: string
          created_at?: string
          detail?: Json
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_type?: string
          created_at?: string
          detail?: Json
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          created_at: string
          description: string | null
          id: string
          logo_url: string | null
          name: string
          slug: string
          status: string
          warranty_usd: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          status?: string
          warranty_usd?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          status?: string
          warranty_usd?: number | null
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          channel: Database["public"]["Enums"]["channel"]
          created_at: string
          id: string
          is_demo: boolean
          language: string
          name: string
          stats: Json
          status: string
          target_criteria: Json
          updated_at: string
        }
        Insert: {
          channel?: Database["public"]["Enums"]["channel"]
          created_at?: string
          id?: string
          is_demo?: boolean
          language?: string
          name: string
          stats?: Json
          status?: string
          target_criteria?: Json
          updated_at?: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["channel"]
          created_at?: string
          id?: string
          is_demo?: boolean
          language?: string
          name?: string
          stats?: Json
          status?: string
          target_criteria?: Json
          updated_at?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          cert_type: string | null
          checked_at: string
          company_id: string | null
          confidence: number | null
          created_at: string
          domain_id: string | null
          hostname: string
          id: string
          is_demo: boolean
          is_multi_domain: boolean
          is_wildcard: boolean
          issuer: string | null
          order_id: string | null
          renewal_opportunity: boolean
          sans: Json
          subject: string | null
          tls_version: string | null
          valid_from: string | null
          valid_to: string | null
        }
        Insert: {
          cert_type?: string | null
          checked_at?: string
          company_id?: string | null
          confidence?: number | null
          created_at?: string
          domain_id?: string | null
          hostname: string
          id?: string
          is_demo?: boolean
          is_multi_domain?: boolean
          is_wildcard?: boolean
          issuer?: string | null
          order_id?: string | null
          renewal_opportunity?: boolean
          sans?: Json
          subject?: string | null
          tls_version?: string | null
          valid_from?: string | null
          valid_to?: string | null
        }
        Update: {
          cert_type?: string | null
          checked_at?: string
          company_id?: string | null
          confidence?: number | null
          created_at?: string
          domain_id?: string | null
          hostname?: string
          id?: string
          is_demo?: boolean
          is_multi_domain?: boolean
          is_wildcard?: boolean
          issuer?: string | null
          order_id?: string | null
          renewal_opportunity?: boolean
          sans?: Json
          subject?: string | null
          tls_version?: string | null
          valid_from?: string | null
          valid_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certificates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          certificate_count: number | null
          city: string | null
          company_size: string | null
          country: string | null
          created_at: string
          description: string | null
          domain: string | null
          domain_count: number | null
          id: string
          industry: string | null
          is_demo: boolean
          legal_name: string | null
          name: string
          notes: string | null
          region: string | null
          revenue_estimate: string | null
          score: number | null
          source: string | null
          source_url: string | null
          technology_signals: Json
          updated_at: string
          website: string | null
        }
        Insert: {
          certificate_count?: number | null
          city?: string | null
          company_size?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          domain?: string | null
          domain_count?: number | null
          id?: string
          industry?: string | null
          is_demo?: boolean
          legal_name?: string | null
          name: string
          notes?: string | null
          region?: string | null
          revenue_estimate?: string | null
          score?: number | null
          source?: string | null
          source_url?: string | null
          technology_signals?: Json
          updated_at?: string
          website?: string | null
        }
        Update: {
          certificate_count?: number | null
          city?: string | null
          company_size?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          domain?: string | null
          domain_count?: number | null
          id?: string
          industry?: string | null
          is_demo?: boolean
          legal_name?: string | null
          name?: string
          notes?: string | null
          region?: string | null
          revenue_estimate?: string | null
          score?: number | null
          source?: string | null
          source_url?: string | null
          technology_signals?: Json
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      consent_records: {
        Row: {
          basis: string | null
          channel: Database["public"]["Enums"]["channel"]
          contact_id: string | null
          created_at: string
          evidence: string | null
          granted: boolean
          id: string
        }
        Insert: {
          basis?: string | null
          channel: Database["public"]["Enums"]["channel"]
          contact_id?: string | null
          created_at?: string
          evidence?: string | null
          granted?: boolean
          id?: string
        }
        Update: {
          basis?: string | null
          channel?: Database["public"]["Enums"]["channel"]
          contact_id?: string | null
          created_at?: string
          evidence?: string | null
          granted?: boolean
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consent_records_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          company_id: string | null
          confidence: number | null
          contact_status: string
          created_at: string
          department: string | null
          email: string | null
          first_name: string | null
          id: string
          is_demo: boolean
          language: string
          last_name: string | null
          phone: string | null
          public_profile_url: string | null
          source: string | null
          timezone: string | null
          title: string | null
          unsubscribed: boolean
          updated_at: string
          verification_status: string
        }
        Insert: {
          company_id?: string | null
          confidence?: number | null
          contact_status?: string
          created_at?: string
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_demo?: boolean
          language?: string
          last_name?: string | null
          phone?: string | null
          public_profile_url?: string | null
          source?: string | null
          timezone?: string | null
          title?: string | null
          unsubscribed?: boolean
          updated_at?: string
          verification_status?: string
        }
        Update: {
          company_id?: string | null
          confidence?: number | null
          contact_status?: string
          created_at?: string
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_demo?: boolean
          language?: string
          last_name?: string | null
          phone?: string | null
          public_profile_url?: string | null
          source?: string | null
          timezone?: string | null
          title?: string | null
          unsubscribed?: boolean
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          ai_summary: string | null
          channel: Database["public"]["Enums"]["channel"]
          company_id: string | null
          contact_id: string | null
          created_at: string
          customer_id: string | null
          handoff_requested: boolean
          id: string
          is_demo: boolean
          language: string
          lead_id: string | null
          next_action: string | null
          status: string
          subject: string | null
          updated_at: string
          visitor_token: string | null
        }
        Insert: {
          ai_summary?: string | null
          channel?: Database["public"]["Enums"]["channel"]
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          customer_id?: string | null
          handoff_requested?: boolean
          id?: string
          is_demo?: boolean
          language?: string
          lead_id?: string | null
          next_action?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          visitor_token?: string | null
        }
        Update: {
          ai_summary?: string | null
          channel?: Database["public"]["Enums"]["channel"]
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          customer_id?: string | null
          handoff_requested?: boolean
          id?: string
          is_demo?: boolean
          language?: string
          lead_id?: string | null
          next_action?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          visitor_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          company_id: string | null
          country: string | null
          created_at: string
          currency: string
          email: string
          id: string
          is_demo: boolean
          is_reseller: boolean
          language: string
          lifetime_value: number
          name: string
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          company_id?: string | null
          country?: string | null
          created_at?: string
          currency?: string
          email: string
          id?: string
          is_demo?: boolean
          is_reseller?: boolean
          language?: string
          lifetime_value?: number
          name: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company_id?: string | null
          country?: string | null
          created_at?: string
          currency?: string
          email?: string
          id?: string
          is_demo?: boolean
          is_reseller?: boolean
          language?: string
          lifetime_value?: number
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      domains: {
        Row: {
          company_id: string | null
          created_at: string
          dns_info: Json
          hostname: string
          http_status: number | null
          https_enabled: boolean | null
          id: string
          is_demo: boolean
          last_checked_at: string | null
          technology_signals: Json
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          dns_info?: Json
          hostname: string
          http_status?: number | null
          https_enabled?: boolean | null
          id?: string
          is_demo?: boolean
          last_checked_at?: string | null
          technology_signals?: Json
        }
        Update: {
          company_id?: string | null
          created_at?: string
          dns_info?: Json
          hostname?: string
          http_status?: number | null
          https_enabled?: boolean | null
          id?: string
          is_demo?: boolean
          last_checked_at?: string | null
          technology_signals?: Json
        }
        Relationships: [
          {
            foreignKeyName: "domains_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      emails: {
        Row: {
          body: string | null
          contact_id: string | null
          conversation_id: string | null
          created_at: string
          direction: string
          error: string | null
          from_email: string | null
          id: string
          idempotency_key: string | null
          is_demo: boolean
          lead_id: string | null
          provider: string
          provider_ref: string | null
          sent_at: string | null
          status: string
          subject: string | null
          thread_key: string | null
          to_email: string | null
        }
        Insert: {
          body?: string | null
          contact_id?: string | null
          conversation_id?: string | null
          created_at?: string
          direction?: string
          error?: string | null
          from_email?: string | null
          id?: string
          idempotency_key?: string | null
          is_demo?: boolean
          lead_id?: string | null
          provider?: string
          provider_ref?: string | null
          sent_at?: string | null
          status?: string
          subject?: string | null
          thread_key?: string | null
          to_email?: string | null
        }
        Update: {
          body?: string | null
          contact_id?: string | null
          conversation_id?: string | null
          created_at?: string
          direction?: string
          error?: string | null
          from_email?: string | null
          id?: string
          idempotency_key?: string | null
          is_demo?: boolean
          lead_id?: string | null
          provider?: string
          provider_ref?: string | null
          sent_at?: string | null
          status?: string
          subject?: string | null
          thread_key?: string | null
          to_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emails_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_ups: {
        Row: {
          campaign_id: string | null
          channel: Database["public"]["Enums"]["channel"]
          created_at: string
          id: string
          idempotency_key: string | null
          is_demo: boolean
          lead_id: string | null
          scheduled_for: string
          status: string
          step_order: number
        }
        Insert: {
          campaign_id?: string | null
          channel?: Database["public"]["Enums"]["channel"]
          created_at?: string
          id?: string
          idempotency_key?: string | null
          is_demo?: boolean
          lead_id?: string | null
          scheduled_for: string
          status?: string
          step_order?: number
        }
        Update: {
          campaign_id?: string | null
          channel?: Database["public"]["Enums"]["channel"]
          created_at?: string
          id?: string
          idempotency_key?: string | null
          is_demo?: boolean
          lead_id?: string | null
          scheduled_for?: string
          status?: string
          step_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_ups_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      integrations: {
        Row: {
          category: string
          config: Json
          created_at: string
          display_name: string
          id: string
          last_error: string | null
          last_test_at: string | null
          mode: string
          provider_key: string
          status: string
          updated_at: string
        }
        Insert: {
          category: string
          config?: Json
          created_at?: string
          display_name: string
          id?: string
          last_error?: string | null
          last_test_at?: string | null
          mode?: string
          provider_key: string
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          config?: Json
          created_at?: string
          display_name?: string
          id?: string
          last_error?: string | null
          last_test_at?: string | null
          mode?: string
          provider_key?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount: number
          currency: string
          customer_id: string | null
          id: string
          invoice_number: string
          issued_at: string
          order_id: string | null
          status: string
        }
        Insert: {
          amount: number
          currency?: string
          customer_id?: string | null
          id?: string
          invoice_number: string
          issued_at?: string
          order_id?: string | null
          status?: string
        }
        Update: {
          amount?: number
          currency?: string
          customer_id?: string | null
          id?: string
          invoice_number?: string
          issued_at?: string
          order_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          attempts: number
          created_at: string
          id: string
          idempotency_key: string | null
          kind: string
          last_error: string | null
          max_attempts: number
          payload: Json
          run_after: string
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          idempotency_key?: string | null
          kind: string
          last_error?: string | null
          max_attempts?: number
          payload?: Json
          run_after?: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          idempotency_key?: string | null
          kind?: string
          last_error?: string | null
          max_attempts?: number
          payload?: Json
          run_after?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          ai_reasoning: string | null
          company_id: string | null
          compliance_status: string
          confidence: number | null
          contact_id: string | null
          created_at: string
          currency: string
          estimated_value: number | null
          id: string
          is_demo: boolean
          next_action: string | null
          next_action_at: string | null
          opportunity: string | null
          owner_id: string | null
          recommended_product_id: string | null
          score: number
          score_explanation: Json
          source: string | null
          source_url: string | null
          stage: Database["public"]["Enums"]["lead_stage"]
          status: string
          updated_at: string
        }
        Insert: {
          ai_reasoning?: string | null
          company_id?: string | null
          compliance_status?: string
          confidence?: number | null
          contact_id?: string | null
          created_at?: string
          currency?: string
          estimated_value?: number | null
          id?: string
          is_demo?: boolean
          next_action?: string | null
          next_action_at?: string | null
          opportunity?: string | null
          owner_id?: string | null
          recommended_product_id?: string | null
          score?: number
          score_explanation?: Json
          source?: string | null
          source_url?: string | null
          stage?: Database["public"]["Enums"]["lead_stage"]
          status?: string
          updated_at?: string
        }
        Update: {
          ai_reasoning?: string | null
          company_id?: string | null
          compliance_status?: string
          confidence?: number | null
          contact_id?: string | null
          created_at?: string
          currency?: string
          estimated_value?: number | null
          id?: string
          is_demo?: boolean
          next_action?: string | null
          next_action_at?: string | null
          opportunity?: string | null
          owner_id?: string | null
          recommended_product_id?: string | null
          score?: number
          score_explanation?: Json
          source?: string | null
          source_url?: string | null
          stage?: Database["public"]["Enums"]["lead_stage"]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_recommended_product_id_fkey"
            columns: ["recommended_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          agent: string | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          language: string | null
          metadata: Json
          role: string
        }
        Insert: {
          agent?: string | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          language?: string | null
          metadata?: Json
          role: string
        }
        Update: {
          agent?: string | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          language?: string | null
          metadata?: Json
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          company_id: string | null
          created_at: string
          currency: string
          expected_close: string | null
          id: string
          is_demo: boolean
          lead_id: string | null
          name: string
          notes: string | null
          owner_id: string | null
          probability: number
          products: Json
          quantity: number
          stage: string
          updated_at: string
          value: number
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          currency?: string
          expected_close?: string | null
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          name: string
          notes?: string | null
          owner_id?: string | null
          probability?: number
          products?: Json
          quantity?: number
          stage?: string
          updated_at?: string
          value?: number
        }
        Update: {
          company_id?: string | null
          created_at?: string
          currency?: string
          expected_close?: string | null
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          name?: string
          notes?: string | null
          owner_id?: string | null
          probability?: number
          products?: Json
          quantity?: number
          stage?: string
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          hostname: string | null
          id: string
          line_total: number
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          term_months: number
          unit_price: number
        }
        Insert: {
          hostname?: string | null
          id?: string
          line_total?: number
          order_id: string
          product_id?: string | null
          product_name: string
          quantity?: number
          term_months?: number
          unit_price?: number
        }
        Update: {
          hostname?: string | null
          id?: string
          line_total?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          term_months?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          currency: string
          customer_id: string | null
          id: string
          idempotency_key: string | null
          is_demo: boolean
          order_number: string
          payment_status: string
          provisioning_status: string
          quote_id: string | null
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          supplier_id: string | null
          tax: number
          total: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          customer_id?: string | null
          id?: string
          idempotency_key?: string | null
          is_demo?: boolean
          order_number: string
          payment_status?: string
          provisioning_status?: string
          quote_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          supplier_id?: string | null
          tax?: number
          total?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          customer_id?: string | null
          id?: string
          idempotency_key?: string | null
          is_demo?: boolean
          order_number?: string
          payment_status?: string
          provisioning_status?: string
          quote_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          supplier_id?: string | null
          tax?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          is_demo: boolean
          order_id: string | null
          provider: string
          provider_ref: string | null
          raw: Json
          status: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          is_demo?: boolean
          order_id?: string | null
          provider?: string
          provider_ref?: string | null
          raw?: Json
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          is_demo?: boolean
          order_id?: string | null
          provider?: string
          provider_ref?: string | null
          raw?: Json
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      product_prices: {
        Row: {
          created_at: string
          currency: string
          id: string
          min_quantity: number
          price: number
          product_id: string
          tier: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          min_quantity?: number
          price: number
          product_id: string
          tier?: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          min_quantity?: number
          price?: number
          product_id?: string
          tier?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string | null
          category: string
          created_at: string
          currency: string
          description: string | null
          domain_type: string
          features: Json
          id: string
          is_demo: boolean
          is_multi_domain: boolean
          is_wildcard: boolean
          issuance_time: string | null
          max_domains: number
          name: string
          requirements: Json
          reseller_price: number | null
          retail_price: number
          slug: string
          status: string
          supplier_cost: number | null
          supplier_id: string | null
          updated_at: string
          validation: Database["public"]["Enums"]["validation_level"]
          validity_months: number
        }
        Insert: {
          brand_id?: string | null
          category?: string
          created_at?: string
          currency?: string
          description?: string | null
          domain_type?: string
          features?: Json
          id?: string
          is_demo?: boolean
          is_multi_domain?: boolean
          is_wildcard?: boolean
          issuance_time?: string | null
          max_domains?: number
          name: string
          requirements?: Json
          reseller_price?: number | null
          retail_price?: number
          slug: string
          status?: string
          supplier_cost?: number | null
          supplier_id?: string | null
          updated_at?: string
          validation?: Database["public"]["Enums"]["validation_level"]
          validity_months?: number
        }
        Update: {
          brand_id?: string | null
          category?: string
          created_at?: string
          currency?: string
          description?: string | null
          domain_type?: string
          features?: Json
          id?: string
          is_demo?: boolean
          is_multi_domain?: boolean
          is_wildcard?: boolean
          issuance_time?: string | null
          max_domains?: number
          name?: string
          requirements?: Json
          reseller_price?: number | null
          retail_price?: number
          slug?: string
          status?: string
          supplier_cost?: number | null
          supplier_id?: string | null
          updated_at?: string
          validation?: Database["public"]["Enums"]["validation_level"]
          validity_months?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_demo: boolean
          locale: string
          phone: string | null
          timezone: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_demo?: boolean
          locale?: string
          phone?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_demo?: boolean
          locale?: string
          phone?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_items: {
        Row: {
          discount: number
          id: string
          line_total: number
          product_id: string | null
          product_name: string
          quantity: number
          quote_id: string
          term_months: number
          unit_price: number
        }
        Insert: {
          discount?: number
          id?: string
          line_total?: number
          product_id?: string | null
          product_name: string
          quantity?: number
          quote_id: string
          term_months?: number
          unit_price?: number
        }
        Update: {
          discount?: number
          id?: string
          line_total?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          quote_id?: string
          term_months?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          company_id: string | null
          contact_email: string | null
          created_at: string
          created_by: string | null
          created_by_agent: string | null
          currency: string
          customer_id: string | null
          discount: number
          id: string
          is_demo: boolean
          lead_id: string | null
          margin_percent: number | null
          quote_number: string
          status: Database["public"]["Enums"]["quote_status"]
          subtotal: number
          tax: number
          terms: string | null
          total: number
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          company_id?: string | null
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          created_by_agent?: string | null
          currency?: string
          customer_id?: string | null
          discount?: number
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          margin_percent?: number | null
          quote_number: string
          status?: Database["public"]["Enums"]["quote_status"]
          subtotal?: number
          tax?: number
          terms?: string | null
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          company_id?: string | null
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          created_by_agent?: string | null
          currency?: string
          customer_id?: string | null
          discount?: number
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          margin_percent?: number | null
          quote_number?: string
          status?: Database["public"]["Enums"]["quote_status"]
          subtotal?: number
          tax?: number
          terms?: string | null
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          bucket: string
          count: number
          id: string
          window_start: string
        }
        Insert: {
          bucket: string
          count?: number
          id?: string
          window_start: string
        }
        Update: {
          bucket?: string
          count?: number
          id?: string
          window_start?: string
        }
        Relationships: []
      }
      renewals: {
        Row: {
          certificate_id: string | null
          created_at: string
          customer_id: string | null
          expires_at: string
          hostname: string | null
          id: string
          is_demo: boolean
          last_notified_at: string | null
          notified_windows: Json
          order_id: string | null
          quote_id: string | null
          stage: string
          updated_at: string
        }
        Insert: {
          certificate_id?: string | null
          created_at?: string
          customer_id?: string | null
          expires_at: string
          hostname?: string | null
          id?: string
          is_demo?: boolean
          last_notified_at?: string | null
          notified_windows?: Json
          order_id?: string | null
          quote_id?: string | null
          stage?: string
          updated_at?: string
        }
        Update: {
          certificate_id?: string | null
          created_at?: string
          customer_id?: string | null
          expires_at?: string
          hostname?: string | null
          id?: string
          is_demo?: boolean
          last_notified_at?: string | null
          notified_windows?: Json
          order_id?: string | null
          quote_id?: string | null
          stage?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "renewals_certificate_id_fkey"
            columns: ["certificate_id"]
            isOneToOne: false
            referencedRelation: "certificates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "renewals_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "renewals_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "renewals_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      research_reports: {
        Row: {
          agent: string
          company_id: string | null
          confidence: number | null
          created_at: string
          estimated_value: number | null
          id: string
          inferences: Json
          lead_id: string | null
          model: string | null
          recommended_approach: string | null
          recommended_products: Json
          summary: string | null
          unknowns: Json
          verified_facts: Json
        }
        Insert: {
          agent: string
          company_id?: string | null
          confidence?: number | null
          created_at?: string
          estimated_value?: number | null
          id?: string
          inferences?: Json
          lead_id?: string | null
          model?: string | null
          recommended_approach?: string | null
          recommended_products?: Json
          summary?: string | null
          unknowns?: Json
          verified_facts?: Json
        }
        Update: {
          agent?: string
          company_id?: string | null
          confidence?: number | null
          created_at?: string
          estimated_value?: number | null
          id?: string
          inferences?: Json
          lead_id?: string | null
          model?: string | null
          recommended_approach?: string | null
          recommended_products?: Json
          summary?: string | null
          unknowns?: Json
          verified_facts?: Json
        }
        Relationships: [
          {
            foreignKeyName: "research_reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_reports_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      resellers: {
        Row: {
          company_id: string | null
          created_at: string
          customer_id: string | null
          discount_percent: number
          id: string
          is_demo: boolean
          monthly_volume_estimate: number | null
          status: string
          tier: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          customer_id?: string | null
          discount_percent?: number
          id?: string
          is_demo?: boolean
          monthly_volume_estimate?: number | null
          status?: string
          tier?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          customer_id?: string | null
          discount_percent?: number
          id?: string
          is_demo?: boolean
          monthly_volume_estimate?: number | null
          status?: string
          tier?: string
        }
        Relationships: [
          {
            foreignKeyName: "resellers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resellers_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      sequence_steps: {
        Row: {
          campaign_id: string
          channel: Database["public"]["Enums"]["channel"]
          delay_hours: number
          id: string
          step_order: number
          stop_on_reply: boolean
          template: string | null
        }
        Insert: {
          campaign_id: string
          channel?: Database["public"]["Enums"]["channel"]
          delay_hours?: number
          id?: string
          step_order: number
          stop_on_reply?: boolean
          template?: string | null
        }
        Update: {
          campaign_id?: string
          channel?: Database["public"]["Enums"]["channel"]
          delay_hours?: number
          id?: string
          step_order?: number
          stop_on_reply?: boolean
          template?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sequence_steps_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          api_configured: boolean
          api_provider: string | null
          contact_email: string | null
          country: string | null
          created_at: string
          id: string
          is_demo: boolean
          name: string
          notes: string | null
          status: string
          supports_ordering: boolean
          supports_renewal: boolean
          updated_at: string
          website: string | null
        }
        Insert: {
          api_configured?: boolean
          api_provider?: string | null
          contact_email?: string | null
          country?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          name: string
          notes?: string | null
          status?: string
          supports_ordering?: boolean
          supports_renewal?: boolean
          updated_at?: string
          website?: string | null
        }
        Update: {
          api_configured?: boolean
          api_provider?: string | null
          contact_email?: string | null
          country?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          name?: string
          notes?: string | null
          status?: string
          supports_ordering?: boolean
          supports_renewal?: boolean
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      suppression_entries: {
        Row: {
          created_at: string
          id: string
          kind: string
          reason: string | null
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          reason?: string | null
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          reason?: string | null
          value?: string
        }
        Relationships: []
      }
      system_health: {
        Row: {
          checked_at: string
          component: string
          detail: string | null
          id: string
          status: string
        }
        Insert: {
          checked_at?: string
          component: string
          detail?: string | null
          id?: string
          status?: string
        }
        Update: {
          checked_at?: string
          component?: string
          detail?: string | null
          id?: string
          status?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_agent: string | null
          created_at: string
          description: string | null
          due_at: string | null
          id: string
          is_demo: boolean
          lead_id: string | null
          owner_id: string | null
          priority: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          assigned_agent?: string | null
          created_at?: string
          description?: string | null
          due_at?: string | null
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          owner_id?: string | null
          priority?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_agent?: string | null
          created_at?: string
          description?: string | null
          due_at?: string | null
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          owner_id?: string | null
          priority?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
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
      voice_calls: {
        Row: {
          consent_verified: boolean
          contact_id: string | null
          conversation_id: string | null
          created_at: string
          direction: string
          duration_seconds: number | null
          ended_at: string | null
          from_number: string | null
          id: string
          is_demo: boolean
          language: string
          lead_id: string | null
          outcome: string | null
          provider: string
          provider_ref: string | null
          requirements: Json
          started_at: string | null
          status: string
          summary: string | null
          to_number: string | null
        }
        Insert: {
          consent_verified?: boolean
          contact_id?: string | null
          conversation_id?: string | null
          created_at?: string
          direction?: string
          duration_seconds?: number | null
          ended_at?: string | null
          from_number?: string | null
          id?: string
          is_demo?: boolean
          language?: string
          lead_id?: string | null
          outcome?: string | null
          provider?: string
          provider_ref?: string | null
          requirements?: Json
          started_at?: string | null
          status?: string
          summary?: string | null
          to_number?: string | null
        }
        Update: {
          consent_verified?: boolean
          contact_id?: string | null
          conversation_id?: string | null
          created_at?: string
          direction?: string
          duration_seconds?: number | null
          ended_at?: string | null
          from_number?: string | null
          id?: string
          is_demo?: boolean
          language?: string
          lead_id?: string | null
          outcome?: string | null
          provider?: string
          provider_ref?: string | null
          requirements?: Json
          started_at?: string | null
          status?: string
          summary?: string | null
          to_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "voice_calls_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_calls_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_transcripts: {
        Row: {
          at_second: number | null
          call_id: string
          created_at: string
          id: string
          language: string | null
          speaker: string
          text: string
        }
        Insert: {
          at_second?: number | null
          call_id: string
          created_at?: string
          id?: string
          language?: string | null
          speaker: string
          text: string
        }
        Update: {
          at_second?: number | null
          call_id?: string
          created_at?: string
          id?: string
          language?: string | null
          speaker?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "voice_transcripts_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "voice_calls"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      owns_customer: { Args: { _customer_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "owner"
        | "super_admin"
        | "admin"
        | "sales_manager"
        | "sales_rep"
        | "ai_operator"
        | "support"
        | "finance"
        | "viewer"
      channel: "email" | "chat" | "voice" | "sms" | "whatsapp" | "human"
      lead_stage:
        | "discovered"
        | "researching"
        | "qualified"
        | "contacted"
        | "engaged"
        | "opportunity"
        | "quoted"
        | "won"
        | "lost"
        | "disqualified"
        | "suppressed"
      order_status:
        | "pending"
        | "awaiting_payment"
        | "paid"
        | "provisioning"
        | "issued"
        | "active"
        | "failed"
        | "cancelled"
        | "refunded"
      quote_status:
        | "draft"
        | "sent"
        | "viewed"
        | "accepted"
        | "rejected"
        | "expired"
        | "converted"
      validation_level: "dv" | "ov" | "ev" | "code_signing"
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
      app_role: [
        "owner",
        "super_admin",
        "admin",
        "sales_manager",
        "sales_rep",
        "ai_operator",
        "support",
        "finance",
        "viewer",
      ],
      channel: ["email", "chat", "voice", "sms", "whatsapp", "human"],
      lead_stage: [
        "discovered",
        "researching",
        "qualified",
        "contacted",
        "engaged",
        "opportunity",
        "quoted",
        "won",
        "lost",
        "disqualified",
        "suppressed",
      ],
      order_status: [
        "pending",
        "awaiting_payment",
        "paid",
        "provisioning",
        "issued",
        "active",
        "failed",
        "cancelled",
        "refunded",
      ],
      quote_status: [
        "draft",
        "sent",
        "viewed",
        "accepted",
        "rejected",
        "expired",
        "converted",
      ],
      validation_level: ["dv", "ov", "ev", "code_signing"],
    },
  },
} as const
