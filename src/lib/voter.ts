"use client";

/** Marca anónima en el navegador (`ct_votos`) para no contar dos veces un voto o un "Me sirvió". */
type Store = {
  id: string;
  likes: Record<string, true>;
  votes: Record<string, true>;
  takes: Record<string, true>;
};
const KEY = "ct_votos";

export function loadVoter(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null") as Store | null;
    if (s?.id)
      return {
        id: s.id,
        likes: s.likes ?? {},
        votes: s.votes ?? {},
        takes: s.takes ?? {},
      };
  } catch {}
  const fresh: Store = {
    id: crypto.randomUUID(),
    likes: {},
    votes: {},
    takes: {},
  };
  saveVoter(fresh);
  return fresh;
}

export function saveVoter(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function markVoter(
  kind: "likes" | "votes" | "takes",
  id: string,
  on: boolean,
) {
  const s = loadVoter();
  if (on) s[kind][id] = true;
  else delete s[kind][id];
  saveVoter(s);
  return s;
}
