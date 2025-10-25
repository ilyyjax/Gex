let chart, goldPrice = 1960;
let balance = 10000;
const priceEl = document.getElementById("price");
const changeEl = document.getElementById("change");
const balanceEl = document.getElementById("balance");
const positionsList = document.getElementById("positionsList");

let prices = Array.from({ length: 60 }, (_, i) => ({
  t: Date.now() - (60 - i) * 1000,
  v: goldPrice + (Math.random() - 0.5) * 5
}));

function updateChart() {
  const ctx = document.getElementById("priceChart").getContext("2d");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: prices.map(p => new Date(p.t).toLocaleTimeString([], {minute: '2-digit', second: '2-digit'})),
      datasets: [{
        label: "XAU/USD",
        data: prices.map(p => p.v),
        borderColor: "gold",
        borderWidth: 2,
        fill: true,
        backgroundColor: "rgba(255,215,0,0.1)",
        tension: 0.25,
      }]
    },
    options: {
      scales: {
        x: { display: false },
        y: { display: true, ticks: { color: "#aaa" } }
      },
      plugins: { legend: { display: false } },
      animation: false
    }
  });
}

function simulatePrice() {
  const prev = prices[prices.length - 1].v;
  const next = +(prev * (1 + (Math.random() - 0.5) * 0.0007)).toFixed(2);
  goldPrice = next;
  prices.push({ t: Date.now(), v: next });
  prices = prices.slice(-60);
  const changePct = (((next - prices[0].v) / prices[0].v) * 100).toFixed(2);
  priceEl.textContent = `$${next.toFixed(2)}`;
  changeEl.textContent = `${changePct > 0 ? "+" : ""}${changePct}%`;
  changeEl.className = `change ${changePct >= 0 ? "green" : "red"}`;
  updateChart();
}

setInterval(simulatePrice, 1000);
updateChart();

function openPosition(side) {
  const size = parseFloat(document.getElementById("size").value);
  const lev = parseFloat(document.getElementById("leverage").value);
  const margin = (size * goldPrice) / lev;
  if (margin > balance) {
    alert("Insufficient balance!");
    return;
  }
  balance -= margin;
  balanceEl.textContent = `$${balance.toFixed(2)}`;

  const li = document.createElement("li");
  li.innerHTML = `<span>${side.toUpperCase()} • ${size}oz @ $${goldPrice.toFixed(2)} • ${lev}x</span>
                  <span class="${side === 'long' ? 'green' : 'red'}">-$${margin.toFixed(2)}</span>`;
  positionsList.prepend(li);
}

document.getElementById("longBtn").addEventListener("click", () => openPosition("long"));
document.getElementById("shortBtn").addEventListener("click", () => openPosition("short"));
