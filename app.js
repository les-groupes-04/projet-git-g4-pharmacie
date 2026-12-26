let medicaments = JSON.parse(localStorage.getItem("pharma_meds")) || [
  { id: 1, nom: "Paracétamol 500 mg", prix: 500,  qte: 120 },
  { id: 2, nom: "Amoxicilline 500 mg", prix: 1500, qte: 8 }
];
let ventes = JSON.parse(localStorage.getItem("pharma_ventes")) || [];
let panier = [];

const $ = (id) => document.getElementById(id);

function remplirListe() {
  $("vente-med").innerHTML = medicaments
    .filter((m) => m.qte > 0)
    .map((m) => `<option value="${m.id}">${m.nom} — ${m.prix} Ar (stock : ${m.qte})</option>`)
    .join("");
}

function afficherPanier() {
  $("corps-panier").innerHTML = panier
    .map((l) => `<tr><td>${l.nom}</td><td class="droite">${l.qte}</td><td class="droite">${l.qte * l.prix}</td></tr>`)
    .join("");
  const total = panier.reduce((s, l) => s + l.qte * l.prix, 0);
  $("total-panier").textContent = total + " Ar";
}

$("form-vente").addEventListener("submit", (e) => {
  e.preventDefault();
  const m = medicaments.find((x) => x.id === Number($("vente-med").value));
  const qte = Number($("vente-qte").value);

  if (qte > m.qte) {
    alert("Stock insuffisant : il reste " + m.qte + " unité(s).");
    return;
  }
  panier.push({ id: m.id, nom: m.nom, prix: m.prix, qte: qte });
  afficherPanier();
});

$("btn-valider").addEventListener("click", () => {
  if (panier.length === 0) { alert("Le panier est vide."); return; }

  panier.forEach((l) => { medicaments.find((m) => m.id === l.id).qte -= l.qte; });
  const total = panier.reduce((s, l) => s + l.qte * l.prix, 0);
  ventes.unshift({ date: new Date().toISOString(), total: total,
                   articles: panier.map((l) => l.nom + " × " + l.qte).join(", ") });

  localStorage.setItem("pharma_meds", JSON.stringify(medicaments));
  localStorage.setItem("pharma_ventes", JSON.stringify(ventes));

  panier = [];
  afficherPanier();
  remplirListe();
  alert("Vente enregistrée : " + total + " Ar");
});

remplirListe();
afficherPanier();