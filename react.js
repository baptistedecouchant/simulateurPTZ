import React, { useState, useMemo } from 'react';
import { Calculator, Euro, Users, MapPin, Home, Info, AlertTriangle, CheckCircle } from 'lucide-react';

// --- DONNÉES ET BARÈMES SIMULÉS (Approximation Barème 2024) ---
// Les valeurs sont données pour 1, 2, 3, 4, et 5+ occupants
const MAX_COSTS = {
  'A': [150000, 210000, 255000, 300000, 345000],
  'B1': [135000, 189000, 230000, 270000, 311000],
  'B2': [110000, 154000, 187000, 220000, 253000],
  'C': [100000, 140000, 170000, 200000, 230000],
};

const INCOME_CEILINGS = {
  'A': [49000, 73500, 88200, 102900, 117600],
  'B1': [34500, 51750, 62100, 72450, 82800],
  'B2': [31500, 47250, 56700, 66150, 75600],
  'C': [28500, 42750, 51300, 59850, 68400],
};

// Fonction pour formater en euros
const formatCurrency = (value) => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
};

export default function App() {
  // --- ÉTATS DU FORMULAIRE ---
  const [projectType, setProjectType] = useState('neuf');
  const [zone, setZone] = useState('B1');
  const [occupants, setOccupants] = useState(2);
  const [cost, setCost] = useState(200000);
  const [income, setIncome] = useState(35000);

  // --- LOGIQUE DE CALCUL ---
  const simulationResult = useMemo(() => {
    // Index pour les tableaux (plafonné à 4 pour "5 et plus")
    const occupantIndex = Math.min(occupants - 1, 4);
    
    // Récupération des plafonds selon la zone et les occupants
    const zoneKey = zone === 'Abis' ? 'A' : zone; // Simplification : Abis et A ont souvent des plafonds similaires dans notre modèle
    const maxEligibleCost = MAX_COSTS[zoneKey][occupantIndex];
    const maxIncomeCeiling = INCOME_CEILINGS[zoneKey][occupantIndex];

    // Vérification de l'éligibilité de base (Revenus)
    if (income > maxIncomeCeiling) {
      return {
        eligible: false,
        reason: `Vos revenus (${formatCurrency(income)}) dépassent le plafond maximum pour votre zone et composition familiale (${formatCurrency(maxIncomeCeiling)}).`,
        maxCost: maxEligibleCost,
        ceiling: maxIncomeCeiling,
        ptzAmount: 0,
        percentage: 0
      };
    }

    // Détermination de la tranche et du pourcentage (Simplification 2024 : 4 tranches)
    let percentage = 0;
    let tranche = 0;
    if (income <= maxIncomeCeiling * 0.5) {
      percentage = 0.50; // Tranche 1: 50%
      tranche = 1;
    } else if (income <= maxIncomeCeiling * 0.7) {
      percentage = 0.40; // Tranche 2: 40%
      tranche = 2;
    } else if (income <= maxIncomeCeiling * 0.85) {
      percentage = 0.20; // Tranche 3: 20%
      tranche = 3;
    } else {
      percentage = 0.20; // Tranche 4: 20%
      tranche = 4;
    }

    // Avertissement sur les règles spécifiques (ex: Neuf en zone B2/C souvent inéligible hors cas spécifiques)
    let warning = null;
    if (projectType === 'neuf' && (zone === 'B2' || zone === 'C')) {
      warning = "Attention: En 2024, le PTZ pour le neuf en zone B2 et C est fortement restreint (souvent limité à des cas d'accession sociale ou zones spécifiques).";
    }

    // Calcul du montant PTZ
    // L'assiette est plafonnée au coût maximum de l'opération
    const baseAmount = Math.min(cost, maxEligibleCost);
    const ptzAmount = baseAmount * percentage;

    return {
      eligible: true,
      reason: "Vous êtes éligible au Prêt à Taux Zéro !",
      ptzAmount,
      percentage,
      baseAmount,
      maxCost: maxEligibleCost,
      ceiling: maxIncomeCeiling,
      tranche,
      warning
    };

  }, [projectType, zone, occupants, cost, income]);

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg">
              <Calculator className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Simulateur Prêt à Taux Zéro (PTZ)</h1>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Estimez gratuitement et instantanément votre éligibilité et le montant de votre PTZ pour votre projet immobilier.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* COLONNE GAUCHE : FORMULAIRE */}
          <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 sm:p-8 border border-slate-100">
            <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center">
              <Home className="w-5 h-5 mr-2 text-blue-500" />
              Vos informations
            </h2>

            <div className="space-y-6">
              
              {/* Type de projet */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Type de projet</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setProjectType('neuf')}
                    className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all ${
                      projectType === 'neuf' 
                      ? 'border-blue-600 bg-blue-50 text-blue-700' 
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Logement Neuf
                  </button>
                  <button
                    onClick={() => setProjectType('ancien')}
                    className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all ${
                      projectType === 'ancien' 
                      ? 'border-blue-600 bg-blue-50 text-blue-700' 
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Ancien avec travaux
                  </button>
                </div>
              </div>

              {/* Zone */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center justify-between">
                  <span>Zone géographique du bien</span>
                  <a href="#" className="text-xs text-blue-500 hover:underline flex items-center">
                    <Info className="w-3 h-3 mr-1" />
                    Connaître ma zone
                  </a>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-900 shadow-sm appearance-none outline-none transition-all"
                  >
                    <option value="A">Zone A / A bis (Grandes agglomérations, Paris...)</option>
                    <option value="B1">Zone B1 (Agglomérations &gt; 250k hab, littoraux...)</option>
                    <option value="B2">Zone B2 (Autres agglomérations &gt; 50k hab...)</option>
                    <option value="C">Zone C (Reste du territoire)</option>
                  </select>
                </div>
              </div>

              {/* Occupants */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nombre de personnes destinées à occuper le logement
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={occupants}
                    onChange={(e) => setOccupants(parseInt(e.target.value) || 1)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-900 shadow-sm outline-none transition-all"
                  />
                </div>
              </div>

              <div className="h-px bg-slate-100 w-full my-6"></div>

              {/* Coût du projet */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Coût total de l'opération (€)
                </label>
                <p className="text-xs text-slate-500 mb-3">Hors frais de notaire.</p>
                <div className="relative">
                  <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="number"
                    step="5000"
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-semibold text-slate-900 shadow-sm outline-none transition-all"
                  />
                </div>
                <input 
                  type="range" 
                  min="50000" 
                  max="600000" 
                  step="5000"
                  value={cost}
                  onChange={(e) => setCost(Number(e.target.value))}
                  className="w-full mt-4 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Revenus */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Revenu Fiscal de Référence (RFR) de l'année N-2 (€)
                </label>
                <p className="text-xs text-slate-500 mb-3">Pour une demande en 2024, prenez le RFR de l'avis d'impôt 2023 (sur les revenus 2022).</p>
                <div className="relative">
                  <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="number"
                    step="1000"
                    value={income}
                    onChange={(e) => setIncome(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-semibold text-slate-900 shadow-sm outline-none transition-all"
                  />
                </div>
                <input 
                  type="range" 
                  min="10000" 
                  max="150000" 
                  step="1000"
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className="w-full mt-4 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

            </div>
          </div>

          {/* COLONNE DROITE : RÉSULTATS */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Carte de Résultat Principal */}
            <div className={`rounded-3xl shadow-xl p-8 border ${
              simulationResult.eligible 
              ? 'bg-gradient-to-br from-blue-600 to-indigo-700 border-blue-500 text-white' 
              : 'bg-white border-red-200 shadow-red-100'
            }`}>
              
              {simulationResult.eligible ? (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 text-blue-100">
                    <CheckCircle className="w-6 h-6 text-green-300" />
                    <h3 className="text-lg font-medium">Bonne nouvelle !</h3>
                  </div>
                  
                  <div>
                    <p className="text-blue-100 text-sm font-medium mb-1">Montant estimé de votre PTZ</p>
                    <div className="text-5xl font-extrabold tracking-tight">
                      {formatCurrency(simulationResult.ptzAmount)}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-blue-400/30 space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Quotité applicable</span>
                      <span className="font-bold bg-white/20 px-2 py-1 rounded-md">
                        {simulationResult.percentage * 100}% (Tranche {simulationResult.tranche})
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Coût retenu pour le calcul</span>
                      <span className="font-medium">{formatCurrency(simulationResult.baseAmount)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle className="w-8 h-8 text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Non éligible</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {simulationResult.reason}
                  </p>
                  <div className="p-4 bg-slate-50 rounded-xl mt-4 border border-slate-100">
                    <p className="text-sm text-slate-700">Plafond à ne pas dépasser : <strong>{formatCurrency(simulationResult.ceiling)}</strong></p>
                  </div>
                </div>
              )}
            </div>

            {/* Avertissement / Info supplémentaires */}
            {simulationResult.warning && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start space-x-4 shadow-sm">
                <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 leading-relaxed">
                  {simulationResult.warning}
                </p>
              </div>
            )}

            {/* Carte Détails Plafonds */}
            <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/50 p-6 border border-slate-100">
              <h4 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Vos paramètres de zone</h4>
              <ul className="space-y-3">
                <li className="flex justify-between text-sm">
                  <span className="text-slate-500">Plafond de revenus (Zone {zone})</span>
                  <span className="font-medium text-slate-900">{formatCurrency(simulationResult.ceiling)}</span>
                </li>
                <li className="flex justify-between text-sm">
                  <span className="text-slate-500">Coût max. d'opération retenu</span>
                  <span className="font-medium text-slate-900">{formatCurrency(simulationResult.maxCost)}</span>
                </li>
              </ul>
              
              <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                <p className="text-xs text-slate-500 leading-relaxed text-justify">
                  <strong>Mentions légales :</strong> Ce simulateur est fourni à titre purement indicatif. 
                  Il se base sur une simplification des barèmes officiels du PTZ (Prêt à Taux Zéro). 
                  L'octroi d'un prêt dépend de l'analyse complète de votre dossier par un établissement bancaire partenaire de l'État.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
