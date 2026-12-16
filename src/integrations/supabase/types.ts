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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ad_stats: {
        Row: {
          campaign_id: string
          clicks: number
          day: string
          imps: number
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          clicks?: number
          day: string
          imps?: number
        }
        Update: {
          campaign_id?: string
          clicks?: number
          day?: string
          imps?: number
        }
        Relationships: []
      }
      admin_audit: {
        Row: {
          action: string
          at: string
          detail: NonNullable<Json>
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          at?: string
          detail?: NonNullable<Json>
          id?: number
          user_id?: string | null
        }
        Update: {
          action?: string
          at?: string
          detail?: NonNullable<Json>
          id?: number
          user_id?: string | null
        }
        Relationships: []
      }
      app_config: {
        Row: {
          cfg: NonNullable<Json>
          id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cfg: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cfg?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      app_state: {
        Row: {
          key: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      beta_codes: {
        Row: {
          code: string
          max_uses: number
          note: string | null
          uses: number
        }
        ComputedFields: never
        Insert: {
          code: string
          max_uses?: number
          note?: string | null
          uses?: number
        }
        Update: {
          code?: string
          max_uses?: number
          note?: string | null
          uses?: number
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          created_at: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          created_at?: string
          profile_id: string
        }
        Update: {
          blocked_id?: string
          created_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_profiles: {
        Row: {
          active: boolean
          activity: number
          fav_topics: string[]
          kind: string
          persona: string | null
          profile_id: string
          skill: number
          speed: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          activity?: number
          fav_topics?: string[]
          kind: string
          persona?: string | null
          profile_id: string
          skill?: number
          speed?: number
        }
        Update: {
          active?: boolean
          activity?: number
          fav_topics?: string[]
          kind?: string
          persona?: string | null
          profile_id?: string
          skill?: number
          speed?: number
        }
        Relationships: [
          {
            foreignKeyName: "bot_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          code: string
          created_at: string
          expires_at: string
          from_id: string | null
          ghost_at: string | null
          id: string
          match_id: string
          status: string
          to_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string
          from_id?: string | null
          ghost_at?: string | null
          id?: string
          match_id: string
          status?: string
          to_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string
          from_id?: string | null
          ghost_at?: string | null
          id?: string
          match_id?: string
          status?: string
          to_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "challenges_from_id_fkey"
            columns: ["from_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_to_id_fkey"
            columns: ["to_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cup_champions: {
        Row: {
          created_at: string
          day: string
          id: number
          live: boolean
          profile_id: string | null
          table_of: string | null
          total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          id?: never
          live?: boolean
          profile_id?: string | null
          table_of?: string | null
          total?: number
        }
        Update: {
          created_at?: string
          day?: string
          id?: never
          live?: boolean
          profile_id?: string | null
          table_of?: string | null
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "cup_champions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cup_champions_table_of_fkey"
            columns: ["table_of"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_duels: {
        Row: {
          created_at: string
          day: string
          question_ids: string[]
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          question_ids: string[]
          topic_id: string
        }
        Update: {
          created_at?: string
          day?: string
          question_ids?: string[]
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_duels_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_results: {
        Row: {
          created_at: string
          day: string
          hits: number
          profile_id: string
          score: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          hits: number
          profile_id: string
          score: number
        }
        Update: {
          created_at?: string
          day?: string
          hits?: number
          profile_id?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "daily_results_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          id: number
          name: string
          profile_id: string | null
          props: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          name: string
          profile_id?: string | null
          props?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: number
          name?: string
          profile_id?: string | null
          props?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      friends: {
        Row: {
          created_at: string
          friend_id: string
          profile_id: string
          seen_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_id: string
          profile_id: string
          seen_at?: string | null
        }
        Update: {
          created_at?: string
          friend_id?: string
          profile_id?: string
          seen_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "friends_friend_id_fkey"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friends_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_events: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          ends_at: string
          id: string
          kind: string
          mult: number
          starts_at: string
          title: string
          topic_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          ends_at: string
          id?: string
          kind: string
          mult?: number
          starts_at: string
          title: string
          topic_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          ends_at?: string
          id?: string
          kind?: string
          mult?: number
          starts_at?: string
          title?: string
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "game_events_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      match_answers: {
        Row: {
          answered_at: string | null
          choice: number | null
          correct: boolean | null
          match_id: string
          ms: number | null
          points: number
          q_index: number
          question_id: string
          seat: number
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          choice?: number | null
          correct?: boolean | null
          match_id: string
          ms?: number | null
          points?: number
          q_index: number
          question_id: string
          seat: number
          sent_at?: string
        }
        Update: {
          answered_at?: string | null
          choice?: number | null
          correct?: boolean | null
          match_id?: string
          ms?: number | null
          points?: number
          q_index?: number
          question_id?: string
          seat?: number
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_answers_match_id_seat_fkey"
            columns: ["match_id", "seat"]
            isOneToOne: false
            referencedRelation: "match_players"
            referencedColumns: ["match_id", "seat"]
          },
        ]
      }
      match_players: {
        Row: {
          bot_skill: number | null
          bot_speed: number | null
          dropped: boolean
          finished: boolean
          hits: number
          is_bot: boolean
          left_early: boolean
          match_id: string
          paused_ms: number
          profile_id: string | null
          result: string | null
          rewards: Json | null
          rights: number
          score: number
          seat: number
          shown_as_computer: boolean
        }
        ComputedFields: never
        Insert: {
          bot_skill?: number | null
          bot_speed?: number | null
          dropped?: boolean
          finished?: boolean
          hits?: number
          is_bot?: boolean
          left_early?: boolean
          match_id: string
          paused_ms?: number
          profile_id?: string | null
          result?: string | null
          rewards?: Json | null
          rights?: number
          score?: number
          seat: number
          shown_as_computer?: boolean
        }
        Update: {
          bot_skill?: number | null
          bot_speed?: number | null
          dropped?: boolean
          finished?: boolean
          hits?: number
          is_bot?: boolean
          left_early?: boolean
          match_id?: string
          paused_ms?: number
          profile_id?: string | null
          result?: string | null
          rewards?: Json | null
          rights?: number
          score?: number
          seat?: number
          shown_as_computer?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "match_players_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_players_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      match_queue: {
        Row: {
          created_at: string
          fill_at: string
          id: string
          level: number
          match_id: string | null
          mode: string
          profile_id: string
          rematch_of: string | null
          speed: boolean
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fill_at: string
          id?: string
          level?: number
          match_id?: string | null
          mode: string
          profile_id: string
          rematch_of?: string | null
          speed?: boolean
          topic_id: string
        }
        Update: {
          created_at?: string
          fill_at?: string
          id?: string
          level?: number
          match_id?: string | null
          mode?: string
          profile_id?: string
          rematch_of?: string | null
          speed?: boolean
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_queue_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_queue_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_queue_rematch_of_fkey"
            columns: ["rematch_of"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_queue_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      match_rounds: {
        Row: {
          match_id: string
          option_order: number[]
          q_index: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          match_id: string
          option_order: number[]
          q_index: number
          question_id: string
        }
        Update: {
          match_id?: string
          option_order?: number[]
          q_index?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_rounds_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          code: string | null
          created_at: string
          created_by: string | null
          finished_at: string | null
          floor: Json | null
          id: string
          mode: string
          question_ids: string[]
          ranked: boolean
          rules: NonNullable<Json>
          started_at: string | null
          status: string
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          finished_at?: string | null
          floor?: Json | null
          id?: string
          mode: string
          question_ids: string[]
          ranked?: boolean
          rules: NonNullable<Json>
          started_at?: string | null
          status?: string
          topic_id: string
        }
        Update: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          finished_at?: string | null
          floor?: Json | null
          id?: string
          mode?: string
          question_ids?: string[]
          ranked?: boolean
          rules?: NonNullable<Json>
          started_at?: string | null
          status?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      player_private: {
        Row: {
          banned: boolean
          beta_ok: boolean
          coins: number
          consent_ads: boolean
          consent_analytics: boolean
          consent_at: string | null
          muted: boolean
          no_ads: boolean
          prefs: NonNullable<Json>
          profile_id: string
          progress: NonNullable<Json>
          under15: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banned?: boolean
          beta_ok?: boolean
          coins?: number
          consent_ads?: boolean
          consent_analytics?: boolean
          consent_at?: string | null
          muted?: boolean
          no_ads?: boolean
          prefs?: NonNullable<Json>
          profile_id: string
          progress?: NonNullable<Json>
          under15?: boolean
          updated_at?: string
        }
        Update: {
          banned?: boolean
          beta_ok?: boolean
          coins?: number
          consent_ads?: boolean
          consent_analytics?: boolean
          consent_at?: string | null
          muted?: boolean
          no_ads?: boolean
          prefs?: NonNullable<Json>
          profile_id?: string
          progress?: NonNullable<Json>
          under15?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_private_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      player_reports: {
        Row: {
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          place: string | null
          reason: string
          reporter_id: string | null
          status: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          place?: string | null
          reason: string
          reporter_id?: string | null
          status?: string
          target_id: string
        }
        Update: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          place?: string | null
          reason?: string
          reporter_id?: string | null
          status?: string
          target_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_reports_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          country: string
          created_at: string
          id: string
          last_seen_at: string
          league: number
          league_points: number
          level: number
          look: NonNullable<Json>
          renamed_at: string | null
          updated_at: string
          user_id: string | null
          username: string | null
          xp: number
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          id?: string
          last_seen_at?: string
          league?: number
          league_points?: number
          level?: number
          look?: NonNullable<Json>
          renamed_at?: string | null
          updated_at?: string
          user_id?: string | null
          username?: string | null
          xp?: number
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          last_seen_at?: string
          league?: number
          league_points?: number
          level?: number
          look?: NonNullable<Json>
          renamed_at?: string | null
          updated_at?: string
          user_id?: string | null
          username?: string | null
          xp?: number
        }
        Relationships: []
      }
      question_history: {
        Row: {
          action: string
          after: Json | null
          before: Json | null
          changed_at: string
          changed_by: string | null
          id: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          after?: Json | null
          before?: Json | null
          changed_at?: string
          changed_by?: string | null
          id?: number
          question_id: string
        }
        Update: {
          action?: string
          after?: Json | null
          before?: Json | null
          changed_at?: string
          changed_by?: string | null
          id?: number
          question_id?: string
        }
        Relationships: []
      }
      question_seen: {
        Row: {
          profile_id: string
          question_id: string
          seen_at: string
        }
        ComputedFields: never
        Insert: {
          profile_id: string
          question_id: string
          seen_at?: string
        }
        Update: {
          profile_id?: string
          question_id?: string
          seen_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_seen_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_seen_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          active: boolean
          checked_at: string | null
          created_at: string
          created_by: string | null
          id: string
          level: number
          level_override: boolean
          photo_alt: string | null
          photo_type: string | null
          photo_url: string | null
          plays: number
          published: boolean
          question: string
          right_answer: string
          rights: number
          topic_id: string
          tune: string | null
          updated_at: string
          wrong1: string
          wrong2: string
          wrong3: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          checked_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          level?: number
          level_override?: boolean
          photo_alt?: string | null
          photo_type?: string | null
          photo_url?: string | null
          plays?: number
          published?: boolean
          question?: string
          right_answer: string
          rights?: number
          topic_id: string
          tune?: string | null
          updated_at?: string
          wrong1: string
          wrong2: string
          wrong3: string
        }
        Update: {
          active?: boolean
          checked_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          level?: number
          level_override?: boolean
          photo_alt?: string | null
          photo_type?: string | null
          photo_url?: string | null
          plays?: number
          published?: boolean
          question?: string
          right_answer?: string
          rights?: number
          topic_id?: string
          tune?: string | null
          updated_at?: string
          wrong1?: string
          wrong2?: string
          wrong3?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          note: string | null
          profile_id: string | null
          question_id: string | null
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          note?: string | null
          profile_id?: string | null
          question_id?: string | null
          reason: string
          status?: string
        }
        Update: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          note?: string | null
          profile_id?: string | null
          question_id?: string | null
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      support_requests: {
        Row: {
          created_at: string
          email: string | null
          handled_at: string | null
          handled_by: string | null
          id: string
          message: string
          profile_id: string | null
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message: string
          profile_id?: string | null
          status?: string
          topic: string
        }
        Update: {
          created_at?: string
          email?: string | null
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message?: string
          profile_id?: string | null
          status?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_scores: {
        Row: {
          best: number
          games: number
          month: string
          profile_id: string
          topic_id: string
          wins: number
          xp: number
        }
        ComputedFields: never
        Insert: {
          best?: number
          games?: number
          month: string
          profile_id: string
          topic_id: string
          wins?: number
          xp?: number
        }
        Update: {
          best?: number
          games?: number
          month?: string
          profile_id?: string
          topic_id?: string
          wins?: number
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "topic_scores_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_scores_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          active: boolean
          audio: boolean
          category: string
          cover_url: string | null
          created_at: string
          hue: string
          icon: string
          id: string
          name: string
          sort: number
          sponsor: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          audio?: boolean
          category: string
          cover_url?: string | null
          created_at?: string
          hue?: string
          icon?: string
          id: string
          name: string
          sort?: number
          sponsor?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          audio?: boolean
          category?: string
          cover_url?: string | null
          created_at?: string
          hue?: string
          icon?: string
          id?: string
          name?: string
          sort?: number
          sponsor?: string | null
          updated_at?: string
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
      week_results: {
        Row: {
          coins: number
          created_at: string
          league_from: number
          league_to: number
          lp: number
          profile_id: string
          seen_at: string | null
          tours: NonNullable<Json>
          week: string
        }
        ComputedFields: never
        Insert: {
          coins?: number
          created_at?: string
          league_from?: number
          league_to?: number
          lp?: number
          profile_id: string
          seen_at?: string | null
          tours?: NonNullable<Json>
          week: string
        }
        Update: {
          coins?: number
          created_at?: string
          league_from?: number
          league_to?: number
          lp?: number
          profile_id?: string
          seen_at?: string | null
          tours?: NonNullable<Json>
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "week_results_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      week_scores: {
        Row: {
          best: number
          games: number
          profile_id: string
          topic_id: string
          week: string
          wins: number
          xp: number
        }
        ComputedFields: never
        Insert: {
          best?: number
          games?: number
          profile_id: string
          topic_id: string
          week: string
          wins?: number
          xp?: number
        }
        Update: {
          best?: number
          games?: number
          profile_id?: string
          topic_id?: string
          week?: string
          wins?: number
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "week_scores_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "week_scores_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ad_hit: { Args: { _campaign: string; _kind: string }; Returns: undefined }
      add_score: {
        Args: {
          _best: number
          _profile: string
          _score: number
          _topic: string
          _win: boolean
          _xp: number
        }
        Returns: undefined
      }
      admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_players: {
        Args: { _limit?: number; _q?: string }
        Returns: {
          banned: boolean
          coins: number
          country: string
          created_at: string
          id: string
          is_bot: boolean
          last_seen_at: string
          level: number
          muted: boolean
          under15: boolean
          username: string
          xp: number
        }[]
      }
      admin_set_player: {
        Args: {
          _banned?: boolean
          _grant_coins?: number
          _id: string
          _muted?: boolean
          _reset_name?: boolean
        }
        Returns: undefined
      }
      block_player: { Args: { _id: string }; Returns: undefined }
      can_track: { Args: Record<PropertyKey, never>; Returns: boolean }
      check_username: { Args: { _name: string }; Returns: string }
      close_week_if_due: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      country_board: {
        Args: { _limit?: number; _period?: string }
        Returns: {
          country: string
          is_mine: boolean
          players: number
          points: number
          rank: number
        }[]
      }
      cup_hall: {
        Args: { _limit: number }
        Returns: {
          country: string
          day: string
          is_me: boolean
          look: Json
          profile_id: string
          username: string
        }[]
      }
      daily_board: {
        Args: { _day?: string; _limit?: number }
        Returns: {
          country: string
          hits: number
          is_me: boolean
          look: Json
          profile_id: string
          rank: number
          score: number
          username: string
        }[]
      }
      daily_cleanup: { Args: Record<PropertyKey, never>; Returns: undefined }
      ensure_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          country: string
          created_at: string
          id: string
          last_seen_at: string
          league: number
          league_points: number
          level: number
          look: NonNullable<Json>
          renamed_at: string | null
          updated_at: string
          user_id: string | null
          username: string | null
          xp: number
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      follow: { Args: { _id: string }; Returns: undefined }
      game_config: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_blocked: { Args: { _a: string; _b: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      leaderboard: {
        Args: {
          _limit?: number
          _period?: string
          _scope?: string
          _topic?: string
        }
        Returns: {
          country: string
          is_me: boolean
          level: number
          look: Json
          points: number
          profile_id: string
          rank: number
          username: string
        }[]
      }
      league_name: { Args: { _league: number }; Returns: string }
      league_next: {
        Args: { _league: number; _lp: number; _promote: number; _stay: number }
        Returns: number
      }
      league_of: { Args: { _lp: number }; Returns: string }
      level_for_xp: { Args: { _xp: number }; Returns: number }
      match_ctx: {
        Args: { _match: string; _qi?: number; _uid: string }
        Returns: Json
      }
      my_data: { Args: Record<PropertyKey, never>; Returns: Json }
      my_matches: {
        Args: { _limit?: number }
        Returns: {
          finished_at: string
          match_id: string
          mode: string
          result: string
          rewards: Json
          score: number
          topic_id: string
        }[]
      }
      my_profile_id: { Args: Record<PropertyKey, never>; Returns: string }
      my_social: { Args: Record<PropertyKey, never>; Returns: Json }
      my_state: { Args: Record<PropertyKey, never>; Returns: Json }
      name_blocked: { Args: { _name: string }; Returns: boolean }
      name_leet: { Args: { _t: string }; Returns: string }
      player_cards: {
        Args: { _ids: string[] }
        Returns: {
          country: string
          id: string
          league: string
          level: number
          look: Json
          online: boolean
          username: string
        }[]
      }
      playing_now: {
        Args: { _limit: number }
        Returns: {
          country: string
          hits: number
          is_friend: boolean
          live: boolean
          look: Json
          profile_id: string
          q: number
          topic_id: string
          username: string
        }[]
      }
      public_profile: { Args: { _name: string }; Returns: Json }
      purge_idle_guests: { Args: { _limit?: number }; Returns: number }
      question_pool: {
        Args: { _players: string[]; _topic: string }
        Returns: {
          daily_ready: boolean
          fresh: boolean
          id: string
          level: number
          topic_level: number
          total: number
        }[]
      }
      question_stats_add: {
        Args: { _match: string; _seat: number }
        Returns: undefined
      }
      rank_questions: {
        Args: { _players: string[]; _topic: string }
        Returns: {
          id: string
          level: number
        }[]
      }
      redeem_beta: { Args: { _code: string }; Returns: boolean }
      report_player: {
        Args: { _id: string; _place: string; _reason: string }
        Returns: undefined
      }
      save_prefs: { Args: { _prefs: Json }; Returns: undefined }
      save_profile: {
        Args: { _country: string; _look: Json; _username: string }
        Returns: string
      }
      search_players: {
        Args: { _q: string }
        Returns: {
          country: string
          id: string
          league: string
          level: number
          look: Json
          username: string
        }[]
      }
      set_consent: {
        Args: { _ads: boolean; _adult: boolean; _analytics: boolean }
        Returns: undefined
      }
      simulate_bots: {
        Args: { _hours: number; _month: string }
        Returns: undefined
      }
      simulate_bots_if_due: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      stats_daily: {
        Args: { _days?: number }
        Returns: {
          active_players: number
          day: string
          duels_finished: number
          duels_started: number
          new_players: number
          quits: number
        }[]
      }
      stats_questions: {
        Args: { _limit?: number; _min_plays?: number }
        Returns: {
          level: number
          pct_right: number
          plays: number
          question: string
          question_id: string
          reports: number
          rights: number
          topic_id: string
        }[]
      }
      stats_retention: {
        Args: { _days?: number }
        Returns: {
          cohort: string
          d1: number
          d30: number
          d7: number
          players: number
        }[]
      }
      stats_topics: {
        Args: { _days?: number }
        Returns: {
          duels: number
          name: string
          players: number
          quit_pct: number
          quits: number
          topic_id: string
        }[]
      }
      topic_question_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          questions: number
          topic_id: string
        }[]
      }
      track: { Args: { _name: string; _props?: Json }; Returns: undefined }
      trackable: { Args: { _profile: string }; Returns: boolean }
      unblock_player: { Args: { _id: string }; Returns: undefined }
      unfollow: { Args: { _id: string }; Returns: undefined }
      week_info: { Args: Record<PropertyKey, never>; Returns: Json }
      week_start: { Args: { _t?: string }; Returns: string }
      week_tours: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "moderator"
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
      app_role: ["admin", "moderator"],
    },
  },
} as const
