
const lojas = [
  {
    nome: "Loja Centro",
    macos: 125,
    pendentes: 2
  },
  {
    nome: "Loja Norte",
    macos: 87,
    pendentes: 1
  },
  {
    nome: "Loja Sul",
    macos: 64,
    pendentes: 0
  }
];

// Atualiza os números do painel
function atualizarPainel() {
  const totalLojas = lojas.length;

  const totalMacos = lojas.reduce(
    (total, loja) => total + loja.macos,
    0
  );

  const totalPendentes = lojas.reduce(
    (total, loja) => total + loja.pendentes,
    0
  );

  document.getElementById("totalLojas").textContent = totalLojas;
  document.getElementById("totalMaco").textContent = totalMacos;
  document.getElementById("pendentes").textContent = totalPendentes;

  const lista = document.getElementById("listaLojas");

  if (!lista) return;

  lista.innerHTML = "";

  lojas.forEach((loja) => {
    const item = document.createElement("div");

    item.className = "loja-item";

    item.innerHTML = `
      <div>
        <strong>${loja.nome}</strong>
        <p>${loja.macos} maços retirados</p>
      </div>
      <span>${loja.pendentes} pendentes</span>
    `;

    lista.appendChild(item);
  });
}

document.addEventListener("DOMContentLoaded", atualizarPainel);
