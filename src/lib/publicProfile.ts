import { supabase } from "@/integrations/supabase/client";

// What anybody may see about a player (/u/<name>), signed in or not: no private fields.
export type PublicTopic = { id: string; name: string; level: number; live: boolean };
export type PublicProfile = {
  id: string;
  username: string;
  look: Record<string, number>;
  country: string;
  level: number;
  league: string;
  topics: PublicTopic[];
};

export async function fetchPublicProfile(name: string): Promise<PublicProfile | null> {
  const r = await supabase.rpc("public_profile", { _name: name });
  if (r.error) throw new Error("The profile could not be loaded.");
  return (r.data as PublicProfile | null) ?? null;
}
