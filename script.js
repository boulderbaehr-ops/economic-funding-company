const members=[["california","California","California Economic Funding Company™","State member",-119.5,36.5],["colorado","Colorado","Colorado Economic Funding Company™","State member",-105.5,39],["canada","Canada","Canada Economic Funding Company™","National member",-106,57],["ecuador","Ecuador","Ecuador Funding Company™","National member",-78,-1.5],["mississippi","Mississippi","Mississippi Economic Funding Corporation™","State member",-89.5,32.5],["germany","Germany","Germany Economic Funding Company™","National member",10.45,51.16],["switzerland","Switzerland","Switzerland Economic Funding Company™","National member",8.23,46.82],["netherlands","Netherlands","Netherlands Economic Funding Company™","National member",5.29,52.13],["philippines","Philippines","Philippines Economic Funding Company™","National member",122,12.8],["portugal","Portugal","Portugal Economic Funding Company™","National member",-8.22,39.4],["chile","Chile","Chile Economic Funding Company™","National member",-71.5,-35.7],["brazil","Brazil","Brazil Economic Funding Company™","National member",-51.9,-14.2],["venezuela","Venezuela","Venezuela Economic Funding Company™","National member",-66.6,6.4],["caribbean","Caribbean","Caribbean Economic Funding Company™","Regional member",-75,17],["puerto-rico","Puerto Rico","Puerto Rico Economic Funding Company™","Territory member",-66.59,18.22]];
const menu=document.querySelector('.menu-toggle');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));document.querySelector('nav').classList.toggle('open',!open)});
let current=0,timer=null;const tour=document.getElementById('rotate-members');
function selectMember(index){current=(index+members.length)%members.length;const [key,name,title,kind]=members[current];document.querySelectorAll('[data-member]').forEach(b=>{const active=b.dataset.member===key;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});document.getElementById('member-logo').src='assets/'+key+(current>=5?'-clean.png':'-transparent.png');document.getElementById('member-logo').alt=title+' logo';document.getElementById('member-title').textContent=title;document.getElementById('member-kind').textContent=kind.toUpperCase();document.getElementById('member-contact').href='contact.html?entity='+key;document.getElementById('member-position').textContent=String(current+1).padStart(2,'0')+' / '+String(members.length).padStart(2,'0')}
function stopTour(){clearInterval(timer);timer=null;if(tour){tour.textContent='Play member tour';tour.setAttribute('aria-pressed','false')}}
if(tour){document.querySelectorAll('[data-member]').forEach(b=>b.addEventListener('click',()=>{stopTour();selectMember(members.findIndex(m=>m[0]===b.dataset.member))}));document.getElementById('prev-member').addEventListener('click',()=>{stopTour();selectMember(current-1)});document.getElementById('next-member').addEventListener('click',()=>{stopTour();selectMember(current+1)});tour.addEventListener('click',()=>{if(timer)stopTour();else{selectMember(current+1);timer=setInterval(()=>selectMember(current+1),4000);tour.textContent='Pause member tour';tour.setAttribute('aria-pressed','true')}});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})}
const form = document.getElementById('inquiry-form');
if (form) {
  const fields = form.elements;
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');
  const entity = new URLSearchParams(location.search).get('entity');
  if (members.some(member => member[0] === entity)) fields.entity.value = entity;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || fields._honey.value) return;
    for (const field of [fields.name, fields.email, fields.message]) {
      field.value = field.value.trim();
    }
    if (!form.reportValidity()) return;

    const selected = fields.entity.value;
    const member = members.find(item => item[0] === selected);
    if (!member && selected !== 'efc') {
      status.textContent = 'Please select Economic Funding Company or a listed member.';
      return;
    }
    const data = new FormData(form);
    data.set('region', member ? member[1] : 'EFC');
    data.set('entity', member ? member[2] : 'Economic Funding Company™');
    data.set('_subject', 'EFC Website Inquiry | ' + data.get('region'));

    button.disabled = true;
    status.textContent = 'Submitting your inquiry…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || ![true, 'true'].includes(result.success) ||
          /activat|confirm your email/i.test(result.message || '')) {
        throw new Error('Submission not confirmed');
      }
      form.reset();
      fields.entity.value = selected;
      status.textContent = 'Thank you. Your inquiry has been submitted to Economic Funding Company™.';
    } catch {
      status.textContent = 'We could not confirm your submission. Please try again or email Contact@EconomicFunding.org.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
}
