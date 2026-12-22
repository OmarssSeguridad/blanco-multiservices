
const language = document.querySelector('#language');
const translated = [...document.querySelectorAll('[data-en]')];
const spanish = translated.map(element => element.textContent);
const photo = document.querySelector('.photo');
const spanishPhotoLabel = photo?.getAttribute('aria-label');
function setLanguage(english) {
  document.documentElement.lang = english ? 'en' : 'es';
  translated.forEach((element, index) => {
    element.textContent = english ? element.dataset.en : spanish[index];
  });
  photo?.setAttribute('aria-label', english ? photo.dataset.labelEn : spanishPhotoLabel);
  language.textContent = english ? 'ES' : 'EN';
  language.setAttribute('aria-label', english ? 'Cambiar a español' : 'Switch to English');
}

const languageKey = 'blanco-language';
let savedLanguage;
try { savedLanguage = localStorage.getItem(languageKey); } catch {}
if (savedLanguage !== 'es' && savedLanguage !== 'en') {
  try { savedLanguage = sessionStorage.getItem(languageKey); } catch {}
}
const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
const detectedLanguage = browserLanguages
  .map(locale => (locale || '').toLowerCase().split('-')[0])
  .find(locale => locale === 'es' || locale === 'en');
const initialLanguage = savedLanguage === 'es' || savedLanguage === 'en'
  ? savedLanguage
  : detectedLanguage || 'en';

setLanguage(initialLanguage === 'en');
language.addEventListener('click', () => {
  const english = document.documentElement.lang === 'es';
  setLanguage(english);
  const selected = english ? 'en' : 'es';
  try {
    localStorage.setItem(languageKey, selected);
  } catch {
    try { sessionStorage.setItem(languageKey, selected); } catch {}
  }
});


const trustindexSlot = document.querySelector('#trustindex-widget');
if (trustindexSlot && (location.protocol === 'https:' || location.protocol === 'http:')) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    fetch('trustindex-config.php')
      .then(response => response.ok ? response.json() : {})
      .then(({widget}) => {
        if (typeof widget !== 'string' || !/^[a-zA-Z0-9]{8,80}$/.test(widget)) return;
        const loader = document.createElement('script');
        loader.src = 'https://cdn.trustindex.io/loader.js?' + widget;
        loader.async = true;
        trustindexSlot.append(loader);
      })
      .catch(() => { /* Direct Google Maps links remain available. */ });
  });
  observer.observe(trustindexSlot.closest('.reviews'));
}

const contactRequest = document.querySelector('#contact-request');
contactRequest?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = contactRequest.querySelector('button');
  const status = document.querySelector('#contact-status');
  const messages = {
    sending: ['Enviando mensaje…', 'Sending message…'],
    accepted: ['Tu mensaje fue enviado al servidor de correo.', 'Your message was accepted by the mail server.'],
    invalid: ['Revisa los campos e inténtalo de nuevo.', 'Check your entries and try again.'],
    unavailable: ['No se pudo confirmar el envío. Intenta nuevamente o llama a la oficina.', 'We could not confirm the submission. Try again or call our office.'],
  };
  const show = key => {
    status.textContent = messages[key][Number(document.documentElement.lang === 'en')];
  };
  button.disabled = true;
  show('sending');
  try {
    const response = await fetch(contactRequest.action, { method: 'POST', body: new FormData(contactRequest) });
    const data = await response.json();
    if (response.ok && data.result === 'accepted') {
      contactRequest.reset();
      show('accepted');
    } else {
      show(response.status === 422 || response.status === 413 ? 'invalid' : 'unavailable');
    }
  } catch {
    show('unavailable');
  } finally {
    button.disabled = false;
  }
});

const stateSearch = document.querySelector('#state-search');
if (stateSearch) {
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const states = [...document.querySelectorAll('[data-state]')];
  const noStates = document.querySelector('#no-states');
  const filterStates = () => {
    const query = normalize(stateSearch.value);
    states.forEach(state => {
      state.hidden = !normalize(state.dataset.state).includes(query);
    });
    noStates.hidden = states.some(state => !state.hidden);
  };
  stateSearch.closest('.tax-filter').hidden = false;
  stateSearch.addEventListener('input', filterStates);
  filterStates();
}
