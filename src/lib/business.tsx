import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from './auth';
import { supabase } from './supabase';

export type Business = { id: string; name: string; role: 'owner' | 'foreman' | 'accountant' };

type BusinessState = { business: Business | null; loading: boolean; refresh: () => Promise<void> };

const BusinessContext = createContext<BusinessState>({ business: null, loading: true, refresh: async () => {} });

async function myBusiness(userId: string): Promise<Business | null> {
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

export async function createBusiness(name: string, ownerName: string) {
  const { data, error } = await supabase.rpc('create_business', { business_name: name, owner_name: ownerName });
  if (error) throw error;
  return data as string;
}

/** Loads the business of whoever is logged in, and gives it to every screen. */
export function BusinessProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!session) {
      setBusiness(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setBusiness(await myBusiness(session.user.id));
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <BusinessContext.Provider value={{ business, loading, refresh }}>{children}</BusinessContext.Provider>;
}

export const useBusiness = () => useContext(BusinessContext);