export function createClient() {
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    user_metadata: {},
  };
  const owner = { id: window.testOwner, user_metadata: {} };
  const callbacks = [];
  const state = (window.testDb = {
    session: null,
    rows: {
      episodes: [],
      relationships: [],
      deep_work_state: [],
      finance_snapshots: [
        {
          data: {
            work_total: 123000,
            credit_total: 2000,
            own_total: 121000,
            payments: [{ bank: "Тестовый банк", amount: 2000 }],
            accounts_total: 121000,
            accounts: [{ bank: "Тестовый банк", rate: 15, amount: 121000 }],
          },
          updated_at: "2026-12-01T00:00:00Z",
        },
      ],
    },
    calls: [],
    delay: {},
    missing: false,
  });
  const result = (data, error = null) => ({ data, error });
  const emit = (event, session) => {
    state.session = session;
    for (const fn of callbacks) fn(event, session);
  };
  state.switch = (who) =>
    emit(
      who ? "SIGNED_IN" : "SIGNED_OUT",
      who
        ? { user: who === "owner" ? owner : user, access_token: "synthetic" }
        : null,
    );
  const auth = {
    async signInWithPassword({ email, password }) {
      if (password !== "test-password")
        return result(null, { message: "Неверные данные" });
      state.switch(email.startsWith("owner") ? "owner" : "other");
      return result({ session: state.session });
    },
    async signOut() {
      state.switch();
      return result(null);
    },
    async getSession() {
      return result({ session: state.session });
    },
    async getUser() {
      return result({ user: state.session?.user });
    },
    async updateUser({ data }) {
      if (!state.session) return result(null, { message: "No session" });
      Object.assign(state.session.user.user_metadata, data);
      return result({ user: state.session.user });
    },
    onAuthStateChange(fn) {
      callbacks.push(fn);
      queueMicrotask(() => fn("INITIAL_SESSION", state.session));
      return result(null);
    },
  };
  function from(table) {
    let action = "read",
      changes,
      id,
      revision,
      first = 0,
      limit = 500,
      cursor,
      single = false,
      selected = false;
    const q = {
      select() {
        selected = true;
        return q;
      },
      order() {
        return q;
      },
      range(a, b) {
        first = a;
        limit = b - a + 1;
        return q;
      },
      limit(n) {
        limit = n;
        return q;
      },
      or(value) {
        cursor = value;
        return q;
      },
      eq(col, v) {
        if (col === "id") id = v;
        if (col === "revision") revision = v;
        return q;
      },
      maybeSingle() {
        single = true;
        return q;
      },
      single() {
        single = true;
        return q;
      },
      insert(v) {
        action = "insert";
        changes = v;
        return q;
      },
      update(v) {
        action = "update";
        changes = v;
        return q;
      },
      delete() {
        action = "delete";
        return q;
      },
      then(resolve, reject) {
        return Promise.resolve()
          .then(async () => {
            state.calls.push({ table, action });
            const rows = state.rows[table];
            if (table === "deep_work_state") {
              if (state.deepWorkLocal) return result(null, { code: "42P01" });
              if (action === "insert") rows.push(structuredClone(changes));
              if (action === "update" && rows[0]?.revision === revision)
                Object.assign(rows[0], structuredClone(changes));
              else if (action === "update") return result(null);
              return result(structuredClone(rows[0] ?? null));
            }
            if (action === "insert") {
              rows.unshift({
                id: crypto.randomUUID(),
                created_at: new Date().toISOString(),
                ...changes,
              });
              return result(null);
            }
            if (action === "update" || action === "delete") {
              const row = state.missing
                ? undefined
                : rows.find((x) => x.id === id);
              if (row && action === "update") Object.assign(row, changes);
              if (row && action === "delete") rows.splice(rows.indexOf(row), 1);
              return result(selected && row ? { id } : null);
            }
            let rowsRead = structuredClone(rows);
            if (cursor) {
              const [, date, afterId] = cursor.match(
                /^created_at\.lt\.([^,]+),and\(created_at\.eq\.[^,]+,id\.gt\.([^)]*)\)$/,
              );
              rowsRead = rowsRead.filter(
                (x) =>
                  x.created_at < date ||
                  (x.created_at === date && x.id > afterId),
              );
            }
            if (state.delay[table])
              await new Promise((r) => setTimeout(r, state.delay[table]));
            return result(
              single
                ? (rowsRead[0] ?? null)
                : rowsRead.slice(first, first + limit),
            );
          })
          .then(resolve, reject);
      },
    };
    return q;
  }
  const functions = {
    async invoke(name, req) {
      state.calls.push({ name, action: req.body.action });
      return result({ ok: true, key: "AA" });
    },
  };
  return { auth, from, functions };
}
