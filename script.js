// ============================================================
//  XAUUSD Commission Calculator — script.js
//  Broker  : OANDA via TradingView
//  Model   : $3 USD per lot per SIDE (entry + exit = $6 round-turn)
//  Instrument: XAUUSD — 1 standard lot = 100 troy ounces
//  Spread  : 30 pips estimated = $0.30 per oz (London/NY overlap)
// ============================================================


// ---- Constants (edit these if the broker model changes) ----
const COMMISSION_PER_LOT_PER_SIDE = 3;   // USD per lot, per side
const OZ_PER_LOT                  = 100; // 1 lot = 100 oz for XAUUSD
const SPREAD_PIPS                 = 30;  // estimated spread in pips
const PIP_VALUE_PER_OZ            = 0.01; // 1 pip = $0.01 per oz on XAUUSD
// Spread cost per oz = SPREAD_PIPS * PIP_VALUE_PER_OZ = $0.30 / oz


// ---- State ----
let tradeDirection = 'buy'; // 'buy' or 'sell'


// ---- Utility: format number as USD currency string ----
function fmt(n) {
  return '$' + n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}


// ---- Set trade direction (Buy / Sell toggle) ----
function setDirection(dir) {
  tradeDirection = dir;

  // Update button styles
  document.getElementById('btnBuy').classList.toggle('active', dir === 'buy');
  document.getElementById('btnSell').classList.toggle('active', dir === 'sell');

  // Recalculate whenever direction changes
  calculate();
}


// ---- Validate a single input field ----
// Returns the numeric value if valid, or null if invalid
function validateField(inputId, errorId, min) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  const value = parseFloat(input.value);

  if (isNaN(value) || value < min) {
    // Show error, highlight input
    error.style.display = 'block';
    input.classList.add('input-error');
    return null;
  }

  // Clear error
  error.style.display = 'none';
  input.classList.remove('input-error');
  return value;
}


// ---- Main calculation function ----
function calculate() {
  // --- 1. Validate inputs ---
  const lots  = validateField('lotInput',   'lotError',   0.01);
  const price = validateField('priceInput', 'priceError', 1);

  // If either field is invalid, hide results and stop
  if (lots === null || price === null) {
    return;
  }

  // --- 2. Core maths ---

  // Total ounces in this position
  const totalOz = lots * OZ_PER_LOT;

  // Notional value = ounces × current gold price
  const notional = totalOz * price;

  // Spread cost = pips × pip value × ounces
  const spreadCostPerOz = SPREAD_PIPS * PIP_VALUE_PER_OZ;   // $0.30
  const spreadTotal     = totalOz * spreadCostPerOz;          // e.g. 100 oz × $0.30 = $30

  // Commission per side = lots × $3
  const commEntry = lots * COMMISSION_PER_LOT_PER_SIDE;       // entry leg
  const commExit  = lots * COMMISSION_PER_LOT_PER_SIDE;       // exit leg

  // Round-turn commission = entry + exit
  const totalComm = commEntry + commExit;

  // Total trade cost = commission (both sides) + spread
  const totalCost = totalComm + spreadTotal;

  // Cost per ounce
  const costPerOz = totalCost / totalOz;

  // --- 3. Update the DOM ---

  // Metric cards (top summary)
  document.getElementById('r-notional').textContent   = fmt(notional);
  document.getElementById('r-total-cost').textContent = fmt(totalCost);
  document.getElementById('r-total-comm').textContent = fmt(totalComm);
  document.getElementById('r-per-oz').textContent     = fmt(costPerOz);

  // Detailed breakdown rows
  document.getElementById('r-lots').textContent       = lots.toFixed(2) + (lots === 1 ? ' lot' : ' lots');
  document.getElementById('r-oz').textContent         = totalOz.toLocaleString('en-US') + ' oz';
  document.getElementById('r-comm-entry').textContent = fmt(commEntry);
  document.getElementById('r-comm-exit').textContent  = fmt(commExit);
  document.getElementById('r-spread').textContent     = fmt(spreadTotal);
  document.getElementById('r-total-row').textContent  = fmt(totalCost);

  // Add a subtle flash animation to updated values
  flashUpdate();
}


// ---- Flash animation: briefly highlights updated metric values ----
function flashUpdate() {
  const metricValues = document.querySelectorAll('.metric-value');
  metricValues.forEach(el => {
    el.classList.remove('flash'); // reset
    // Force reflow so the animation restarts
    void el.offsetWidth;
    el.classList.add('flash');
  });
}


// ---- Live update: recalculate whenever the user types ----
document.getElementById('lotInput').addEventListener('input', calculate);
document.getElementById('priceInput').addEventListener('input', calculate);


// ---- Run once on page load with default values ----
document.addEventListener('DOMContentLoaded', () => {
  calculate();
});