import { db } from "./database.js?v=167";

export function installAccountPreferences({ getAccount, getRevision }) {
  const $ = (selector) => document.querySelector(selector);

  // V0.9.15 — account menu preferences
  let menuSyncRunning = false,
    menuSyncAgain = false;
  const menuKey = (id) => "eq-menu-pending:" + id;
  async function syncMenuOrder() {
    if (!getAccount() || !navigator.onLine) return;
    if (menuSyncRunning) {
      menuSyncAgain = true;
      return;
    }
    menuSyncRunning = true;
    const id = getAccount();
    try {
      const { data, error } = await db.auth.getUser();
      if (error) throw error;
      if (getAccount() !== id || data.user?.id !== id) return;
      const remote = data.user.user_metadata?.eq_menu_order;
      let pending = null;
      try {
        pending = JSON.parse(localStorage.getItem(menuKey(id)) || "null");
      } catch {}
      if (pending && (!remote || pending.changedAt > remote.changedAt)) {
        const { error } = await db.auth.updateUser({
          data: { eq_menu_order: pending },
        });
        if (error) throw error;
      } else if (
        (remote && !pending) ||
        (remote && pending && remote.changedAt >= pending.changedAt)
      ) {
        window.eqApplyMenuOrder?.(remote.order);
      }
      if (
        pending &&
        JSON.parse(localStorage.getItem(menuKey(id)) || "null")?.changedAt ===
          pending.changedAt
      )
        localStorage.removeItem(menuKey(id));
    } catch (e) {
      console.warn("Menu sync:", e.message);
    } finally {
      menuSyncRunning = false;
      if (menuSyncAgain) {
        menuSyncAgain = false;
        syncMenuOrder();
      }
    }
  }
  window.addEventListener("eq-menu-changed", (e) => {
    if (!getAccount()) return;
    const id = getAccount();
    const old = JSON.parse(localStorage.getItem(menuKey(id)) || "null");
    localStorage.setItem(
      menuKey(id),
      JSON.stringify({
        order: e.detail,
        changedAt: Math.max(Date.now(), (old?.changedAt || 0) + 1),
      }),
    );
    syncMenuOrder();
  });
  db.auth.onAuthStateChange((event, s) => {
    if (s && ["INITIAL_SESSION", "SIGNED_IN"].includes(event))
      setTimeout(syncMenuOrder, 0);
  });
  window.addEventListener("online", syncMenuOrder);
  window.addEventListener("focus", syncMenuOrder);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncMenuOrder();
  });
  setInterval(() => {
    if (!document.hidden) syncMenuOrder();
  }, 30000);

  // Merge purchases by ID and keep explicit deletion markers across devices.
  let coffeeUser = null;
  let coffeeLocal = null;
  let coffeeBusy = false;
  let coffeeAgain = false;

  function coffeeNormalize(value) {
    return {
      entries: (Array.isArray(value?.entries) ? value.entries : []).map(
        (entry) => ({ ...entry, id: entry.id || entry.at + ":" + entry.price }),
      ),
      deleted: Array.isArray(value?.deleted) ? value.deleted : [],
      price: Number.isFinite(value?.price) ? value.price : 100,
      changedAt: value?.changedAt || 0,
    };
  }

  function coffeeMerge(a, b) {
    a = coffeeNormalize(a);
    b = coffeeNormalize(b);
    const removed = new Set([...a.deleted, ...b.deleted]);
    const purchases = new Map();
    for (const entry of [...a.entries, ...b.entries]) {
      const previous = purchases.get(entry.id);
      if (
        !removed.has(entry.id) &&
        (!previous || (entry.updatedAt || 0) > (previous.updatedAt || 0))
      ) {
        purchases.set(entry.id, entry);
      }
    }
    return {
      price: a.changedAt >= b.changedAt ? a.price : b.price,
      changedAt: Math.max(a.changedAt, b.changedAt),
      entries: [...purchases.values()].sort(
        (x, y) => x.at.localeCompare(y.at) || x.id.localeCompare(y.id),
      ),
      deleted: [...removed].sort(),
    };
  }

  async function syncCoffee() {
    if (!coffeeUser || !navigator.onLine || !coffeeLocal) return;
    if (coffeeBusy) {
      coffeeAgain = true;
      return;
    }
    coffeeBusy = true;
    const id = coffeeUser;
    const revision = getRevision();
    try {
      const { data, error } = await db.auth.getUser();
      if (error) throw error;
      if (
        revision !== getRevision() ||
        coffeeUser !== id ||
        data.user?.id !== id
      )
        return;
      const remote = coffeeNormalize(data.user.user_metadata?.eq_coffee);
      const merged = coffeeMerge(coffeeLocal, remote);
      coffeeLocal = merged;
      window.eqCoffeeApply?.(merged);
      if (
        JSON.stringify(merged) !== JSON.stringify(coffeeMerge(remote, remote))
      ) {
        const { error } = await db.auth.updateUser({
          data: { eq_coffee: merged },
        });
        if (error) throw error;
      }
      if (revision === getRevision())
        $("#coffee-status").textContent = "Синхронизировано";
    } catch {
      if (revision === getRevision())
        $("#coffee-status").textContent = "Синхронизация ожидается";
    } finally {
      coffeeBusy = false;
      if (coffeeAgain) {
        coffeeAgain = false;
        syncCoffee();
      }
    }
  }

  window.addEventListener("eq-coffee-changed", (event) => {
    if (!coffeeUser || coffeeUser !== getAccount()) return;
    const next = coffeeMerge(event.detail, coffeeLocal);
    if (JSON.stringify(next) === JSON.stringify(coffeeLocal)) return;
    coffeeLocal = next;
    window.eqCoffeeApply?.(next);
    syncCoffee();
  });
  db.auth.onAuthStateChange((_, current) => {
    const id = current?.user.id ?? null;
    if (id === coffeeUser) return;
    coffeeUser = id;
    $("#coffee-status").textContent = "";
    if (id) {
      coffeeLocal = coffeeNormalize(window.eqCoffeeAccount?.(id));
      setTimeout(syncCoffee, 0);
    } else {
      coffeeLocal = null;
      window.eqCoffeeLogout?.();
    }
  });
  window.addEventListener("online", syncCoffee);
  window.addEventListener("focus", syncCoffee);
  setInterval(() => {
    if (!document.hidden) syncCoffee();
  }, 15000);

  // Account favorites, per-item last-write-wins with deletion markers.
  let favUser = null,
    favLocal = [],
    favBusy = false,
    favAgain = false;
  function favMerge(a, b) {
    const map = new Map();
    for (const x of [...(a || []), ...(b || [])]) {
      const old = map.get(x.id);
      if (
        !old ||
        x.updatedAt > old.updatedAt ||
        (x.updatedAt === old.updatedAt && x.deleted && !old.deleted)
      )
        map.set(x.id, x);
    }
    return [...map.values()].sort((x, y) => x.id.localeCompare(y.id));
  }
  async function syncFavorites() {
    if (!getAccount() || !favUser || !navigator.onLine) return;
    if (favBusy) {
      favAgain = true;
      return;
    }
    favBusy = true;
    const id = favUser;
    try {
      const { data, error } = await db.auth.getUser();
      if (error) throw error;
      if (favUser !== id || getAccount() !== id || data.user?.id !== id) return;
      const remote = data.user.user_metadata?.eq_favorites || [];
      const merged = favMerge(favLocal, remote);
      favLocal = merged;
      window.eqFavoritesApply?.(merged);
      if (JSON.stringify(merged) !== JSON.stringify(favMerge(remote, []))) {
        const { error } = await db.auth.updateUser({
          data: { eq_favorites: merged },
        });
        if (error) throw error;
      }
      if (favUser === id)
        $("#favorites-status").textContent = "Синхронизировано";
    } catch (e) {
      if (favUser === id)
        $("#favorites-status").textContent = "Ожидается синхронизация";
    } finally {
      favBusy = false;
      if (favAgain) {
        favAgain = false;
        syncFavorites();
      }
    }
  }
  window.addEventListener("eq-favorites-changed", (e) => {
    if (favUser !== getAccount() || !favUser) return;
    favLocal = favMerge(favLocal, e.detail);
    syncFavorites();
  });
  db.auth.onAuthStateChange((event, s) => {
    if (!s) {
      favUser = null;
      favLocal = [];
      window.eqFavoritesLogout?.();
      return;
    }
    if (favUser !== s.user.id) {
      favUser = s.user.id;
      $("#favorites-status").textContent = "";
      favLocal = window.eqFavoritesAccount?.(favUser) || [];
      setTimeout(syncFavorites, 0);
    }
  });
  window.addEventListener("online", syncFavorites);
  window.addEventListener("focus", syncFavorites);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncFavorites();
  });
  setInterval(() => {
    if (!document.hidden) syncFavorites();
  }, 15000);
}
