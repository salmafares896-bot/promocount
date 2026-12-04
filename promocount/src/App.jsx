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
  Package,
} from 'lucide-react';

// Liste initiale par défaut (avec exemple de lots grossiste)
const PRODUITS_DEFAUT = [
  { id: 'p1', nom: 'Kinder Bueno', prixHT: 0.77, lot: 30, tva: 5.5, emoji: '🍫' },
  { id: 'p2', nom: 'Pack Sodas', prixHT: 0.35, lot: 24, tva: 5.5, emoji: '🥤' },
  { id: 'p3', nom: 'Pack Eau 1.5L', prixHT: 0.40, lot: 6, tva: 5.5, emoji: '💧' },
  { id: 'p4', nom: 'Gobelets Eco', prixHT: 0.12, lot: 50, tva: 20, emoji: '🥛' },
  { id: 'p5', nom: 'Pack Bières', prixHT: 0.58, lot: 24, tva: 20, emoji: '🍺' },
  { id: 'p6', nom: 'Sacs Poubelle', prixHT: 7.50, lot: 1, tva: 20, emoji: '🗑️' },
];

const EMOJIS_DISPO = ['🍫', '🥤', '💧', '🍺', '🍷', '🧃', '☕', '🥨', '🍕', '🍬', '🥛', '🍽️', '🗑️', '🧊', '📦'];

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

  const [produitsRapides, setProduitsRapides] = useState(() => {
    const saved = localStorage.getItem('bde_favoris');
    return saved ? JSON.parse(saved) : PRODUITS_DEFAUT;
  });

  // Taxe Promocash : 3 € HT + 20 % de TVA (= 3.60 € TTC)
  const [taxePromoActif, setTaxePromoActif] = useState(() => {
    const saved = localStorage.getItem('bde_taxe_promo_actif_v2');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [taxePromoHT, setTaxePromoHT] = useState(() => {
    const saved = localStorage.getItem('bde_taxe_promo_ht_v2');
    return saved !== null ? Number(saved) : 3; // 3 € HT par défaut
  });

  // États saisie rayon
  const [nomArticle, setNomArticle] = useState('');
  const [prixSaisi, setPrixSaisi] = useState('');
  const [tailleLot, setTailleLot] = useState(1);
  const [estHT, setEstHT] = useState(true);
  const [tauxTva, setTauxTva] = useState(5.5);
  const [quantite, setQuantite] = useState(1);

  // États gestion des produits habituels
  const [modeEditionFavoris, setModeEditionFavoris] = useState(false);
  const [ajoutFavoriOuvert, setAjoutFavoriOuvert] = useState(false);
  const [favNom, setFavNom] = useState('');
  const [favPrix, setFavPrix] = useState('');
  const [favLot, setFavLot] = useState(1);
  const [favEstHT, setFavEstHT] = useState(true);
  const [favTva, setFavTva] = useState(5.5);
  const [favEmoji, setFavEmoji] = useState('🍫');

  useEffect(() => {
    localStorage.setItem('bde_budget', budget);
    localStorage.setItem('bde_panier', JSON.stringify(panier));
    localStorage.setItem('bde_favoris', JSON.stringify(produitsRapides));
    localStorage.setItem('bde_taxe_promo_actif_v2', JSON.stringify(taxePromoActif));
    localStorage.setItem('bde_taxe_promo_ht_v2', taxePromoHT);
  }, [budget, panier, produitsRapides, taxePromoActif, taxePromoHT]);

  const ajouterRapide = (prod) => {
    if (modeEditionFavoris) return;
    const lot = prod.lot || 1;
    const prixUnitaireTTC = prod.prixHT * (1 + prod.tva / 100);
    ajouterAuPanier(prod.nom, prod.prixHT, prixUnitaireTTC, prod.tva, lot, 1);
  };

  const handleAjoutManuel = (e) => {
    e.preventDefault();
    const valeur = parseFloat(prixSaisi.replace(',', '.'));
    const lot = Math.max(1, parseInt(tailleLot, 10) || 1);
    if (!valeur || valeur <= 0) return;

    const nom = nomArticle.trim() || (lot > 1 ? `Lot x${lot} (TVA ${tauxTva}%)` : `Article TVA ${tauxTva}%`);
    const prixUnitaireHT = estHT ? valeur : valeur / (1 + tauxTva / 100);
    const prixUnitaireTTC = estHT ? valeur * (1 + tauxTva / 100) : valeur;

    ajouterAuPanier(nom, prixUnitaireHT, prixUnitaireTTC, tauxTva, lot, quantite);

    setNomArticle('');
    setPrixSaisi('');
    setTailleLot(1);
    setQuantite(1);
  };

  const ajouterAuPanier = (nom, prixUnitaireHT, prixUnitaireTTC, tva, lot, qte) => {
    const prixLotHT = prixUnitaireHT * lot;
    const prixLotTTC = prixUnitaireTTC * lot;

    setPanier((prev) => {
      const existant = prev.find(
        (item) =>
          item.nom === nom &&
          (item.lot || 1) === lot &&
          Math.abs(item.prixLotTTC - prixLotTTC) < 0.01
      );
      if (existant) {
        return prev.map((item) =>
          item.id === existant.id ? { ...item, qte: item.qte + qte } : item
        );
      }
      return [
        {
          id: Date.now(),
          nom,
          prixUnitaireHT,
          prixUnitaireTTC,
          prixLotHT,
          prixLotTTC,
          lot,
          tva,
          qte,
        },
        ...prev,
      ];
    });
  };

  const modifierQte = (id, delta) => {
    setPanier((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qte: item.qte + delta } : item))
        .filter((item) => item.qte > 0)
    );
  };

  const creerFavori = (e) => {
    e.preventDefault();
    const valeur = parseFloat(favPrix.replace(',', '.'));
    const lot = Math.max(1, parseInt(favLot, 10) || 1);
    if (!favNom.trim() || !valeur || valeur <= 0) return;

    const prixHT = favEstHT ? valeur : valeur / (1 + favTva / 100);
    const nouveau = {
      id: 'fav_' + Date.now(),
      nom: favNom.trim(),
      prixHT,
      lot,
      tva: favTva,
      emoji: favEmoji,
    };

    setProduitsRapides((prev) => [...prev, nouveau]);
    setFavNom('');
    setFavPrix('');
    setFavLot(1);
    setAjoutFavoriOuvert(false);
  };

  const epinglerDepuisChariot = (item) => {
    const dejaPresent = produitsRapides.some((p) => p.nom.toLowerCase() === item.nom.toLowerCase());
    if (dejaPresent) return;

    setProduitsRapides((prev) => [
      ...prev,
      {
        id: 'fav_' + Date.now(),
        nom: item.nom,
        prixHT: item.prixUnitaireHT ?? item.prixHT,
        lot: item.lot || 1,
        tva: item.tva,
        emoji: '⭐',
      },
    ]);
  };

  const supprimerFavori = (id) => {
    setProduitsRapides((prev) => prev.filter((p) => p.id !== id));
  };

  // Calculs globaux des articles
  const articlesHT = panier.reduce((acc, item) => {
    const lotHT = item.prixLotHT ?? item.prixHT * (item.lot || 1);
    return acc + lotHT * item.qte;
  }, 0);

  const articlesTTC = panier.reduce((acc, item) => {
    const lotTTC = item.prixLotTTC ?? item.prixTTC * (item.lot || 1);
    return acc + lotTTC * item.qte;
  }, 0);

  // Taxe Promocash : 3 € HT + 20% TVA (= 3.60 € TTC) appliquée dès qu'il y a au moins 1 article
  const fraisPromoHT = taxePromoActif && panier.length > 0 ? taxePromoHT : 0;
  const fraisPromoTTC = fraisPromoHT * 1.20;

  const totalFinalHT = articlesHT + fraisPromoHT;
  const totalFinalTTC = articlesTTC + fraisPromoTTC;
  const totalFinalTVA = totalFinalTTC - totalFinalHT;

  const resteBudget = budget - totalFinalTTC;
  const pourcentageUtilise = budget > 0 ? Math.min(100, Math.max(0, (totalFinalTTC / budget) * 100)) : 100;

  // Aperçu du prix de l'article en cours de saisie
  const calculApercuBouton = () => {
    const val = parseFloat(prixSaisi.replace(',', '.'));
    if (!val || val <= 0) return null;
    const lot = Math.max(1, parseInt(tailleLot, 10) || 1);
    const unitaireTTC = estHT ? val * (1 + tauxTva / 100) : val;
    return (unitaireTTC * lot * quantite).toFixed(2);
  };

  const apercuTTC = calculApercuBouton();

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
            <div className="flex justify-between items-center mb-3">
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

            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-xs font-medium text-indigo-200/80 mb-0.5">
                  {resteBudget >= 0 ? 'Reste disponible' : 'Dépassement budget !'}
                </p>
                <p className="text-4xl font-black tracking-tight tabular-nums">
                  {resteBudget.toFixed(2)} <span className="text-xl font-bold opacity-80">€</span>
                </p>
              </div>

              <div className="text-right space-y-0.5 bg-black/25 px-3 py-2 rounded-2xl border border-white/5">
                <div className="flex justify-end gap-2 text-[11px] text-slate-300">
                  <span>HT</span>
                  <span className="font-semibold text-white tabular-nums">{totalFinalHT.toFixed(2)} €</span>
                </div>
                <div className="flex justify-end gap-2 text-[11px] text-slate-300">
                  <span>TVA</span>
                  <span className="font-semibold text-amber-300 tabular-nums">+{totalFinalTVA.toFixed(2)} €</span>
                </div>
                <div className="border-t border-white/10 pt-1 flex justify-end gap-2 text-xs font-extrabold text-emerald-400">
                  <span>Total TTC</span>
                  <span className="tabular-nums">{totalFinalTTC.toFixed(2)} €</span>
                </div>
              </div>
            </div>

            {/* BARRE TAXE PROMOCASH (3 € HT + 20% TVA = 3.60 € TTC) */}
            <div className="flex items-center justify-between bg-white/10 rounded-xl px-2.5 py-1.5 mb-3 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setTaxePromoActif(!taxePromoActif)}
                className="flex items-center gap-2 font-bold text-left"
              >
                <span
                  className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                    taxePromoActif ? 'bg-emerald-400 justify-end' : 'bg-white/20 justify-start'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-slate-900 block" />
                </span>
                <span className={taxePromoActif ? 'text-white' : 'text-slate-400'}>
                  Taxe Promocash
                </span>
              </button>

              {taxePromoActif && (
                <div className="flex items-center gap-1.5 tabular-nums">
                  <input
                    type="number"
                    step="0.5"
                    value={taxePromoHT}
                    onChange={(e) => setTaxePromoHT(Math.max(0, Number(e.target.value)))}
                    className="w-10 bg-black/30 rounded-lg px-1.5 py-0.5 text-right font-extrabold text-white focus:outline-none"
                  />
                  <span className="text-[11px] text-indigo-200">
                    € HT <span className="text-white/60">+20%</span> ={' '}
                    <strong className="text-emerald-300">{(taxePromoHT * 1.2).toFixed(2)} €</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Barre de progression du budget */}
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

            <input
              type="text"
              placeholder="Nom du produit (ex: Kinder Bueno)"
              value={nomArticle}
              onChange={(e) => setNomArticle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-2xl px-3.5 py-2.5 text-sm transition"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">
                  Prix unité ({estHT ? 'HT' : 'TTC'})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.77"
                    value={prixSaisi}
                    onChange={(e) => setPrixSaisi(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-2xl pl-3 pr-7 py-2.5 text-base font-black text-right tabular-nums transition"
                    required
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">
                  Vendu par lot de
                </label>
                <div className="relative">
                  <Package size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500" />
                  <input
                    type="number"
                    min="1"
                    inputMode="numeric"
                    value={tailleLot}
                    onChange={(e) => setTailleLot(e.target.value)}
                    className="w-full bg-indigo-50/50 border border-indigo-200/80 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-2xl pl-8 pr-8 py-2.5 text-base font-black text-right text-indigo-900 tabular-nums transition"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 font-bold text-xs">u.</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[10px] font-bold text-slate-400 shrink-0">Lots :</span>
              {[1, 6, 12, 24, 30, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTailleLot(preset)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition ${
                    Number(tailleLot) === preset
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset === 1 ? 'À l’unité (1)' : `x${preset}`}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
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

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400">Qté :</span>
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                  <button
                    type="button"
                    onClick={() => setQuantite(Math.max(1, quantite - 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-slate-700 shadow-xs active:scale-90 transition"
                  >
                    <Minus size={13} strokeWidth={2.5} />
                  </button>
                  <span className="w-8 text-center text-sm font-black tabular-nums">{quantite}</span>
                  <button
                    type="button"
                    onClick={() => setQuantite(quantite + 1)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-slate-700 shadow-xs active:scale-90 transition"
                  >
                    <Plus size={13} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-indigo-600/20 transition-all text-sm flex items-center justify-center gap-2"
            >
              <span>Ajouter au chariot</span>
              {apercuTTC && (
                <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs font-extrabold tabular-nums">
                  {apercuTTC} € TTC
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

                <input
                  type="text"
                  placeholder="Nom (ex: Kinder Bueno)"
                  value={favNom}
                  onChange={(e) => setFavNom(e.target.value)}
                  className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500"
                  required
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-indigo-800/70 mb-0.5">
                      Prix unité ({favEstHT ? 'HT' : 'TTC'})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="0.77"
                      value={favPrix}
                      onChange={(e) => setFavPrix(e.target.value)}
                      className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs font-black text-right focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-indigo-800/70 mb-0.5">
                      Unités par lot
                    </label>
                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      placeholder="30"
                      value={favLot}
                      onChange={(e) => setFavLot(e.target.value)}
                      className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs font-black text-right focus:outline-none focus:border-indigo-500"
                    />
                  </div>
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

            <div className="grid grid-cols-3 gap-2.5">
              {produitsRapides.map((prod) => {
                const lot = prod.lot || 1;
                const ttcLot = prod.prixHT * (1 + prod.tva / 100) * lot;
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

                    {lot > 1 && !modeEditionFavoris && (
                      <span className="absolute top-2 left-2 bg-indigo-100 text-indigo-700 text-[9px] font-black px-1.5 py-0.5 rounded-md">
                        x{lot}
                      </span>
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
                      <span className="text-xs font-black text-indigo-600 mt-1 tabular-nums">{ttcLot.toFixed(2)} €</span>
                      <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                        {lot > 1 ? `${prod.prixHT.toFixed(2)}€ × ${lot}` : `${prod.prixHT.toFixed(2)}€ HT`}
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
                  const lot = item.lot || 1;
                  const unitHT = item.prixUnitaireHT ?? item.prixHT;
                  const lotTTC = item.prixLotTTC ?? item.prixTTC * lot;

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
                          {lot > 1 && (
                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                              Lot ×{lot}
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border shrink-0 ${
                              TVA_STYLES[item.tva]?.badge || 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.tva}%
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 tabular-nums pl-5">
                          {lot > 1
                            ? `${unitHT.toFixed(2)}€ HT × ${lot} → ${lotTTC.toFixed(2)}€ TTC/lot`
                            : `${unitHT.toFixed(2)}€ HT • ${lotTTC.toFixed(2)}€ TTC/u`}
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
                          {(lotTTC * item.qte).toFixed(2)} €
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