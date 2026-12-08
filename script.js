const DONNEES_INITIALES = {
    medicaments: [
      { code: 1, nom: "Paracetamol", categorie: "Antidouleur", prix: 2.5, quantite: 100, peremption: "2027-12-30", seuil: 10 },
      { code: 2, nom: "Amoxicilline", categorie: "Antibiotique", prix: 5.8, quantite: 5, peremption: "2027-03-15", seuil: 15 },
      { code: 3, nom: "Ibuprofene", categorie: "Antidouleur", prix: 3.2, quantite: 40, peremption: "2026-11-01", seuil: 10 },
      { code: 4, nom: "Vitamine C", categorie: "Vitamine", prix: 4.0, quantite: 60, peremption: "2026-12-25", seuil: 20 }
    ],
    ventes: [],
    fournisseurs: []
  };
  
  function chargerDonnees() {
    try {
      const texte = localStorage.getItem("pharmacie");
      if (texte) return JSON.parse(texte);
    } catch (erreur) {
      console.error("Lecture impossible :", erreur);
    }
    return JSON.parse(JSON.stringify(DONNEES_INITIALES));
  }
  
  function sauvegarderDonnees(donnees) {
    try {
      localStorage.setItem("pharmacie", JSON.stringify(donnees));
    } catch (erreur) {
      console.error("Sauvegarde impossible :", erreur);
    }
  }
  let donnees = chargerDonnees();
let panier = [];
let venteAffichee = null;

// Règles de gestion : retourne un message d'erreur, ou null si tout va bien
function verifierLigne(med, quantite) {
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  if (new Date(med.peremption) < aujourdhui) {
    return "Médicament périmé : vente refusée.";
  }
  if (quantite > med.quantite) {
    return `Stock insuffisant : il reste ${med.quantite} ${med.nom}.`;
  }
  return null;
}

function afficherMessage(texte, ok) {
  const p = document.getElementById("message");
  p.textContent = texte;
  p.className = ok ? "ok" : "erreur";
}

function remplirListe() {
  const select = document.getElementById("select-med");
  select.innerHTML = "";
  donnees.medicaments.forEach(m => {
    const option = document.createElement("option");
    option.value = m.code;
    option.textContent = `${m.nom} - ${m.prix.toFixed(2)} (stock : ${m.quantite})`;
    select.appendChild(option);
  });
}

function ajouterAuPanier() {
  const code = parseInt(document.getElementById("select-med").value);
  const quantite = parseInt(document.getElementById("quantite").value);

  if (isNaN(code)) {
    afficherMessage("Aucun médicament disponible.", false);
    return;
  }
  if (isNaN(quantite) || quantite <= 0) {
    afficherMessage("Quantité invalide.", false);
    return;
  }

  const med = donnees.medicaments.find(m => m.code === code);
  const ligne = panier.find(l => l.code === code);
  const quantiteTotale = (ligne ? ligne.quantite : 0) + quantite;

  const erreur = verifierLigne(med, quantiteTotale);
  if (erreur) {
    afficherMessage(erreur, false);
    return;
  }

  if (ligne) {
    ligne.quantite = quantiteTotale;
  } else {
    panier.push({ code: med.code, nom: med.nom, prix: med.prix, quantite: quantite });
  }
  afficherMessage(`Ajouté : ${med.nom} x${quantite}`, true);
  afficherPanier();
}

function calculerTotal() {
  let total = 0;
  panier.forEach(l => {
    total += l.prix * l.quantite;
  });
  return total;
}

function afficherPanier() {
  const tbody = document.getElementById("panier");
  tbody.innerHTML = "";

  panier.forEach((l, index) => {
    const tr = document.createElement("tr");
    const valeurs = [l.nom, l.prix.toFixed(2), l.quantite, (l.prix * l.quantite).toFixed(2)];
    valeurs.forEach(v => {
      const td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    });

    const tdAction = document.createElement("td");
    const bouton = document.createElement("button");
    bouton.textContent = "Retirer";
    bouton.className = "secondaire";
    bouton.addEventListener("click", () => {
      panier.splice(index, 1);
      afficherPanier();
    });
    tdAction.appendChild(bouton);
    tr.appendChild(tdAction);

    tbody.appendChild(tr);
  });

  document.getElementById("total").textContent = calculerTotal().toFixed(2);
}
function validerVente() {
    if (panier.length === 0) {
      afficherMessage("Le panier est vide.", false);
      return;
    }
  
    // on revérifie tout avant de valider (le stock a pu changer)
    for (const l of panier) {
      const med = donnees.medicaments.find(m => m.code === l.code);
      const erreur = med ? verifierLigne(med, l.quantite) : "Médicament introuvable.";
      if (erreur) {
        afficherMessage(erreur, false);
        return;
      }
    }
  
    // le stock diminue
    panier.forEach(l => {
      const med = donnees.medicaments.find(m => m.code === l.code);
      med.quantite -= l.quantite;
    });
  
    const ids = donnees.ventes.map(v => v.id);
    const vente = {
      id: ids.length === 0 ? 1 : Math.max(...ids) + 1,
      date: new Date().toISOString().slice(0, 10),
      lignes: panier.map(l => ({ ...l })),
      total: calculerTotal()
    };
    donnees.ventes.push(vente);
    sauvegarderDonnees(donnees);
  
    panier = [];
    afficherPanier();
    remplirListe();
    afficherMessage(`Vente n°${vente.id} enregistrée.`, true);
    afficherTicket(vente);
    afficherHistorique();
  }