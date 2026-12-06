import { supabase } from './supabase';

export type Business = { id: string; name: string; role: 'owner' | 'foreman' | 'accountant' };

/** The logged-in user's business (or null if they don't have one yet). */
export async function myBusiness(userId: string): Promise<Business | null> {
  const { data, error } = await supabase
    .from('members')
    .select('role, businesses(id, name)')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const b = data.businesses as unknown as { id: string; name: string };
  return { id: b.id, name: b.name, role: data.role as Business['role'] };
}

/** Creates a business with the user as owner. */
export async function createBusiness(name: string, ownerName: string) {
  const { data, error } = await supabase.rpc('create_business', {
    business_name: name,
    owner_name: ownerName,
  });
  if (error) throw error;
  return data as string;
}