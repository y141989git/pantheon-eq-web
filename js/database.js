import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";

import {
  SUPABASE_URL,
  SUPABASE_KEY
} from "./config.js?v=164";

export const db = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

export async function login(email, password) {
  const { data, error } =
    await db.auth.signInWithPassword({
      email, password
    });
  if (error) throw error;
  return data;
}

export async function logout() {
  const { error } = await db.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } =
    await db.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getRecords(table) {
  const records = [];
  const size = 500;

  for (;;) {
    let query = db.from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .limit(size);

    const last = records.at(-1);
    if (last) {
      query = query.or(
        `created_at.lt.${last.created_at},and(created_at.eq.${last.created_at},id.gt.${last.id})`
      );
    }

    const { data, error } = await query;
    if (error) throw error;
    records.push(...data);
    if (data.length < size) break;
  }
  return records;
}

export async function addRecord(table, record) {
  const { error } =
    await db.from(table).insert(record);
  if (error) throw error;
}

export async function editRecord(table, id, record) {
  const { data, error } = await db
    .from(table)
    .update(record)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Запись больше недоступна");
}

export async function deleteRecord(table, id) {
  const { data, error } = await db
    .from(table)
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Запись больше недоступна");
}
