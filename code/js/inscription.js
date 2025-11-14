let suivantButton = document.querySelector('button');
let alertBox = document.getElementById('alertFaild');
let bankData = JSON.parse(localStorage.getItem('YCD_Bank')) || [];
let mails = bankData.map((user) => user.mail);

function requireField(id) {
  const field = document.getElementById(id);
  if (!field) throw new Error('inexistant');
  if (!field.value.trim()) throw new Error('veuillez remplir tous les champs');
  return field.value.trim();
}

function getPrenom() {
  return requireField('prenom');
}

function getNom() {
  return requireField('nom');
}

function getMail() {
  const email = requireField('email');
  if (mails.includes(email)) throw new Error('mail déjà existant.');
  return email;
}

function getTelephone() {
  return requireField('telephone');
}

function getCivilite() {
  const field = document.getElementById('civilite');
  if (!field) throw new Error('inexistant');
  return field.value;
}

function getAdresse() {
  return requireField('adresse');
}

function getForm() {
  return {
    prenom: getPrenom(),
    nom: getNom(),
    mail: getMail(),
    telephone: getTelephone(),
    civilite: getCivilite(),
    adresse: getAdresse()
  };
}

suivantButton.addEventListener('click', () => {
  try {
    sessionStorage.setItem('inscriptionData', JSON.stringify(getForm()));
    const a = document.createElement('a');
    a.href = '../html/confirmation.html';
    a.click();
  } catch (erreur) {
    if (
      erreur.message === 'veuillez remplir tous les champs' ||
      erreur.message === 'mail déjà existant.' ||
      erreur.message === 'inexistant'
    ) {
      alertBox.innerText = erreur.message;
      alertBox.classList.remove('hidden');
      setTimeout(() => alertBox.classList.add('hidden'), 1500);
    } else {
      console.log(erreur.message);
    }
  }
});
