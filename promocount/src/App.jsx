import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  Star,
  Pencil,
  X,
  Check,
  Package,
  Heart,
} from 'lucide-react';

const PRODUITS_DEFAUT = [
  { id: 'p1', nom: 'Kinder Bueno', prixHT: 0.77, lot: 30, tva: 5.5, emoji: '🍫' },
  { id: 'p2', nom: 'Pack Sodas', prixHT: 0.35, lot: 24, tva: 5.5, emoji: '🥤' },
  { id: 'p3', nom: 'Pack Eau 1.5L', prixHT: 0.40, lot: 6, tva: 5.5, emoji: '💧' },
  { id: 'p4', nom: 'Gobelets Eco', prixHT: 0.12, lot: 50, tva: 20, emoji: '🥛' },
  { id: 'p5', nom: 'Pack Bières', prixHT: 0.58, lot: 24, tva: 20, emoji: '🍺' },
  { id: 'p6', nom: 'Sacs Poubelle', prixHT: 7.50, lot: 1, tva: 20, emoji: '🗑️' },
];

const EMOJIS_DISPO = ['🍫', '🥤', '💧', '🍺', '🍷', '🧃', '☕', '🥨', '🍕', '🍬', '🥛', '🍽️', '🗑️', '🧊', '🎀'];

const TVA_STYLES = {
  5.5: { badge: 'bg-emerald-100 text-emerald-700 border-emerald-300', active: 'bg-emerald-400 text-white border-emerald-600' },
  10: { badge: 'bg-amber-100 text-amber-700 border-amber-300', active: 'bg-amber-400 text-white border-amber-600' },
  20: { badge: 'bg-purple-100 text-purple-700 border-purple-300', active: 'bg-purple-500 text-white border-purple-700' },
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

  const [taxePromoActif, setTaxePromoActif] = useState(() => {
    const saved = localStorage.getItem('bde_taxe_promo_actif_v2');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [taxePromoHT, setTaxePromoHT] = useState(() => {
    const saved = localStorage.getItem('bde_taxe_promo_ht_v2');
    return saved !== null ? Number(saved) : 3;
  });

  const [nomArticle, setNomArticle] = useState('');
  const [prixSaisi, setPrixSaisi] = useState('');
  const [tailleLot, setTailleLot] = useState(1);
  const [estHT, setEstHT] = useState(true);
  const [tauxTva, setTauxTva] = useState(5.5);
  const [quantite, setQuantite] = useState(1);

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

    const nom = nomArticle.trim() || (lot > 1 ? `Lot x${lot} (${tauxTva}%)` : `Article ${tauxTva}%`);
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
        emoji: '🎀',
      },
    ]);
  };

  const supprimerFavori = (id) => {
    setProduitsRapides((prev) => prev.filter((p) => p.id !== id));
  };

  const articlesHT = panier.reduce((acc, item) => {
    const lotHT = item.prixLotHT ?? item.prixHT * (item.lot || 1);
    return acc + lotHT * item.qte;
  }, 0);

  const articlesTTC = panier.reduce((acc, item) => {
    const lotTTC = item.prixLotTTC ?? item.prixTTC * (item.lot || 1);
    return acc + lotTTC * item.qte;
  }, 0);

  const fraisPromoHT = taxePromoActif && panier.length > 0 ? taxePromoHT : 0;
  const fraisPromoTTC = fraisPromoHT * 1.20;

  const totalFinalHT = articlesHT + fraisPromoHT;
  const totalFinalTTC = articlesTTC + fraisPromoTTC;
  const totalFinalTVA = totalFinalTTC - totalFinalHT;

  const resteBudget = budget - totalFinalTTC;
  const pourcentageUtilise = budget > 0 ? Math.min(100, Math.max(0, (totalFinalTTC / budget) * 100)) : 100;

  const calculApercuBouton = () => {
    const val = parseFloat(prixSaisi.replace(',', '.'));
    if (!val || val <= 0) return null;
    const lot = Math.max(1, parseInt(tailleLot, 10) || 1);
    const unitaireTTC = estHT ? val * (1 + tauxTva / 100) : val;
    return (unitaireTTC * lot * quantite).toFixed(2);
  };

  const apercuTTC = calculApercuBouton();

  return (
    <div className="min-h-screen pb-24 selection:bg-pink-200">
      <div className="max-w-md mx-auto min-h-screen px-3 pt-3 space-y-5">
        
        {/* FENÊTRE 1 : BUDGET & COMPTEUR FAÇON CONSOLE RÉTRO */}
        <div className="sticky top-2 z-20 kawaii-window">
          {/* Barre de titre façon OS Y2K */}
          <div className="kawaii-titlebar">
            <div className="flex items-center gap-2">
              <span className="text-base">🩷</span>
              <span className="font-pixel text-xs font-bold text-purple-950 tracking-wide">
                PROMOCOUNT.EXE
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-5 h-5 rounded bg-white/80 border-2 border-pink-400 flex items-center justify-center text-[10px] font-bold text-pink-600">_</span>
              <span className="w-5 h-5 rounded bg-white/80 border-2 border-pink-400 flex items-center justify-center text-[10px] font-bold text-pink-600">♡</span>
              <span className="w-5 h-5 rounded bg-pink-500 border-2 border-pink-700 flex items-center justify-center text-[10px] font-bold text-white">×</span>
            </div>
          </div>

          {/* Contenu de la fenêtre Budget */}
          <div className={`p-4 transition-colors ${resteBudget >= 0 ? 'bg-[#fff9fc]' : 'bg-rose-100'}`}>
            <div className="flex justify-between items-center mb-3">
              {/* Cœurs de vie façon jeu rétro */}
              <div className="flex items-center gap-1">
                {[0.25, 0.5, 0.75, 1].map((seuil, idx) => {
                  const ratioRestant = budget > 0 ? resteBudget / budget : 0;
                  const actif = ratioRestant >= (1 - seuil);
                  return (
                    <Heart
                      key={idx}
                      size={16}
                      className={actif ? 'text-pink-500 fill-pink-500' : 'text-pink-200 fill-pink-100'}
                    />
                  );
                })}
                <span className="font-pixel text-[10px] text-purple-700 ml-1">HP</span>
              </div>

              <label className="flex items-center gap-1.5 bg-purple-100/80 border-2 border-purple-300 px-2.5 py-1 rounded-xl cursor-text">
                <span className="font-pixel text-[10px] text-purple-800">BUDGET:</span>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-14 bg-transparent text-right font-pixel font-bold text-xs text-pink-600 focus:outline-none"
                />
                <span className="font-pixel text-xs text-purple-800">€</span>
              </label>
            </div>

            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="font-pixel text-[10px] text-purple-600 mb-1">
                  {resteBudget >= 0 ? '★ RESTE DISPO :' : '⚠ GAME OVER BUDGET !'}
                </p>
                <p className={`font-pixel text-3xl font-bold tabular-nums ${resteBudget >= 0 ? 'text-pink-600' : 'text-red-600'}`}>
                  {resteBudget.toFixed(2)}€
                </p>
              </div>

              <div className="text-right space-y-0.5 bg-purple-50 px-3 py-2 rounded-xl border-2 border-purple-200">
                <div className="flex justify-end gap-2 text-[11px] font-bold text-purple-700">
                  <span>HT</span>
                  <span className="tabular-nums">{totalFinalHT.toFixed(2)}€</span>
                </div>
                <div className="flex justify-end gap-2 text-[11px] font-bold text-pink-500">
                  <span>TVA</span>
                  <span className="tabular-nums">+{totalFinalTVA.toFixed(2)}€</span>
                </div>
                <div className="border-t-2 border-dashed border-purple-200 pt-1 flex justify-end gap-2 text-xs font-extrabold text-purple-950">
                  <span>TTC</span>
                  <span className="tabular-nums">{totalFinalTTC.toFixed(2)}€</span>
                </div>
              </div>
            </div>

            {/* Taxe Promocash (3€ HT + 20% = 3.60€) */}
            <div className="flex items-center justify-between bg-pink-50 rounded-xl px-2.5 py-1.5 mb-3 border-2 border-pink-200 text-xs">
              <button
                type="button"
                onClick={() => setTaxePromoActif(!taxePromoActif)}
                className="flex items-center gap-2 font-bold text-left"
              >
                <span
                  className={`w-8 h-4 rounded-full border-2 border-pink-400 p-0.5 transition-colors flex items-center ${
                    taxePromoActif ? 'bg-pink-400 justify-end' : 'bg-white justify-start'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white block" />
                </span>
                <span className={taxePromoActif ? 'text-purple-900 font-bold' : 'text-purple-400'}>
                  Taxe Promocash
                </span>
              </button>

              {taxePromoActif && (
                <div className="flex items-center gap-1 tabular-nums">
                  <input
                    type="number"
                    step="0.5"
                    value={taxePromoHT}
                    onChange={(e) => setTaxePromoHT(Math.max(0, Number(e.target.value)))}
                    className="w-9 bg-white border border-pink-300 rounded-lg px-1 py-0.5 text-right font-bold text-pink-600 focus:outline-none"
                  />
                  <span className="text-[11px] font-bold text-purple-700">
                    € HT <span className="text-pink-400">+20%</span> ={' '}
                    <strong className="text-pink-600">{(taxePromoHT * 1.2).toFixed(2)}€</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Barre de progression Pixel */}
            <div className="w-full h-3.5 bg-white border-2 border-pink-400 rounded-full overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  resteBudget < 0
                    ? 'bg-red-500'
                    : pourcentageUtilise > 80
                    ? 'bg-amber-400'
                    : 'bg-gradient-to-r from-purple-400 via-pink-400 to-pink-500'
                }`}
                style={{ width: `${pourcentageUtilise}%` }}
              />
            </div>
          </div>
        </div>

        {/* FENÊTRE 2 : SAISIE EN RAYON */}
        <form onSubmit={handleAjoutManuel} className="kawaii-window">
          <div className="kawaii-titlebar">
            <span className="font-pixel text-[11px] font-bold text-purple-950">✦ AJOUTER ARTICLE</span>
            <div className="flex bg-white/80 p-0.5 rounded-lg border-2 border-pink-400 text-[10px] font-pixel">
              <button
                type="button"
                onClick={() => setEstHT(true)}
                className={`px-2 py-0.5 rounded transition ${
                  estHT ? 'bg-pink-500 text-white' : 'text-purple-700'
                }`}
              >
                HT
              </button>
              <button
                type="button"
                onClick={() => setEstHT(false)}
                className={`px-2 py-0.5 rounded transition ${
                  !estHT ? 'bg-pink-500 text-white' : 'text-purple-700'
                }`}
              >
                TTC
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <input
              type="text"
              placeholder="Nom du produit (ex: Kinder Bueno) ♡"
              value={nomArticle}
              onChange={(e) => setNomArticle(e.target.value)}
              className="w-full bg-white border-2 border-purple-200 focus:border-pink-400 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm font-bold text-purple-900 placeholder:text-purple-300"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-pixel text-[9px] text-purple-600 mb-1 px-1">
                  PRIX UNITÉ ({estHT ? 'HT' : 'TTC'})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.77"
                    value={prixSaisi}
                    onChange={(e) => setPrixSaisi(e.target.value)}
                    className="w-full bg-white border-2 border-purple-200 focus:border-pink-400 focus:outline-none rounded-xl pl-3 pr-7 py-2 text-base font-pixel font-bold text-right text-pink-600 tabular-nums"
                    required
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 font-pixel text-xs">€</span>
                </div>
              </div>

              <div>
                <label className="block font-pixel text-[9px] text-purple-600 mb-1 px-1">
                  LOT DE (UNITÉS)
                </label>
                <div className="relative">
                  <Package size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-500" />
                  <input
                    type="number"
                    min="1"
                    inputMode="numeric"
                    value={tailleLot}
                    onChange={(e) => setTailleLot(e.target.value)}
                    className="w-full bg-purple-50 border-2 border-purple-200 focus:border-pink-400 focus:outline-none rounded-xl pl-8 pr-7 py-2 text-base font-pixel font-bold text-right text-purple-900 tabular-nums"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-400 font-bold text-xs">u</span>
                </div>
              </div>
            </div>

            {/* Raccourcis de lots */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="font-pixel text-[9px] text-purple-500 shrink-0">LOTS:</span>
              {[1, 6, 12, 24, 30, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTailleLot(preset)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border-2 transition ${
                    Number(tailleLot) === preset
                      ? 'bg-purple-500 text-white border-purple-700'
                      : 'bg-white text-purple-600 border-purple-200 hover:border-pink-300'
                  }`}
                >
                  {preset === 1 ? 'x1' : `x${preset}`}
                </button>
              ))}
            </div>

            {/* TVA + Quantité */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex gap-1.5">
                {[5.5, 10, 20].map((taux) => {
                  const isSelected = tauxTva === taux;
                  return (
                    <button
                      key={taux}
                      type="button"
                      onClick={() => setTauxTva(taux)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        isSelected
                          ? TVA_STYLES[taux].active
                          : 'bg-white border-purple-200 text-purple-700 hover:border-pink-300'
                      }`}
                    >
                      {taux}%
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-pixel text-[9px] text-purple-600">QTÉ:</span>
                <div className="flex items-center bg-pink-100 p-1 rounded-xl border-2 border-pink-300">
                  <button
                    type="button"
                    onClick={() => setQuantite(Math.max(1, quantite - 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-pink-600 border border-pink-300 active:scale-90 transition"
                  >
                    <Minus size={13} strokeWidth={3} />
                  </button>
                  <span className="w-7 text-center font-pixel text-xs font-bold text-purple-900 tabular-nums">
                    {quantite}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantite(quantite + 1)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-pink-600 border border-pink-300 active:scale-90 transition"
                  >
                    <Plus size={13} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="kawaii-btn w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white font-pixel text-xs font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2"
            >
              <span>▶ AJOUTER AU PANIER</span>
              {apercuTTC && (
                <span className="bg-white text-pink-600 px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums">
                  {apercuTTC}€
                </span>
              )}
            </button>
          </div>
        </form>

        {/* FENÊTRE 3 : PRODUITS HABITUELS (ICÔNES BUREAU) */}
        <div className="kawaii-window">
          <div className="kawaii-titlebar">
            <span className="font-pixel text-[11px] font-bold text-purple-950">
              ♥ FAVORIS ({produitsRapides.length})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAjoutFavoriOuvert(!ajoutFavoriOuvert);
                  setModeEditionFavoris(false);
                }}
                className="text-[11px] font-bold text-purple-900 bg-white border-2 border-pink-400 px-2 py-0.5 rounded-lg flex items-center gap-1 hover:bg-pink-50"
              >
                <Plus size={12} strokeWidth={3} /> Nouveau
              </button>
              {produitsRapides.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setModeEditionFavoris(!modeEditionFavoris);
                    setAjoutFavoriOuvert(false);
                  }}
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border-2 flex items-center gap-1 ${
                    modeEditionFavoris
                      ? 'bg-pink-600 text-white border-pink-800'
                      : 'bg-white text-purple-700 border-purple-300'
                  }`}
                >
                  {modeEditionFavoris ? <><Check size={12} /> OK</> : <><Pencil size={11} /> Gérer</>}
                </button>
              )}
            </div>
          </div>

          <div className="p-3.5">
            {ajoutFavoriOuvert && (
              <form
                onSubmit={creerFavori}
                className="animate-item bg-pink-50 border-2 border-pink-300 p-3 rounded-2xl mb-3 space-y-2.5"
              >
                <div className="flex justify-between items-center">
                  <span className="font-pixel text-[10px] text-pink-700">★ NOUVEAU FAVORI</span>
                  <button
                    type="button"
                    onClick={() => setAjoutFavoriOuvert(false)}
                    className="text-pink-500 hover:text-pink-700"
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
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 border-2 transition ${
                        favEmoji === em ? 'bg-pink-400 border-pink-600 scale-110' : 'bg-white border-purple-200'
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
                  className="w-full bg-white border-2 border-purple-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-pink-400"
                  required
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-purple-800 mb-0.5">
                      Prix unité ({favEstHT ? 'HT' : 'TTC'})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="0.77"
                      value={favPrix}
                      onChange={(e) => setFavPrix(e.target.value)}
                      className="w-full bg-white border-2 border-purple-200 rounded-xl px-3 py-1.5 text-xs font-pixel text-right text-pink-600 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-purple-800 mb-0.5">
                      Unités par lot
                    </label>
                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      placeholder="30"
                      value={favLot}
                      onChange={(e) => setFavLot(e.target.value)}
                      className="w-full bg-white border-2 border-purple-200 rounded-xl px-3 py-1.5 text-xs font-pixel text-right text-purple-900 focus:outline-none"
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
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border-2 ${
                          favTva === t ? 'bg-purple-500 text-white border-purple-700' : 'bg-white text-purple-700 border-purple-200'
                        }`}
                      >
                        {t}%
                      </button>
                    ))}
                  </div>

                  <div className="flex bg-white p-0.5 rounded-lg border-2 border-pink-300 text-[10px] font-pixel">
                    <button
                      type="button"
                      onClick={() => setFavEstHT(true)}
                      className={`px-2 py-0.5 rounded ${favEstHT ? 'bg-pink-500 text-white' : 'text-purple-700'}`}
                    >
                      HT
                    </button>
                    <button
                      type="button"
                      onClick={() => setFavEstHT(false)}
                      className={`px-2 py-0.5 rounded ${!favEstHT ? 'bg-pink-500 text-white' : 'text-purple-700'}`}
                    >
                      TTC
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="bg-pink-500 text-white border-2 border-pink-700 text-xs font-bold px-3 py-1 rounded-xl"
                  >
                    OK ♡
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
                        className="absolute -top-1.5 -right-1.5 z-10 w-6 h-6 bg-red-500 text-white border-2 border-white rounded-full shadow flex items-center justify-center active:scale-90 transition"
                      >
                        <X size={12} strokeWidth={3} />
                      </button>
                    )}

                    {lot > 1 && !modeEditionFavoris && (
                      <span className="absolute top-1.5 left-1.5 bg-purple-100 border border-purple-300 text-purple-700 font-pixel text-[8px] px-1.5 py-0.5 rounded-md">
                        x{lot}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => ajouterRapide(prod)}
                      className={`kawaii-card w-full p-2.5 flex flex-col items-center text-center ${
                        modeEditionFavoris ? 'opacity-80 border-red-300' : 'hover:border-pink-400'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-xl mb-1">
                        {prod.emoji}
                      </div>
                      <span className="text-xs font-bold text-purple-950 line-clamp-1">{prod.nom}</span>
                      <span className="font-pixel text-xs font-bold text-pink-600 mt-1 tabular-nums">
                        {ttcLot.toFixed(2)}€
                      </span>
                      <span className="text-[10px] font-bold text-purple-400 tabular-nums">
                        {lot > 1 ? `${prod.prixHT.toFixed(2)}€×${lot}` : `${prod.prixHT.toFixed(2)}€ HT`}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* FENÊTRE 4 : CHARIOT / TICKET DE CAISSE */}
        <div className="kawaii-window">
          <div className="kawaii-titlebar">
            <span className="font-pixel text-[11px] font-bold text-purple-950">
              🛒 CHARIOT ({panier.reduce((a, b) => a + b.qte, 0)})
            </span>
            {panier.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('Vider tout le panier ?')) setPanier([]);
                }}
                className="text-[11px] text-red-600 bg-white border-2 border-red-300 px-2 py-0.5 rounded-lg flex items-center gap-1 font-bold hover:bg-red-50"
              >
                <RotateCcw size={11} /> Vider
              </button>
            )}
          </div>

          <div className="p-3.5">
            {panier.length === 0 ? (
              <div className="text-center py-8 px-4 bg-pink-50/50 rounded-2xl border-2 border-dashed border-pink-300">
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-pink-300 text-pink-400 flex items-center justify-center mx-auto mb-2.5">
                  <ShoppingCart size={22} />
                </div>
                <p className="font-pixel text-xs text-purple-800">CHARIOT VIDE ♡</p>
                <p className="text-xs font-semibold text-purple-500 mt-1">
                  Ajoute un article en rayon ou clique sur tes favoris !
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
                      className="animate-item bg-white p-3 rounded-2xl border-2 border-purple-200 flex justify-between items-center gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => epinglerDepuisChariot(item)}
                            title={estDejaFavori ? 'Déjà en favori' : 'Ajouter aux favoris'}
                            className={`shrink-0 transition ${
                              estDejaFavori ? 'text-amber-400' : 'text-purple-200 hover:text-amber-400'
                            }`}
                          >
                            <Star size={15} fill={estDejaFavori ? 'currentColor' : 'none'} />
                          </button>
                          <p className="font-bold text-sm text-purple-950 truncate">{item.nom}</p>
                          {lot > 1 && (
                            <span className="font-pixel text-[9px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 border border-purple-300 shrink-0">
                              ×{lot}
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border shrink-0 ${
                              TVA_STYLES[item.tva]?.badge || 'bg-purple-100 text-purple-700'
                            }`}
                          >
                            {item.tva}%
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-purple-500 mt-0.5 tabular-nums pl-5">
                          {lot > 1
                            ? `${unitHT.toFixed(2)}€ HT × ${lot} = ${lotTTC.toFixed(2)}€ TTC`
                            : `${unitHT.toFixed(2)}€ HT • ${lotTTC.toFixed(2)}€ TTC/u`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center bg-pink-50 p-0.5 rounded-xl border border-pink-200">
                          <button
                            onClick={() => modifierQte(item.id, -1)}
                            className="w-6 h-6 flex items-center justify-center rounded-lg bg-white text-pink-600 border border-pink-200"
                          >
                            {item.qte === 1 ? <Trash2 size={12} className="text-red-500" /> : <Minus size={12} />}
                          </button>
                          <span className="w-6 text-center font-pixel text-xs font-bold text-purple-900 tabular-nums">
                            {item.qte}
                          </span>
                          <button
                            onClick={() => modifierQte(item.id, 1)}
                            className="w-6 h-6 flex items-center justify-center rounded-lg bg-white text-pink-600 border border-pink-200"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="font-pixel font-bold text-xs w-16 text-right tabular-nums text-pink-600">
                          {(lotTTC * item.qte).toFixed(2)}€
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