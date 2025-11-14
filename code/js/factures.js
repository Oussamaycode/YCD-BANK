window.YCD_requireSession && window.YCD_requireSession();

const fournisseurSelect = document.getElementById('fournisseur');
const favoris = document.getElementById('favoris');
const libelleWrapper = document.getElementById('libelle-wrapper');
const libelleInput = document.getElementById('libelle');
const alertFaild = document.getElementById('alertFaild');
const alertSuccess = document.getElementById('alertSuccess');
const refInput = document.getElementById('ref');
const selectMontant = document.getElementById('montant');
const payButton = document.getElementById('pay-bill');
const statsCount = document.getElementById('facture-count');
const statsAverage = document.getElementById('facture-average');
const recentList = document.getElementById('recent-fournisseurs');

favoris.addEventListener('click', () => {
  if (favoris.checked) {
    libelleWrapper.classList.remove('hidden');
  } else {
    libelleWrapper.classList.add('hidden');
    libelleInput.value = '';
  }
});

fetch("../../media/fournisseurs.json")
  .then(response => response.json())
  .then(data => {
    fournisseurSelect.innerHTML = '<option value="" selected>Choisir un fournisseur</option>';
    Object.entries(data).forEach(([category, list]) => {
      const group = document.createElement('optgroup');
      group.label = category.charAt(0).toUpperCase() + category.slice(1);
      list.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        group.appendChild(option);
      });
      fournisseurSelect.appendChild(group);
    });
  })
  .catch(e => console.log(e.message));

function requireUserData() {
  const bankData = JSON.parse(localStorage.getItem('YCD_Bank')) || [];
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser || !bankData[currentUser.index]) {
    throw new Error('Utilisateur introuvable');
  }
  return { bankData, currentUser, user: bankData[currentUser.index] };
}

function updateStats() {
  try {
    const { user } = requireUserData();
    const factures = user.factures || [];
    statsCount.textContent = factures.length || '0';
    if (!factures.length) {
      statsAverage.textContent = '--';
    } else {
      const avg = factures.reduce((sum, item) => sum + (Number(item.montant) || 0), 0) / factures.length;
      statsAverage.textContent = `${avg.toFixed(2)} MAD`;
    }

    recentList.innerHTML = '';
    const recentNames = [...new Set(factures.slice(-6).reverse().map(f => f.fournisseur))].filter(Boolean);
    if (!recentNames.length) {
      const empty = document.createElement('p');
      empty.className = "text-gray-400";
      empty.textContent = "Aucune opération récente.";
      recentList.appendChild(empty);
    } else {
      recentNames.forEach(name => {
        const tag = document.createElement('span');
        tag.className = "px-3 py-1 rounded-full bg-[#324A5F]/10 text-[#324A5F]";
        tag.textContent = name;
        recentList.appendChild(tag);
      });
    }
  } catch (error) {
    console.log(error.message);
  }
}

function getFournisseur() {
  if (!fournisseurSelect.value) throw new Error('veuillez remplir tous les champs');
  const optgroup = fournisseurSelect.options[fournisseurSelect.selectedIndex].closest('optgroup');
  const type = optgroup ? optgroup.label : 'Autre';
  return { fournisseur: fournisseurSelect.value, type };
}

function getReference() {
  if (!refInput || !refInput.value.trim()) throw new Error('veuillez remplir tous les champs');
  return refInput.value.trim();
}

function getMontant() {
  if (!selectMontant || selectMontant.value === 'none') throw new Error('veuillez remplir tous les champs');
  return parseFloat(selectMontant.value);
}

refInput.addEventListener('input', () => {
  selectMontant.innerHTML = '<option value="none" disabled selected>Montant</option>';
  if (refInput.value.trim()) {
    const montant = document.createElement('option');
    montant.value = ((Math.random() * 19 + 2) * 10).toFixed(2);
    montant.textContent = `${montant.value} MAD`;
    selectMontant.appendChild(montant);
  }
});

function getLibelle() {
  if (!libelleInput.value.trim()) throw new Error('veuillez remplir tous les champs');
  return libelleInput.value.trim();
}

function getForm() {
  const facture = getFournisseur();
  facture.ref = getReference();
  facture.montant = getMontant();
  facture.status = '';
  facture.date = new Date();
  if (favoris.checked) {
    facture.libelle = getLibelle();
    facture.status = 'favoris';
  }
  return facture;
}

function resetForm() {
  fournisseurSelect.value = '';
  refInput.value = '';
  selectMontant.innerHTML = '<option value="none" disabled selected>Montant</option>';
  favoris.checked = false;
  libelleInput.value = '';
  libelleWrapper.classList.add('hidden');
}

function showAlert(box, message) {
  box.innerText = message;
  box.classList.remove('hidden');
  setTimeout(() => box.classList.add('hidden'), 1500);
}

payButton.addEventListener('click', () => {
  try {
    const { bankData, currentUser, user } = requireUserData();
    const facture = getForm();
    facture.id = (user.factures || []).length;
    user.factures = user.factures || [];
    user.factures.push(facture);
    if (user.comptes[0].credit < facture.montant) throw new Error('solde insuffisant');
    user.comptes[0].credit -= facture.montant;
    bankData[currentUser.index] = user;
    localStorage.setItem('YCD_Bank', JSON.stringify(bankData));
    showAlert(alertSuccess, "Facture payée avec succès.");
    updateStats();
    resetForm();
  } catch (erreur) {
    showAlert(alertFaild, erreur.message === 'solde insuffisant' ? erreur.message : 'veuillez remplir tous les champs');
    console.log(erreur.message);
  }
});

updateStats();
