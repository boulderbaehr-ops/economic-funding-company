const languages = {en:'English', es:'Español', de:'Deutsch', he:'עברית', fr:'Français', pt:'Português'};
const tags = {fr:'fr-CA', pt:'pt-BR'};
const preference = 'efc-language';
const query = new URLSearchParams(location.search);
let language = query.get('lang');
if (!Object.hasOwn(languages, language)) {
  try { language = localStorage.getItem(preference); } catch {}
}
if (!Object.hasOwn(languages, language)) language = 'en';

const text = number => translations[language]['EFC-' + String(number).padStart(3,'0')];
function localizedLink(href) {
  const url = new URL(href, location.href);
  url.searchParams.set('lang', language);
  return url.href;
}

// Cache original text nodes once. Never replace the form or its fields.
const sources = new Map(Object.entries(translations.en).map(([id,value]) => [value,id]));
const labels = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
for (let node; (node = walker.nextNode());) {
  const original = node.data;
  const key = sources.get(original.trim());
  if (key) labels.push({node, original, key});
}
const picker = document.createElement('select');
picker.id = 'language';
for (const [id,name] of Object.entries(languages)) {
  const option = new Option(name,id);
  option.lang = tags[id] || id;
  picker.add(option);
}
document.querySelector('.menu-toggle').before(picker);
const route = location.pathname.split('/').pop() || 'index.html';
const titleId = {'index.html':5,'about.html':6,'entities.html':7,'contact.html':8,'thank-you.html':120};
const initialTitle = document.title;
const nextPage = document.querySelector('input[name="_next"]')?.value;
const kindId = {'State member':58,'National member':127,'Regional member':128,'Territory member':129};
const messages = {
 en:['Please check the required fields and selected company.','Complete the FormSubmit spam check if prompted.','No confirmation here yet. Check for a FormSubmit tab or a confirmation email before trying again.'],
 es:['Revise los campos obligatorios y la entidad seleccionada.','Si se le solicita, complete la verificación de FormSubmit.','Aún no hay confirmación. Antes de volver a intentarlo, busque una pestaña de FormSubmit o un correo de confirmación.'],
 de:['Bitte prüfen Sie die Pflichtfelder und das ausgewählte Unternehmen.','Bitte schließen Sie bei Aufforderung die Spamprüfung von FormSubmit ab.','Noch keine Bestätigung. Prüfen Sie vor einem erneuten Versuch, ob ein FormSubmit-Tab oder eine Bestätigungs-E-Mail vorliegt.'],
 he:['בדקו את שדות החובה ואת החברה שנבחרה.','אם תתבקשו, השלימו את בדיקת הספאם של FormSubmit.','טרם התקבל אישור. לפני ניסיון נוסף, בדקו אם נפתחה כרטיסייה של FormSubmit או התקבל אישור בדוא״ל.'],
 fr:['Vérifiez les champs obligatoires et l’entité sélectionnée.','Si on vous le demande, effectuez la vérification antipourriel de FormSubmit.','Aucune confirmation pour le moment. Avant de réessayer, vérifiez si un onglet FormSubmit est ouvert ou si vous avez reçu un courriel de confirmation.'],
 pt:['Confira os campos obrigatórios e a empresa selecionada.','Se solicitado, conclua a verificação de spam do FormSubmit.','Ainda não há confirmação. Antes de tentar novamente, verifique se há uma aba do FormSubmit aberta ou se recebeu um e-mail de confirmação.']
};
function renderLanguage() {
  const rtl = language === 'he';
  document.documentElement.lang = tags[language] || language;
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  document.title = language === 'en' ? initialTitle : text(titleId[route] || 5) + ' | Economic Funding Company';
  picker.value = language;
  picker.setAttribute('aria-label',text(131));
  for (const {node,original,key} of labels) {
    let value = translations[language][key];
    // Restore the English banner break without splitting the shared translation key.
    if (language === 'en' && key === 'EFC-077') value = value.replace(' community', '\ncommunity');
    if (rtl && /[א-ת]/.test(value)) {
      value = value.replace(/Economic Funding Company™?|\bEFC\b|\d+%?/g, '\u2066$&\u2069');
    }
    node.data = original.replace(original.trim(), () => value);
  }
  for (const [selector,id] of Object.entries({
    '.menu-toggle':4, '.brand':5, nav:5, '#prev-member':132, '#next-member':133, '.member-selector':112
  })) document.querySelectorAll(selector).forEach(el => el.setAttribute('aria-label',text(id)));
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (!href.startsWith('#') && link.origin === location.origin && link.pathname.endsWith('.html')) {
      link.href = localizedLink(href);
    }
  }
  document.querySelectorAll('.map img').forEach(img => img.alt = text(134));
  document.querySelectorAll('.hero-image img').forEach(img => img.alt = text(135));
  if (tour) {
    document.querySelectorAll('[data-member]').forEach(button => {
      const index = members.findIndex(m => m[0] === button.dataset.member);
      button.title = text(61 + index);
      button.setAttribute('aria-label',button.title);
    });
    tour.textContent = text(timer ? 126 : 56);
    selectMember(current);
  }
  if (form) {
    form.elements._next.value = localizedLink(nextPage);
    form.querySelectorAll('input,textarea').forEach(el => el.dir = el.type === 'email' ? 'ltr' : 'auto');
    form.querySelector('option[value="efc"]').dir = 'ltr';
    const status = document.getElementById('form-status');
    if (status.textContent) status.textContent = messages[language][status.dataset.message];
  }
}
picker.addEventListener('change', () => {
  language = picker.value;
  try { localStorage.setItem(preference, language); } catch {}
  const url = new URL(location.href);
  url.searchParams.set('lang',language);
  history.replaceState(history.state,'',url);
  renderLanguage();
});

const members=[["california","California","California Economic Funding Company™","State member",-119.5,36.5],["colorado","Colorado","Colorado Economic Funding Company™","State member",-105.5,39],["canada","Canada","Canada Economic Funding Company™","National member",-106,57],["ecuador","Ecuador","Ecuador Funding Company™","National member",-78,-1.5],["mississippi","Mississippi","Mississippi Economic Funding Corporation™","State member",-89.5,32.5],["germany","Germany","Germany Economic Funding Company™","National member",10.45,51.16],["switzerland","Switzerland","Switzerland Economic Funding Company™","National member",8.23,46.82],["netherlands","Netherlands","Netherlands Economic Funding Company™","National member",5.29,52.13],["philippines","Philippines","Philippines Economic Funding Company™","National member",122,12.8],["portugal","Portugal","Portugal Economic Funding Company™","National member",-8.22,39.4],["chile","Chile","Chile Economic Funding Company™","National member",-71.5,-35.7],["brazil","Brazil","Brazil Economic Funding Company™","National member",-51.9,-14.2],["venezuela","Venezuela","Venezuela Economic Funding Company™","National member",-66.6,6.4],["caribbean","Caribbean","Caribbean Economic Funding Company™","Regional member",-75,17],["puerto-rico","Puerto Rico","Puerto Rico Economic Funding Company™","Territory member",-66.59,18.22]];
const menu=document.querySelector('.menu-toggle');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));document.querySelector('nav').classList.toggle('open',!open)});
let current=0,timer=null;const tour=document.getElementById('rotate-members');
function selectMember(index){current=(index+members.length)%members.length;const [key,name,title,kind]=members[current];document.querySelectorAll('[data-member]').forEach(b=>{const active=b.dataset.member===key;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});document.getElementById('member-logo').src='assets/'+key+(current>=5?'-clean.png':'-transparent.png');document.getElementById('member-logo').alt=title;document.getElementById('member-title').textContent=title;document.getElementById('member-kind').textContent=text(kindId[kind]).toUpperCase();document.getElementById('member-contact').href=localizedLink('contact.html?entity='+key);document.getElementById('member-position').textContent=String(current+1).padStart(2,'0')+' / '+String(members.length).padStart(2,'0')}
function stopTour(){clearInterval(timer);timer=null;if(tour){tour.textContent=text(56);tour.setAttribute('aria-pressed','false')}}
if(tour){document.querySelectorAll('[data-member]').forEach(b=>b.addEventListener('click',()=>{stopTour();selectMember(members.findIndex(m=>m[0]===b.dataset.member))}));document.getElementById('prev-member').addEventListener('click',()=>{stopTour();selectMember(current-1)});document.getElementById('next-member').addEventListener('click',()=>{stopTour();selectMember(current+1)});tour.addEventListener('click',()=>{if(timer)stopTour();else{selectMember(current+1);timer=setInterval(()=>selectMember(current+1),4000);tour.textContent=text(126);tour.setAttribute('aria-pressed','true')}});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})}
const form = document.getElementById('inquiry-form');
if (form) {
  const fields = form.elements;
  const status = document.getElementById('form-status');
  let reminder;
  function showStatus(index) {
    status.dataset.message = index;
    status.textContent = messages[language][index];
  }
  const entity = new URLSearchParams(location.search).get('entity');
  if (members.some(member => member[0] === entity)) fields.entity.value = entity;

  form.addEventListener('submit', event => {
    for (const field of [fields.name, fields.email, fields.message]) field.value = field.value.trim();
    const member = members.find(item => item[0] === fields.entity.value);
    if (fields._honey.value || !form.reportValidity() || (!member && fields.entity.value !== 'efc')) {
      event.preventDefault();
      showStatus(0);
      return;
    }
    fields.region.value = member ? member[1] : 'EFC';
    fields._subject.value = 'EFC Website Inquiry | ' + fields.region.value;
    showStatus(1);
    clearTimeout(reminder);
    reminder = setTimeout(() => {
      showStatus(2);
    }, 30000);
  });
  form.addEventListener('formdata', event => {
    const member = members.find(item => item[0] === fields.entity.value);
    event.formData.set('entity', member ? member[2] : 'Economic Funding Company™');
  });
  window.addEventListener('pageshow', () => { clearTimeout(reminder); status.textContent = ''; });
}
renderLanguage();
