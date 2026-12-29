"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, type LineArtSettings } from "./lineart/types";

export interface Draft {
  id: string;
  /**
   * Empreinte du contenu de la photo. Redéposer le même fichier redonne la
   * même clé, donc les dessins déjà produits sont retrouvés au lieu d'être
   * regénérés.
   */
  photoKey: string;
  fileName: string;
  /** Dimensions de la photo source, après orientation EXIF. */
  width: number;
  height: number;
  settings: LineArtSettings;
  createdAt: number;
}

/**
 * Un dessin produit par le modèle.
 *
 * Il entre dans la galerie dès la génération, verrouillé : c'est un essai,
 * filigrané. `unlocked` passe à true quand un crédit a été dépensé pour lui —
 * le fichier livré est alors exactement le même, jamais régénéré. C'est tout
 * l'intérêt de le garder : le modèle ne redonne pas deux fois la même image.
 */
export interface GalleryItem {
  id: string;
  /** La photo dont il est issu : plusieurs essais peuvent la partager. */
  photoKey: string;
  fileName: string;
  createdAt: number;
  settings: LineArtSettings;
  unlocked: boolean;
  /**
   * Référence de l'original côté serveur.
   *
   * Absente sur les dessins produits avant que les originaux ne quittent le
   * navigateur : ceux-là gardent leur fichier en local et se débloquent par
   * l'ancien chemin. On avait promis de pouvoir payer plus tard sans
   * redessiner — ce n'est pas un déploiement qui va reprendre la promesse.
   */
  oeuvreId?: string;
}

export interface AccountState {
  loaded: boolean;
  authConfigured: boolean;
  signedIn: boolean;
  credits: number;
  user: { name: string | null; email: string | null; image: string | null } | null;
}

const EMPTY_ACCOUNT: AccountState = {
  loaded: false,
  authConfigured: true,
  signedIn: false,
  credits: 0,
  user: null,
};

/**
 * Au-delà, un dessin mis de côté n'attend plus de paiement : un achat fait
 * plus tard ne le concerne sans doute pas, et lui prendre un crédit serait
 * une mauvaise surprise (T-052). Il reste dans la galerie.
 */
export const DUREE_ATTENTE_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * Ce qu'on retient d'une photo à l'autre. Le recadrage et l'effacement du
 * décor, eux, ne se reportent pas : ils dépendent de la photo.
 */
export type SettingsPreset = Pick<LineArtSettings, "detail" | "stroke">;

interface AppState {
  items: GalleryItem[];
  draft: Draft | null;

  /**
   * L'essai que l'utilisateur veut débloquer, mis de côté avant de partir
   * payer. Il est persisté, donc il survit à l'aller-retour vers Stripe : au
   * retour, l'écran de remerciement sait quel dessin livrer.
   */
  pendingUnlockId: string | null;
  /** Quand il a été mis de côté. Voir `DUREE_ATTENTE_MS`. */
  pendingUnlockAt: number | null;

  /** Derniers réglages choisis, réappliqués à la prochaine photo. */
  lastSettings: SettingsPreset;

  /** Compte et solde de crédits : lus du serveur, jamais persistés ici. */
  account: AccountState;
  refreshAccount: () => Promise<AccountState>;
  setCredits: (credits: number) => void;

  setDraft: (draft: Draft) => void;
  patchDraft: (patch: Partial<Draft>) => void;
  setSettings: (settings: LineArtSettings) => void;
  clearDraft: () => void;
  upsertItem: (item: GalleryItem) => void;
  markUnlocked: (id: string) => void;
  removeItem: (id: string) => void;
  /** `depuis` : pour remettre de côté un dessin sans rajeunir son attente. */
  setPendingUnlock: (id: string | null, depuis?: number | null) => void;
}

/**
 * Une entrée de galerie telle qu'elle a pu être écrite par une version
 * antérieure : `draftId` a été renommé `photoKey`, et `unlocked` n'existait
 * pas. C'est la forme que la migration reçoit et produit.
 */
type LegacyItem = Omit<GalleryItem, "photoKey" | "unlocked"> &
  Partial<Pick<GalleryItem, "photoKey" | "unlocked">> & { draftId?: string };

const CLE_STOCKAGE = "trait-de-famille";

/** Vrai le temps d'une mise à jour qui ne doit pas atteindre le disque. */
let sansEcrire = false;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      items: [],
      draft: null,
      pendingUnlockId: null,
      pendingUnlockAt: null,
      account: EMPTY_ACCOUNT,
      lastSettings: {
        detail: DEFAULT_SETTINGS.detail,
        stroke: DEFAULT_SETTINGS.stroke,
      },

      refreshAccount: async () => {
        try {
          const response = await fetch("/api/me", { cache: "no-store" });
          const data = await response.json();
          const account: AccountState = {
            loaded: true,
            authConfigured: Boolean(data?.authConfigured),
            signedIn: Boolean(data?.signedIn),
            credits: Number(data?.credits ?? 0),
            user: data?.user ?? null,
          };
          set({ account });
          return account;
        } catch {
          const account = { ...get().account, loaded: true };
          set({ account });
          return account;
        }
      },

      setCredits: (credits) =>
        set((s) => ({ account: { ...s.account, credits } })),

      setDraft: (draft) => set({ draft }),

      patchDraft: (patch) =>
        set((s) => (s.draft ? { draft: { ...s.draft, ...patch } } : s)),

      setSettings: (settings) =>
        set((s) => ({
          draft: s.draft ? { ...s.draft, settings } : s.draft,
          lastSettings: { detail: settings.detail, stroke: settings.stroke },
        })),

      clearDraft: () => set({ draft: null }),

      // Le plus récent en tête : c'est aussi ce qui fait que la recherche
      // d'un essai par réglages tombe sur la dernière version générée.
      upsertItem: (item) =>
        set((s) => ({
          items: [item, ...s.items.filter((existing) => existing.id !== item.id)],
        })),

      markUnlocked: (id) =>
        set((s) => ({
          items: s.items.map((item) =>
            item.id === id ? { ...item, unlocked: true } : item,
          ),
          // Débloqué, d'où que ce soit : il n'attend plus de paiement.
          ...(s.pendingUnlockId === id
            ? { pendingUnlockId: null, pendingUnlockAt: null }
            : {}),
        })),

      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((item) => item.id !== id) })),

      setPendingUnlock: (id, depuis = Date.now()) =>
        set({ pendingUnlockId: id, pendingUnlockAt: id ? depuis : null }),
    }),
    {
      name: CLE_STOCKAGE,
      version: 4,
      storage: createJSONStorage(() => {
        const disque = window.localStorage;
        return {
          getItem: (cle) => disque.getItem(cle),
          setItem: (cle, valeur) => {
            if (!sansEcrire) disque.setItem(cle, valeur);
          },
          removeItem: (cle) => disque.removeItem(cle),
        };
      }),
      // Le solde de crédits vient du serveur : rien de sensible en localStorage.
      partialize: (state) => ({
        items: state.items,
        draft: state.draft,
        lastSettings: state.lastSettings,
        pendingUnlockId: state.pendingUnlockId,
        pendingUnlockAt: state.pendingUnlockAt,
      }),
      // Sans fonction de migration, Zustand jette tout l'état persisté quand
      // la version change : les galeries existantes disparaîtraient.
      migrate: (persisted, version) => {
        const state = persisted as Omit<Partial<AppState>, "items" | "draft"> & {
          items?: LegacyItem[];
          draft?: (Draft & { photoKey?: string }) | null;
        };

        let items = state.items ?? [];
        let draft = state.draft ?? null;

        // Jusqu'à la v1, seuls les coloriages payés entraient dans la galerie.
        if (version < 2) {
          items = items.map((item) => ({ ...item, unlocked: true }));
        }

        // En v2, les dessins étaient groupés par brouillon ; en v3 ils le sont
        // par empreinte de photo, pour retrouver ceux d'un fichier redéposé.
        // Les anciens gardent leur identifiant de brouillon : il ne
        // correspondra à aucune empreinte, ils ne seront donc jamais proposés
        // comme doublon — mais ils restent tous là.
        if (version < 3) {
          items = items.map(({ draftId, ...item }) => ({
            ...item,
            photoKey: item.photoKey ?? draftId ?? item.id,
          }));
          // Le brouillon en cours, lui, n'a pas d'empreinte. On l'abandonne
          // plutôt que d'inventer une clé qui ferait tomber sur le dessin
          // d'une autre photo : l'utilisateur redépose la sienne.
          if (draft && !draft.photoKey) draft = null;
        }

        // Avant la v4, la mise de côté n'était pas datée. Elle prend la date de
        // ce chargement : un acheteur dont le paiement vient d'échouer ne doit
        // pas perdre son dessin.
        let pendingUnlockAt = state.pendingUnlockAt ?? null;
        if (version < 4) {
          pendingUnlockAt = state.pendingUnlockId ? Date.now() : null;
        }

        return { ...state, items, draft, pendingUnlockAt } as AppState;
      },
    },
  ),
);

/**
 * Reprend les dessins payés dans un autre onglet. La mémoire de celui-ci les
 * ignore, et sa prochaine écriture les remettrait tous en essai (T-054).
 *
 * On ne relit que ça : recharger tout l'état changerait aussi le brouillon,
 * sous une photo déjà affichée. Et on n'écrit rien : la mémoire de cet onglet
 * est peut-être périmée, elle effacerait les dessins ajoutés par l'autre.
 */
export function reprendrePayes() {
  let payes: Set<string>;
  try {
    const { state } = JSON.parse(localStorage.getItem(CLE_STOCKAGE) ?? "{}");
    const gardes: GalleryItem[] = state?.items ?? [];
    payes = new Set(gardes.filter((item) => item.unlocked).map((item) => item.id));
  } catch {
    return;
  }
  const { items } = useAppStore.getState();
  if (!items.some((item) => !item.unlocked && payes.has(item.id))) return;
  sansEcrire = true;
  try {
    useAppStore.setState({
      items: items.map((item) =>
        payes.has(item.id) ? { ...item, unlocked: true } : item,
      ),
    });
  } finally {
    sansEcrire = false;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener?.("storage", (event) => {
    if (event.key === CLE_STOCKAGE) reprendrePayes();
  });
}

/** Vrai si la mise de côté est trop vieille pour valoir encore. */
export function attenteExpiree(depuis: number | null): boolean {
  return depuis === null || Date.now() - depuis > DUREE_ATTENTE_MS;
}

/**
 * Un essai verrouillé attend-il encore son paiement ? Il a pu être supprimé,
 * débloqué, ou oublié trop longtemps : ne rien en promettre alors.
 */
export function dessinEnAttente(
  s: Pick<AppState, "items" | "pendingUnlockId" | "pendingUnlockAt">,
): boolean {
  return (
    !attenteExpiree(s.pendingUnlockAt) &&
    s.items.some((item) => item.id === s.pendingUnlockId && !item.unlocked)
  );
}

/**
 * Vrai une fois le localStorage relu. Évite les écarts serveur/client au
 * premier rendu (et les redirections déclenchées sur un état encore vide).
 */
export function useHydrated(): boolean {
  // Toujours false au premier rendu : le serveur ne connaît pas le
  // localStorage, on évite ainsi toute divergence d'hydratation.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    return useAppStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  return hydrated;
}

/** Charge l'état du compte au montage, et le renvoie. */
export function useAccount(): AccountState {
  const account = useAppStore((s) => s.account);
  const refreshAccount = useAppStore((s) => s.refreshAccount);

  useEffect(() => {
    if (!account.loaded) void refreshAccount();
  }, [account.loaded, refreshAccount]);

  return account;
}

/**
 * Réglages d'une nouvelle photo : on repart des derniers choix de trait et de
 * détail, sans reprendre le cadrage ni l'effacement de décor de la précédente.
 */
export function newDraftSettings(): LineArtSettings {
  const { detail, stroke } = useAppStore.getState().lastSettings;
  return { detail, stroke };
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}
