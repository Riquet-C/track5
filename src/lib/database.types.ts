
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "albums": {
                  Row: {
                    "cover_url": string,"deezer_id": number,"era_color": string,"id": number,"position": number,"release_date": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cover_url": string,"deezer_id": number,"era_color"?: string,"id"?: never,"position": number,"release_date": string,"title": string
                  }
                  Update: {
                    "cover_url"?: string,"deezer_id"?: number,"era_color"?: string,"id"?: never,"position"?: number,"release_date"?: string,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"challenge_items": {
                  Row: {
                    "album_label": string | null,"challenge_id": number,"note": string | null,"position": number,"track_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "album_label"?: string | null,"challenge_id": number,"note"?: string | null,"position": number,"track_id": number
                  }
                  Update: {
                    "album_label"?: string | null,"challenge_id"?: number,"note"?: string | null,"position"?: number,"track_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "challenge_items_challenge_id_fkey"
      columns: ["challenge_id"]
isOneToOne: false
      referencedRelation: "challenges"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "challenge_items_track_id_fkey"
      columns: ["track_id"]
isOneToOne: false
      referencedRelation: "tracks"
      referencedColumns: ["id"]
    }
                  ]
                },"challenge_rankings": {
                  Row: {
                    "challenge_id": number,"rank": number,"track_id": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "challenge_id": number,"rank": number,"track_id": number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "challenge_id"?: number,"rank"?: number,"track_id"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "challenge_rankings_challenge_id_track_id_fkey"
      columns: ["challenge_id","track_id"]
isOneToOne: false
      referencedRelation: "challenge_items"
      referencedColumns: ["challenge_id","track_id"]
    }
                  ]
                },"challenges": {
                  Row: {
                    "description": string,"episode_number": number,"episode_url": string,"id": number,"position": number,"slug": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description": string,"episode_number": number,"episode_url": string,"id"?: never,"position": number,"slug": string,"title": string
                  }
                  Update: {
                    "description"?: string,"episode_number"?: number,"episode_url"?: string,"id"?: never,"position"?: number,"slug"?: string,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"ratings": {
                  Row: {
                    "tier": Database["public"]['Enums']["rating_tier"],"track_id": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "tier": Database["public"]['Enums']["rating_tier"],"track_id": number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "tier"?: Database["public"]['Enums']["rating_tier"],"track_id"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ratings_track_id_fkey"
      columns: ["track_id"]
isOneToOne: false
      referencedRelation: "tracks"
      referencedColumns: ["id"]
    }
                  ]
                },"tier_points": {
                  Row: {
                    "points": number,"tier": Database["public"]['Enums']["rating_tier"]
                  }
                  ComputedFields: never
                  Insert: {
                    "points": number,"tier": Database["public"]['Enums']["rating_tier"]
                  }
                  Update: {
                    "points"?: number,"tier"?: Database["public"]['Enums']["rating_tier"]
                  }
                  Relationships: [
                    
                  ]
                },"tracks": {
                  Row: {
                    "album_id": number,"deezer_id": number,"duration_seconds": number,"id": number,"title": string,"track_number": number | null,"youtube_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "album_id": number,"deezer_id": number,"duration_seconds": number,"id"?: never,"title": string,"track_number"?: number | null,"youtube_id"?: string | null
                  }
                  Update: {
                    "album_id"?: number,"deezer_id"?: number,"duration_seconds"?: number,"id"?: never,"title"?: string,"track_number"?: number | null,"youtube_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tracks_album_id_fkey"
      columns: ["album_id"]
isOneToOne: false
      referencedRelation: "albums"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tracks_album_id_fkey"
      columns: ["album_id"]
isOneToOne: false
      referencedRelation: "my_album_scores"
      referencedColumns: ["album_id"]
    }
                  ]
                }
          }
          Views: {
            "my_album_scores": {
                  Row: {
                    "album_id": number,"cover_url": string,"position": number,"rated_count": number | null,"score": number | null,"title": string,"track_count": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "global_album_ranking":
{ Args: Record<PropertyKey, never>; Returns: {
              "album_id": number,"average_score": number,"cover_url": string,"title": string,"voter_count": number,"weighted_score": number
            }[]
                           },
"global_challenge_ranking":
{ Args: { "target_challenge_id": number }; Returns: {
              "average_rank": number,"track_id": number,"voter_count": number
            }[]
                           },
"global_song_tier_counts":
{ Args: { "max_songs": number,"requested_tier": Database["public"]['Enums']["rating_tier"] }; Returns: {
              "album_title": string,"cover_url": string,"deezer_id": number,"title": string,"track_id": number,"vote_count": number
            }[]
                           },
"global_voter_count":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"save_challenge_ranking":
{ Args: { "ranked_track_ids": (number)[],"target_challenge_id": number }; Returns: undefined
                           }
          }
          Enums: {
            "rating_tier": "top10"|"favorite"|"banger"|"ok"|"skip"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "rating_tier": ["top10", "favorite", "banger", "ok", "skip"]
          }
        }
} as const
