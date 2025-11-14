const alertFaild = document.getElementById('alertFaild');
const loginButton = document.querySelector('button');

function showError(message) {
  alertFaild.innerText = message;
  alertFaild.classList.remove('hidden');
  setTimeout(() => alertFaild.classList.add('hidden'), 1500);
}

loginButton.addEventListener('click', () => {
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const bankData = JSON.parse(localStorage.getItem('YCD_Bank')) || [];

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!email || !password) {
    showError("Veuillez saisir votre email et mot de passe.");
    return;
  }

  const currentUser = bankData.find(
    (user) => user.mail && user.mail.toLowerCase() === email
  );

  if (!currentUser) {
    showError("Compte introuvable. Merci de vous inscrire.");
    return;
  }

  if (currentUser.password !== password) {
    showError("Mot de passe incorrect.");
    passwordInput.value = '';
    return;
  }

  localStorage.setItem('currentUser', JSON.stringify({ index: bankData.indexOf(currentUser) }));
  localStorage.removeItem('YCD_BANK_DATA');
  if (window.YCD_syncLegacy) {
    window.YCD_syncLegacy();
  }
  window.location.href = 'compte.html';
});
