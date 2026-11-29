import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

import {
  SUPABASE_URL,
  SUPABASE_KEY
} from "./config.js";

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

  for (let offset = 0; ; offset += size) {
    const { data, error } = await db
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + size - 1);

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
  const { error } = await db
    .from(table)
    .update(record)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteRecord(table, id) {
  const { error } = await db
    .from(table)
    .delete()
    .eq("id", id);
  if (error) throw error;
}
