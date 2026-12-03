import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  Calculator,
  Sparkles,
  Receipt,
  Star,
  Pencil,
  X,
  Check,
} from 'lucide-react';

// Liste initiale par défaut (uniquement au premier lancement)
const PRODUITS_DEFAUT = [
  { id: 'p1', nom: 'Pack Sodas', prixHT: 8.50, tva: 5.5, emoji: '🥤' },
  { id: 'p2', nom: 'Pack Eau 1.5L', prixHT: 2.40, tva: 5.5, emoji: '💧' },
  { id: 'p3', nom: 'Gobelets (x50)', prixHT: 6.00, tva: 20, emoji: '🥛' },
  { id: 'p4', nom: 'Snacks / Chips', prixHT: 1.80, tva: 5.5, emoji: '🥨' },
  { id: 'p5', nom: 'Pack Bières', prixHT: 14.00, tva: 20, emoji: '🍺' },
  { id: 'p6', nom: 'Sacs Poubelle', prixHT: 7.50, tva: 20, emoji: '🗑️' },
];

const EMOJIS_DISPO = ['🥤', '💧', '🍺', '🍷', '🧃', '☕', '🥨', '🍕', '🍬', '🥛', '🍽️', '🗑️', '🧊', '📦'];

const TVA_STYLES = {
  5.5: { badge: 'bg-emerald-500/15 text-emerald-700 border-emerald-200', active: 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-200' },
  10: { badge: 'bg-amber-500/15 text-amber-700 border-amber-200', active: 'bg-amber-500 text-white border-amber-500 shadow-amber-200' },
  20: { badge: 'bg-violet-500/15 text-violet-700 border-violet-200', active: 'bg-violet-600 text-white border-violet-600 shadow-violet-200' },
};

export default function App() {
  const [budget, setBudget] = useState(() => Number(localStorage.getItem('bde_budget')) || 250);
  
  const [panier, setPanier] = useState(() => {
    const saved = localStorage.getItem('bde_panier');
    return saved ? JSON.parse(saved) : [];
  });

  // Produits habituels sauvegardés sur l'appareil
  const [produitsRapides, setProduitsRapides] = useState(() => {
    const saved = localStorage.getItem('bde_favoris');
    return saved ? JSON.parse(saved) : PRODUITS_DEFAUT;
  });

  // États saisie rayon
  const [nomArticle, setNomArticle] = useState('');
  const [prixSaisi, setPrixSaisi] = useState('');
  const [estHT, setEstHT] = useState(true);
  const [tauxTva, setTauxTva] = useState(5.5);
  const [quantite, setQuantite] = useState(1);

  // États gestion des produits habituels
  const [modeEditionFavoris, setModeEditionFavoris] = useState(false);
  const [ajoutFavoriOuvert, setAjoutFavoriOuvert] = useState(false);
  const [favNom, setFavNom] = useState('');
  const [favPrix, setFavPrix] = useState('');
  const [favEstHT, setFavEstHT] = useState(true);
  const [favTva, setFavTva] = useState(5.5);
  const [favEmoji, setFavEmoji] = useState('🥤');

  useEffect(() => {
    localStorage.setItem('bde_budget', budget);
    localStorage.setItem('bde_panier', JSON.stringify(panier));
    localStorage.setItem('bde_favoris', JSON.stringify(produitsRapides));
  }, [budget, panier, produitsRapides]);

  const ajouterRapide = (prod) => {
    if (modeEditionFavoris) return;
    const prixTTC = prod.prixHT * (1 + prod.tva / 100);
    ajouterAuPanier(prod.nom, prod.prixHT, prixTTC, prod.tva, 1);
  };

  const handleAjoutManuel = (e) => {
    e.preventDefault();
    const valeur = parseFloat(prixSaisi.replace(',', '.'));
    if (!valeur || valeur <= 0) return;

    const nom = nomArticle.trim() || `Article TVA ${tauxTva}%`;
    const prixHT = estHT ? valeur : valeur / (1 + tauxTva / 100);
    const prixTTC = estHT ? valeur * (1 + tauxTva / 100) : valeur;

    ajouterAuPanier(nom, prixHT, prixTTC, tauxTva, quantite);
    setNomArticle('');
    setPrixSaisi('');
    setQuantite(1);
  };

  const ajouterAuPanier = (nom, prixHT, prixTTC, tva, qte) => {
    setPanier((prev) => {
      const existant = prev.find((item) => item.nom === nom && Math.abs(item.prixTTC - prixTTC) < 0.01);
      if (existant) {
        return prev.map((item) =>
          item.id === existant.id ? { ...item, qte: item.qte + qte } : item
        );
      }
      return [{ id: Date.now(), nom, prixHT, prixTTC, tva, qte }, ...prev];
    });
  };

  const modifierQte = (id, delta) => {
    setPanier((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qte: item.qte + delta } : item))
        .filter((item) => item.qte > 0)
    );
  };

  // Créer un nouveau produit habituel depuis le formulaire dédié
  const creerFavori = (e) => {
    e.preventDefault();
    const valeur = parseFloat(favPrix.replace(',', '.'));
    if (!favNom.trim() || !valeur || valeur <= 0) return;

    const prixHT = favEstHT ? valeur : valeur / (1 + favTva / 100);
    const nouveau = {
      id: 'fav_' + Date.now(),
      nom: favNom.trim(),
      prixHT,
      tva: favTva,
      emoji: favEmoji,
    };

    setProduitsRapides((prev) => [...prev, nouveau]);
    setFavNom('');
    setFavPrix('');
    setAjoutFavoriOuvert(false);
  };

  // Épingler un article déjà présent dans le chariot vers les favoris
  const epinglerDepuisChariot = (item) => {
    const dejaPresent = produitsRapides.some((p) => p.nom.toLowerCase() === item.nom.toLowerCase());
    if (dejaPresent) return;

    setProduitsRapides((prev) => [
      ...prev,
      {
        id: 'fav_' + Date.now(),
        nom: item.nom,
        prixHT: item.prixHT,
        tva: item.tva,
        emoji: '⭐',
      },
    ]);
  };

  const supprimerFavori = (id) => {
    setProduitsRapides((prev) => prev.filter((p) => p.id !== id));
  };

  const totalHT = panier.reduce((acc, item) => acc + item.prixHT * item.qte, 0);
  const totalTTC = panier.reduce((acc, item) => acc + item.prixTTC * item.qte, 0);
  const totalTVA = totalTTC - totalHT;
  const resteBudget = budget - totalTTC;
  const pourcentageUtilise = budget > 0 ? Math.min(100, Math.max(0, (totalTTC / budget) * 100)) : 100;

  return (
    <div className="min-h-screen bg-slate-100/90 text-slate-800 font-sans pb-24 selection:bg-indigo-100">
      <div className="max-w-md mx-auto min-h-screen bg-slate-50 shadow-2xl shadow-slate-200/80 border-x border-slate-200/60">
        
        {/* HEADER / CARTE BUDGET PREMIUM */}
        <div className="sticky top-0 z-20 p-3 bg-slate-50/85 backdrop-blur-md">
          <div
            className={`rounded-3xl p-5 text-white shadow-xl transition-all duration-500 ${
              resteBudget >= 0
                ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 shadow-indigo-950/20'
                : 'bg-gradient-to-br from-rose-600 via-red-600 to-rose-700 shadow-red-600/30'
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                  <Sparkles size={15} className="text-indigo-300" />
                </div>
                <span className="font-black tracking-tight text-lg bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                  PromoCount
                </span>
              </div>

              <label className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 transition px-3 py-1.5 rounded-xl border border-white/10 cursor-text">
                <span className="text-[11px] uppercase tracking-wider text-indigo-200 font-semibold">Budget</span>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-14 bg-transparent text-right font-extrabold text-sm text-white focus:outline-none"
                />
                <span className="text-xs font-bold text-indigo-300">€</span>
              </label>
            </div>

            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-xs font-medium text-indigo-200/80 mb-0.5">
                  {resteBudget >= 0 ? 'Reste disponible' : 'Dépassement budget !'}
                </p>
                <p className="text-4xl font-black tracking-tight tabular-nums">
                  {resteBudget.toFixed(2)} <span className="text-xl font-bold opacity-80">€</span>
                </p>
              </div>

              <div className="text-right space-y-1 bg-black/20 px-3 py-2 rounded-2xl border border-white/5">
                <div className="flex justify-end gap-2 text-[11px] text-slate-300">
                  <span>HT</span>
                  <span className="font-semibold text-white tabular-nums">{totalHT.toFixed(2)} €</span>
                </div>
                <div className="flex justify-end gap-2 text-[11px] text-slate-300">
                  <span>TVA</span>
                  <span className="font-semibold text-amber-300 tabular-nums">+{totalTVA.toFixed(2)} €</span>
                </div>
                <div className="border-t border-white/10 pt-1 flex justify-end gap-2 text-xs font-extrabold text-emerald-400">
                  <span>TTC</span>
                  <span className="tabular-nums">{totalTTC.toFixed(2)} €</span>
                </div>
              </div>
            </div>

            <div className="w-full h-2 bg-black/30 rounded-full overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  resteBudget < 0
                    ? 'bg-white'
                    : pourcentageUtilise > 80
                    ? 'bg-amber-400'
                    : 'bg-gradient-to-r from-indigo-400 to-emerald-400'
                }`}
                style={{ width: `${pourcentageUtilise}%` }}
              />
            </div>
          </div>
        </div>

        <div className="px-4 space-y-6 mt-2">
          {/* SECTION 1 : CALCULATEUR EN RAYON */}
          <form
            onSubmit={handleAjoutManuel}
            className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calculator size={14} className="text-indigo-600" /> Saisie rayon
              </h2>

              <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setEstHT(true)}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    estHT ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Prix HT
                </button>
                <button
                  type="button"
                  onClick={() => setEstHT(false)}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    !estHT ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Prix TTC
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              <input
                type="text"
                placeholder="Nom (ex: Jus d'orange)"
                value={nomArticle}
                onChange={(e) => setNomArticle(e.target.value)}
                className="col-span-3 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-2xl px-3.5 py-3 text-sm transition"
              />
              <div className="col-span-2 relative">
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={prixSaisi}
                  onChange={(e) => setPrixSaisi(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-2xl pl-3 pr-7 py-3 text-base font-black text-right tabular-nums transition"
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">€</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {[5.5, 10, 20].map((taux) => {
                  const isSelected = tauxTva === taux;
                  return (
                    <button
                      key={taux}
                      type="button"
                      onClick={() => setTauxTva(taux)}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                        isSelected
                          ? `${TVA_STYLES[taux].active} shadow-sm scale-105`
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {taux}%
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                <button
                  type="button"
                  onClick={() => setQuantite(Math.max(1, quantite - 1))}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-slate-700 shadow-xs active:scale-90 transition"
                >
                  <Minus size={14} strokeWidth={2.5} />
                </button>
                <span className="w-9 text-center text-sm font-black tabular-nums">{quantite}</span>
                <button
                  type="button"
                  onClick={() => setQuantite(quantite + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-slate-700 shadow-xs active:scale-90 transition"
                >
                  <Plus size={14} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-indigo-600/20 transition-all text-sm flex items-center justify-center gap-2"
            >
              <span>Ajouter au chariot</span>
              {prixSaisi && (
                <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs font-extrabold tabular-nums">
                  {(
                    (estHT
                      ? parseFloat(prixSaisi.replace(',', '.')) * (1 + tauxTva / 100)
                      : parseFloat(prixSaisi.replace(',', '.'))) * quantite
                  ).toFixed(2)}{' '}
                  € TTC
                </span>
              )}
            </button>
          </form>

          {/* SECTION 2 : PRODUITS HABITUELS PERSONNALISABLES */}
          <div>
            <div className="flex justify-between items-center mb-2.5 px-1">
              <h2 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                Produits habituels ({produitsRapides.length})
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAjoutFavoriOuvert(!ajoutFavoriOuvert);
                    setModeEditionFavoris(false);
                  }}
                  className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                >
                  <Plus size={13} strokeWidth={2.5} /> Nouveau
                </button>
                {produitsRapides.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setModeEditionFavoris(!modeEditionFavoris);
                      setAjoutFavoriOuvert(false);
                    }}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition ${
                      modeEditionFavoris
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-500 hover:bg-slate-200/70'
                    }`}
                  >
                    {modeEditionFavoris ? <><Check size={13} /> OK</> : <><Pencil size={12} /> Gérer</>}
                  </button>
                )}
              </div>
            </div>

            {/* MINI FORMULAIRE D'AJOUT DE PRODUIT HABITUEL */}
            {ajoutFavoriOuvert && (
              <form
                onSubmit={creerFavori}
                className="animate-item bg-indigo-50/70 border border-indigo-200 p-3.5 rounded-2xl mb-3 space-y-3"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold text-indigo-900">Enregistrer un produit habituel</span>
                  <button
                    type="button"
                    onClick={() => setAjoutFavoriOuvert(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Choix d'emoji */}
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {EMOJIS_DISPO.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setFavEmoji(em)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 transition ${
                        favEmoji === em ? 'bg-indigo-600 shadow-sm scale-110' : 'bg-white border border-slate-200'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-5 gap-2">
                  <input
                    type="text"
                    placeholder="Nom (ex: Fût Blonde)"
                    value={favNom}
                    onChange={(e) => setFavNom(e.target.value)}
                    className="col-span-3 bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    placeholder={favEstHT ? 'Prix HT €' : 'Prix TTC €'}
                    value={favPrix}
                    onChange={(e) => setFavPrix(e.target.value)}
                    className="col-span-2 bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs font-black text-right focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1">
                    {[5.5, 10, 20].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFavTva(t)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                          favTva === t ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {t}%
                      </button>
                    ))}
                  </div>

                  <div className="flex bg-white p-0.5 rounded-lg border border-indigo-200 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setFavEstHT(true)}
                      className={`px-2 py-0.5 rounded-md ${favEstHT ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
                    >
                      HT
                    </button>
                    <button
                      type="button"
                      onClick={() => setFavEstHT(false)}
                      className={`px-2 py-0.5 rounded-md ${!favEstHT ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
                    >
                      TTC
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs hover:bg-indigo-700"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            )}

            {/* GRILLE DES PRODUITS HABITUELS */}
            <div className="grid grid-cols-3 gap-2.5">
              {produitsRapides.map((prod) => {
                const ttc = prod.prixHT * (1 + prod.tva / 100);
                return (
                  <div key={prod.id} className="relative">
                    {modeEditionFavoris && (
                      <button
                        type="button"
                        onClick={() => supprimerFavori(prod.id)}
                        className="absolute -top-1.5 -right-1.5 z-10 w-6 h-6 bg-rose-600 text-white rounded-full shadow-md flex items-center justify-center hover:bg-rose-700 active:scale-90 transition"
                      >
                        <X size={13} strokeWidth={3} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => ajouterRapide(prod)}
                      className={`w-full group bg-white p-3 rounded-2xl border shadow-xs flex flex-col items-center text-center transition-all ${
                        modeEditionFavoris
                          ? 'border-rose-200 opacity-85'
                          : 'border-slate-200/80 hover:border-indigo-300 active:scale-95'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-2xl bg-slate-50 group-hover:bg-indigo-50 flex items-center justify-center text-xl mb-1.5 transition-colors">
                        {prod.emoji}
                      </div>
                      <span className="text-xs font-bold text-slate-700 line-clamp-1">{prod.nom}</span>
                      <span className="text-xs font-black text-indigo-600 mt-1 tabular-nums">{ttc.toFixed(2)} €</span>
                      <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                        {prod.prixHT.toFixed(2)}€ HT
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 3 : TICKET / CHARIOT EN COURS */}
          <div>
            <div className="flex justify-between items-center mb-2.5 px-1">
              <h2 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Receipt size={14} className="text-slate-500" /> Chariot ({panier.reduce((a, b) => a + b.qte, 0)})
              </h2>
              {panier.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm('Vider tout le panier ?')) setPanier([]);
                  }}
                  className="text-xs text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold transition"
                >
                  <RotateCcw size={12} /> Vider
                </button>
              )}
            </div>

            {panier.length === 0 ? (
              <div className="text-center py-10 px-4 bg-white rounded-3xl border border-dashed border-slate-300">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <ShoppingCart size={22} />
                </div>
                <p className="text-sm font-bold text-slate-600">Chariot vide</p>
                <p className="text-xs text-slate-400 mt-1">
                  Scanne les prix en rayon ou clique sur un produit habituel ci-dessus.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {panier.map((item) => {
                  const estDejaFavori = produitsRapides.some(
                    (p) => p.nom.toLowerCase() === item.nom.toLowerCase()
                  );
                  return (
                    <div
                      key={item.id}
                      className="animate-item bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex justify-between items-center gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => epinglerDepuisChariot(item)}
                            title={estDejaFavori ? 'Déjà dans tes produits habituels' : 'Enregistrer comme produit habituel'}
                            className={`shrink-0 transition ${
                              estDejaFavori ? 'text-amber-400' : 'text-slate-300 hover:text-amber-400'
                            }`}
                          >
                            <Star size={14} fill={estDejaFavori ? 'currentColor' : 'none'} />
                          </button>
                          <p className="font-bold text-sm text-slate-800 truncate">{item.nom}</p>
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border shrink-0 ${
                              TVA_STYLES[item.tva]?.badge || 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.tva}%
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 tabular-nums pl-5">
                          {item.prixHT.toFixed(2)}€ HT •{' '}
                          <span className="font-semibold text-slate-600">{item.prixTTC.toFixed(2)}€ TTC/u</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl">
                          <button
                            onClick={() => modifierQte(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-slate-600 transition"
                          >
                            {item.qte === 1 ? <Trash2 size={13} className="text-rose-500" /> : <Minus size={13} />}
                          </button>
                          <span className="w-6 text-center text-xs font-black tabular-nums">{item.qte}</span>
                          <button
                            onClick={() => modifierQte(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-slate-600 transition"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <span className="font-black text-sm w-16 text-right tabular-nums text-slate-900">
                          {(item.prixTTC * item.qte).toFixed(2)} €
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}