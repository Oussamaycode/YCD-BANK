window.YCD_requireSession && window.YCD_requireSession();

const hammenu = document.getElementById("menu-btn");
const icon = document.getElementById("menu-icon");
const menu = document.getElementById("menu");

if (hammenu && icon && menu) {
  hammenu.addEventListener("click", function () {
    if (icon.classList.contains("fa-bars")) {
      icon.className = "fa-solid fa-xmark";
      menu.classList.add("scale-y-100");
    } else {
      icon.className = "fa-solid fa-bars";
      menu.classList.remove("scale-y-100");
      menu.classList.add("scale-y-0");
    }
  });
}

const appDataInitial = window.YCD_getData ? window.YCD_getData() : null;
let appData = appDataInitial || { accounts: [], beneficiaries: [] };
let accounts = appData.accounts || [];
let beneficiaries = appData.beneficiaries || [];

const cpbutton = document.getElementById("button-cp");
const cebutton = document.getElementById("button-ce");
const cpicon = document.getElementById("icon-cp");
const ceicon = document.getElementById("icon-ce");
const typecompte = document.getElementById("typecompte");
const RIB = document.getElementById("RIB");
const amountDisplay = document.getElementById("amount");
const benificaireDisplay = document.getElementById("Benificaire");
const hidebtn = document.getElementById("hideshow");
const eyeicon = document.getElementById("eye");

const validatebtn = document.getElementById("validate-btn");
const confirmationPopup = document.getElementById("confirmation-popup");
const confirmationText = document.getElementById("Confirmation-text");
const confirmYes = document.getElementById("oui");
const confirmNo = document.getElementById("non");
const closeBtn = document.getElementById("close");

const montantInput = document.getElementById("montant");
const motifInput = document.getElementById("motif");
const passwordInput = document.getElementById("password");

const deconnect = document.getElementById("DECONNECT");
const usercirclebtn = document.getElementById("user-circle-btn");
const deconnectbtn = document.getElementById("DECONNECT-btn");
const deconnecticon = document.getElementById("deconnect-icon");

const beneficiaryButtons = [];
const beneficiaryIcons = [];
for (let i = 1; i <= 5; i++) {
  beneficiaryButtons.push(document.getElementById(`Benificairebtn${i}`));
  beneficiaryIcons.push(document.getElementById(`Benificaireicon${i}`));
}

let currentAccountIndex = 0;
let selectedBeneficiaryIndex = 0;
let amountHidden = false;
let pendingTransfer = null;

function highlightAccountButtons(isSavings) {
  if (!cpbutton || !cebutton) return;
  if (isSavings) {
    ceicon?.classList.remove("text-[#CCC9DC]");
    ceicon?.classList.add("text-[#05B013]");
    cpicon?.classList.remove("text-[#05B013]");
    cpicon?.classList.add("text-[#CCC9DC]");
  } else {
    cpicon?.classList.remove("text-[#CCC9DC]");
    cpicon?.classList.add("text-[#05B013]");
    ceicon?.classList.remove("text-[#05B013]");
    ceicon?.classList.add("text-[#CCC9DC]");
  }
}

function renderAccount(index) {
  const account = accounts[index];
  if (!account) {
    if (typecompte) typecompte.textContent = "Aucun compte disponible";
    if (RIB) RIB.textContent = "--";
    renderAmount();
    return;
  }
  currentAccountIndex = index;
  if (typecompte) typecompte.textContent = account.label;
  if (RIB) RIB.textContent = account.rib;
  renderAmount();
}

function renderAmount() {
  if (!amountDisplay) return;
  const account = accounts[currentAccountIndex];
  if (!account) {
    amountDisplay.textContent = "--";
    return;
  }
  if (amountHidden) {
    amountDisplay.textContent = "*****";
  } else {
    amountDisplay.textContent = `${account.balanceMAD.toLocaleString("fr-FR")} MAD`;
  }
}

function renderBeneficiaries() {
  beneficiaries.slice(0, beneficiaryButtons.length).forEach((benef, idx) => {
    const btn = beneficiaryButtons[idx];
    const icon = beneficiaryIcons[idx];
    if (!btn || !icon) return;
    btn.dataset.index = idx;
    btn.title = `${benef.name} - ${benef.rib}`;
  });
  selectBeneficiary(0);
}

function selectBeneficiary(index) {
  if (!beneficiaries.length) {
    if (benificaireDisplay) benificaireDisplay.textContent = "Aucun bénéficiaire";
    return;
  }
  const validIndex = beneficiaries[index] ? index : 0;
  selectedBeneficiaryIndex = validIndex;
  beneficiaryIcons.forEach((icon, idx) => {
    if (!icon) return;
    if (idx === validIndex) {
      icon.classList.remove("text-[#CCC9DC]");
      icon.classList.add("text-[#05B013]");
    } else {
      icon.classList.remove("text-[#05B013]");
      icon.classList.add("text-[#CCC9DC]");
    }
  });
  if (benificaireDisplay) benificaireDisplay.textContent = beneficiaries[validIndex].name;
}

beneficiaryButtons.forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("click", () => {
    const index = Number(btn.dataset.index);
    if (Number.isNaN(index)) return;
    selectBeneficiary(index);
  });
});

if (cpbutton) {
  cpbutton.addEventListener("click", () => {
    highlightAccountButtons(false);
    renderAccount(0);
  });
}

if (cebutton) {
  cebutton.addEventListener("click", () => {
    highlightAccountButtons(true);
    renderAccount(1);
  });
}

if (hidebtn && eyeicon) {
  hidebtn.addEventListener("click", () => {
    amountHidden = !amountHidden;
    eyeicon.className = amountHidden ? "fa-solid fa-eye-slash" : "fa-regular fa-eye";
    renderAmount();
  });
}

function toggleConfirmButtons(show) {
  if (show) {
    confirmYes?.classList.remove("hidden");
    confirmNo?.classList.remove("hidden");
  } else {
    confirmYes?.classList.add("hidden");
    confirmNo?.classList.add("hidden");
  }
}

function showConfirm(message, showActions = true) {
  if (!confirmationPopup || !confirmationText) return;
  confirmationText.textContent = message;
  toggleConfirmButtons(showActions);
  confirmationPopup.classList.remove("hidden");
}

function hideConfirm() {
  confirmationPopup?.classList.add("hidden");
  pendingTransfer = null;
}

function validateForm() {
  if (!montantInput?.value || !motifInput?.value || !passwordInput?.value) {
    showConfirm("Veuillez compléter les champs", false);
    return false;
  }
  const amount = Number(montantInput.value);
  if (Number.isNaN(amount) || amount <= 0) {
    showConfirm("Montant invalide", false);
    return false;
  }
  return true;
}

function processTransfer() {
  if (!pendingTransfer) return;
  const account = accounts[currentAccountIndex];
  if (!account) return;

  if (pendingTransfer.amount > account.balanceMAD) {
    showConfirm("Solde insuffisant", false);
    pendingTransfer = null;
    return;
  }

  account.balanceMAD -= pendingTransfer.amount;

  const beneficiary = beneficiaries[selectedBeneficiaryIndex];
  const transaction = {
    id: `tx-${Date.now()}`,
    type: "Virement",
    beneficiaire: beneficiary ? beneficiary.name : "Bénéficiaire",
    amount: pendingTransfer.amount,
    currency: "MAD",
    date: new Date().toLocaleDateString("fr-FR")
  };

  appData.transactions = appData.transactions || [];
  appData.transactions.unshift(transaction);
  window.YCD_setData(appData);
  appData = window.YCD_getData();
  accounts = appData.accounts || [];

  montantInput.value = "";
  motifInput.value = "";
  passwordInput.value = "";
  renderAccount(currentAccountIndex);
  showConfirm("Virement effectué avec succès", false);
  pendingTransfer = null;
}

validatebtn?.addEventListener("click", () => {
  if (!validateForm()) return;
  const beneficiary = beneficiaries[selectedBeneficiaryIndex];
  pendingTransfer = {
    amount: Number(montantInput.value),
    beneficiaryName: beneficiary ? beneficiary.name : "bénéficiaire"
  };
  showConfirm(
    `Confirmer le virement de ${pendingTransfer.amount} MAD vers ${pendingTransfer.beneficiaryName} ?`,
    true
  );
});

confirmYes?.addEventListener("click", () => {
  processTransfer();
});

confirmNo?.addEventListener("click", () => {
  hideConfirm();
});

closeBtn?.addEventListener("click", () => {
  hideConfirm();
});

if (usercirclebtn && deconnect) {
  usercirclebtn.addEventListener("click", function () {
    deconnect.classList.toggle("scale-y-100");
  });
}

if (deconnectbtn && deconnecticon) {
  deconnectbtn.addEventListener("click", function () {
    deconnecticon.classList.remove("fa-toggle-on", "text-green-600");
    deconnecticon.classList.add("fa-toggle-off", "text-red-600");
    window.location.href = "connexion.html";
  });
}

renderAccount(0);
renderBeneficiaries();
