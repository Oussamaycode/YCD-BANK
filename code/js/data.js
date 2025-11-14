(function () {
  const STORAGE_KEY = "YCD_BANK_DATA";
  const SESSION_KEY = "currentUser";
  const LEGACY_KEY = "YCD_Bank";

  const emptyState = {
    user: null,
    accounts: [],
    cards: [],
    beneficiaries: [],
    transactions: []
  };

  function getSession() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY));
      if (!session || typeof session.index !== "number") {
        return null;
      }
      return session;
    } catch (error) {
      console.warn("Session invalide", error);
      return null;
    }
  }

  function hydrateFromLegacy() {
    const session = getSession();
    if (!session) return null;

    try {
      const legacyData = JSON.parse(localStorage.getItem(LEGACY_KEY)) || [];
      const legacyUser = legacyData[session.index];

      if (!legacyUser) {
        return null;
      }

      const fullName = `${legacyUser.prenom || ""} ${legacyUser.nom || ""}`.trim() || "Mon compte";
      const accounts = (legacyUser.comptes || []).map((compte, index) => ({
        id: compte.id || `account-${index}`,
        label: compte.type ? `Compte ${compte.type}` : `Compte ${index + 1}`,
        rib: compte.rib || "--",
        balanceMAD: Number(compte.credit) || 0,
        currency: (compte.devise || "MAD").toUpperCase()
      }));

      const cards = (legacyUser.cartes || []).map((card, index) => ({
        id: card.id || `card-${index}`,
        label: card.type || `Carte ${index + 1}`,
        brand: card.reseau || "Visa",
        holder: card.titulaire || fullName,
        expiry: card.expiration || "--/--",
        maskedNumber: card.numero || "**** **** **** ****",
        balanceMAD: Number(card.solde) || accounts[index]?.balanceMAD || 0,
        status: (card.statut || "ACTIVE").toUpperCase(),
        limit: Number(card.plafond) || 0
      }));

      const beneficiaries = (legacyUser.beneficiaires || []).map((benef, index) => ({
        id: benef.id || `benef-${index}`,
        name: benef.nom || benef.name || "Bénéficiaire",
        rib: benef.rib || "--",
        type: benef.type || "Interne"
      }));

      const transactions = (legacyUser.transactions || legacyUser.operations || []).map((op, index) => ({
        id: op.id || `tx-${index}`,
        type: op.type || "Opération",
        beneficiaire: op.cible || op.beneficiaire || "--",
        amount: Number(op.montant) || 0,
        currency: (op.devise || "MAD").toUpperCase(),
        date: op.date || ""
      }));

      return {
        user: {
          name: fullName,
          phone: legacyUser.telephone || "--",
          email: legacyUser.mail || "--",
          language: legacyUser.language || "fr"
        },
        accounts,
        cards,
        beneficiaries,
        transactions
      };
    } catch (error) {
      console.warn("Impossible de synchroniser les données héritées", error);
      return null;
    }
  }

  function getStoredData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const legacy = hydrateFromLegacy();
        const initial = legacy || { ...emptyState };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }

      const parsed = JSON.parse(raw);
      if (!parsed.user) {
        const legacy = hydrateFromLegacy();
        if (legacy) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
          return legacy;
        }
      }

      return parsed;
    } catch (error) {
      console.warn("Impossible de lire les données locales, réinitialisation.", error);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(emptyState));
      return { ...emptyState };
    }
  }

  function setStoredData(payload) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload || emptyState));
  }

  function requireSession() {
    const session = getSession();
    if (!session) {
      window.location.href = "connexion.html";
    }
    return session;
  }

  function syncLegacyIntoStore() {
    const legacy = hydrateFromLegacy();
    if (legacy) {
      setStoredData(legacy);
    } else {
      setStoredData({ ...emptyState });
    }
    return legacy;
  }

  window.YCD_DATA_KEY = STORAGE_KEY;
  window.YCD_getData = () => getStoredData();
  window.YCD_setData = (payload) => setStoredData(payload);
  window.YCD_updateData = (updater) => {
    const current = getStoredData();
    const updated = typeof updater === "function" ? updater({ ...current }) : current;
    setStoredData(updated);
    return updated;
  };
  window.YCD_requireSession = () => requireSession();
  window.YCD_syncLegacy = () => syncLegacyIntoStore();
})();
