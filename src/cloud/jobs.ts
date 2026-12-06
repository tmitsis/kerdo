import { supabase } from '../lib/supabase';

export type JobSummary = {
  id: string;
  name: string;
  client: string;
  location: string;
  price_cents: number;
  status: 'active' | 'done';
  created_at: string;
  cost_cents: number;
  paid_cents: number;
};

export type Move = { id: string; date: string; title: string; detail: string; cents: number };

/** Stops with a clear error if Supabase returned one. */
function ok<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export async function listJobs(businessId: string, status: 'active' | 'done' | 'all') {
  let q = supabase
    .from('job_summaries')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });
  if (status !== 'all') q = q.eq('status', status);
  return ok<JobSummary[]>(await q) ?? [];
}

export async function addJob(
  businessId: string,
  j: { name: string; client: string; location: string; priceCents: number; advanceCents: number; date: string },
) {
  const job = ok<{ id: string }>(
    await supabase
      .from('jobs')
      .insert({ business_id: businessId, name: j.name, client: j.client, location: j.location, price_cents: j.priceCents, created_at: j.date })
      .select('id')
      .single(),
  );
  if (j.advanceCents > 0) {
    ok(await supabase.from('payments').insert({
      business_id: businessId, job_id: job.id, date: j.date, amount_cents: j.advanceCents, note: 'Προκαταβολή',
    }));
  }
  return job.id;
}

export async function getJob(id: string) {
  return ok<JobSummary | null>(await supabase.from('job_summaries').select('*').eq('id', id).maybeSingle());
}

export async function jobBreakdown(id: string) {
  const rows = ok<{ category: string; n: number; cents: number }[]>(
    await supabase.from('job_costs').select('category, n, cents').eq('job_id', id).order('cents', { ascending: false }),
  ) ?? [];
  return rows.map((r) => ({ label: `${r.category} · ${r.n}`, cents: r.cents }));
}

export async function jobMoves(id: string) {
  return ok<Move[]>(
    await supabase.from('job_moves').select('id, date, title, detail, cents').eq('job_id', id).order('date', { ascending: false }),
  ) ?? [];
}

export async function addPayment(businessId: string, jobId: string, cents: number, note: string, date: string) {
  ok(await supabase.from('payments').insert({ business_id: businessId, job_id: jobId, date, amount_cents: cents, note }));
}

export async function setJobStatus(id: string, status: 'active' | 'done') {
  ok(await supabase.from('jobs').update({ status }).eq('id', id));
}