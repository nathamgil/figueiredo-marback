(function () {
  const $ = s => document.querySelector(s), db = FM.db, e = FM.esc;
  const cod = new URLSearchParams(location.search).get('v');
  if (cod) { try { sessionStorage.setItem('fm-v', cod); } catch (x) {} }
  let origem = ''; try { origem = sessionStorage.getItem('fm-v') || ''; } catch (x) {}
  if (cod) { const l = db.links.find(l => l.cod === cod); if (l) { l.visitas++; FM.salvar(); } }

  if (db.escritorio.aviso && $('#aviso')) { $('#aviso').textContent = db.escritorio.aviso; $('#aviso').hidden = false; }

  /* ---- situações ---- */
  const S = {
    carro: { f: 'O banco quer levar meu carro', p: ['Com parcela em atraso, o banco costuma mandar uma notificação e depois pedir a busca e apreensão. Se o juiz autoriza, o carro pode ser levado antes de você ser ouvido.', 'Depois que o carro sai, os prazos são curtos. Por isso vale mostrar o contrato e a carta assim que ela chega.'], l: 'Decreto-Lei 911/1969, arts. 2º e 3º.', g: ['O contrato ou a cédula de crédito', 'A carta, com o envelope', 'Comprovantes das parcelas pagas', 'Documento do carro'] },
    conta: { f: 'O banco bloqueou minha conta', p: ['Bloquear e encerrar são coisas diferentes. Para encerrar, em regra, o banco precisa avisar antes e dizer o motivo.', 'Peça a explicação por escrito pelo canal oficial e anote o protocolo. Ele mostra quando você reclamou e o que responderam.'], l: 'Resolução CMN 4.753/2019.', g: ['Print do aviso no aplicativo', 'Protocolos, com data e hora', 'Extrato dos últimos meses', 'Contas que você não conseguiu pagar'] },
    nome: { f: 'Meu nome foi parar no Serasa', p: ['Antes da inscrição, o consumidor deve ser avisado por escrito. O registro também tem limite de tempo.', 'Comece descobrindo quem inscreveu, de quanto é e quando foi.'], l: 'Código de Defesa do Consumidor, art. 43.', g: ['Consulta completa, com data e credor', 'Comprovantes de que pagou, se pagou', 'Contrato, se houver', 'Conversas e protocolos com a empresa'] },
    emprestimo: { f: 'Apareceu um empréstimo que eu não fiz', p: ['Não use o dinheiro que caiu na conta e não faça Pix para "devolver" a quem ligou. Fale com o banco só pelo canal oficial.', 'Se o desconto for em benefício do INSS, dá para bloquear novos empréstimos pelo Meu INSS.'], l: 'Código de Defesa do Consumidor, arts. 14 e 39.', g: ['Extrato do dia em que o valor caiu', 'Extrato com os descontos', 'Protocolo da contestação no banco', 'Boletim de ocorrência'] },
    voo: { f: 'Perdi ou atrasaram meu voo', p: ['A companhia deve assistência conforme o tempo de espera: comunicação a partir de 1 hora, alimentação a partir de 2 e, a partir de 4, hospedagem em caso de pernoite.', 'Peça por escrito o motivo do atraso, ainda no aeroporto.'], l: 'Resolução ANAC 400/2016, arts. 26 e 27.', g: ['Cartão de embarque', 'Foto do painel com horário', 'Declaração do motivo', 'Notas do que você gastou'] }
  };
  const L = $('#lista');
  if (L) {
    L.innerHTML = Object.entries(S).map(([k, s]) => `<article class="sit" id="s-${k}"><h3><button aria-expanded="false" aria-controls="d-${k}"><span>${s.f}</span><i aria-hidden="true">+</i></button></h3>
      <div class="dentro" id="d-${k}" hidden><div class="saber">${s.p.map(p => `<p>${p}</p>`).join('')}<small>${s.l}</small></div>
      <div class="guardar"><h4>Guarde agora</h4><ul>${s.g.map(g => `<li><label><input type="checkbox" value="${g}"><span>${g}</span></label></li>`).join('')}</ul><button class="bt" data-contar="${k}">Contar o meu caso</button></div></div></article>`).join('');
    const abrir = (k, v) => document.querySelectorAll('.sit').forEach(a => { const on = a.id === 's-' + k && v; a.classList.toggle('ab', on); a.querySelector('h3 button').setAttribute('aria-expanded', on); a.querySelector('i').textContent = on ? '−' : '+'; a.querySelector('.dentro').hidden = !on; });
    L.addEventListener('click', ev => {
      const b = ev.target.closest('h3 button'); if (b) { const k = b.closest('.sit').id.slice(2); abrir(k, b.getAttribute('aria-expanded') !== 'true'); }
      const c = ev.target.closest('[data-contar]'); if (c) { $('#f-sit').value = c.dataset.contar; docs(); document.querySelectorAll(`#d-${c.dataset.contar} input:checked`).forEach(i => { const x = [...document.querySelectorAll('#f-docs input')].find(y => y.value === i.value); if (x) x.checked = true; }); $('#contar').scrollIntoView(); }
    });
    const doLink = db.links.find(l => l.cod === origem); if (doLink && doLink.sit) abrir(doLink.sit, true);
  }

  /* ---- tribunal x português ---- */
  const D = $('#duplo');
  if (D) {
    const T = { lei: 'Concedida em parte a antecipação de tutela para determinar a suspensão dos descontos, sob pena de multa. Cite-se a parte ré. Designe-se audiência de conciliação.', pt: '<mark>O juiz mandou o banco parar os descontos</mark> enquanto o caso é analisado. Ainda não é a decisão final. O banco vai ser avisado e vão marcar uma conversa entre vocês.' };
    const por = m => { D.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); const s = D.querySelector('.saida'); s.innerHTML = T[m]; s.classList.toggle('lei', m === 'lei'); };
    D.addEventListener('click', ev => ev.target.dataset.m && por(ev.target.dataset.m)); por('pt');
  }

  /* ---- confere ---- */
  const C = $('#conf');
  if (C) C.addEventListener('submit', ev => {
    ev.preventDefault(); const r = FM.conferir($('#cnum').value), o = $('#cres');
    o.innerHTML = r.r === 'curto' ? '<div class="nao"><b>Faltam números.</b>Digite com o DDD.</div>'
      : r.r === 'oficial' ? `<div class="oficial"><b>Este número é do escritório.</b>${e(r.c.rotulo)}. Mesmo assim, Pix só depois de conferir na sua pasta.</div>`
      : r.r === 'falso' ? '<div class="falso"><b>Este número não é nosso, e já foi denunciado.</b>Não pague e não mande documento. <a href="confere.html#denunciar">Contar o que aconteceu</a></div>'
      : '<div class="nao"><b>Este número não é do escritório.</b>Não pague e não mande documento. <a href="confere.html#denunciar">Contar o que aconteceu</a></div>';
  });
  const G = $('#den');
  if (G) G.addEventListener('submit', ev => {
    ev.preventDefault(); const n = $('#g-num').value, r = $('#g-rel').value.trim();
    if (FM.fone(n).length < 10 || !r) { $('#g-erro').textContent = 'Preencha o número com DDD e o que pediram.'; return; }
    db.golpes.unshift({ id: FM.id('g'), quando: FM.hoje(), numero: FM.mostraFone(n), relato: r, quem: $('#g-quem').value.trim() || 'Não informado', status: 'novo' }); FM.salvar();
    G.innerHTML = '<h2><span class="mt">Recebido.</span></h2><p>O escritório já vê a sua denúncia no painel. Se você pagou, fale agora com o seu banco, peça a devolução pelo MED do Pix e registre boletim de ocorrência.</p>';
  });

  /* ---- dados do escritório ---- */
  if ($('#d-end')) { $('#d-end').textContent = db.escritorio.endereco; $('#d-hor').textContent = db.escritorio.horario; $('#d-can').innerHTML = db.canais.map(c => e(c.rotulo)).join('<br>'); }

  /* ---- triagem ---- */
  const F = $('#triagem');
  function docs() { const s = S[$('#f-sit').value]; $('#f-docs').innerHTML = s ? '<b>O que você já tem em mãos:</b>' + s.g.map(g => `<label><input type="checkbox" value="${g}"><span>${g}</span></label>`).join('') : ''; }
  if (F) {
    $('#f-sit').innerHTML = '<option value="">escolha</option>' + Object.entries(FM.SIT).map(([k, v]) => `<option value="${k}">${v.toLowerCase()}</option>`).join('') + '<option value="outro">outro assunto</option>';
    $('#f-sit').addEventListener('change', docs);
    F.addEventListener('submit', ev => {
      ev.preventDefault(); const v = id => $(id).value.trim();
      const er = !v('#f-nome') ? 'Falta o seu nome.' : !v('#f-sit') ? 'Escolha o assunto.' : FM.fone(v('#f-fone')).length < 10 ? 'Confira o WhatsApp, com DDD.' : !v('#f-rel') ? 'Conte o que aconteceu.' : !$('#f-ok').checked ? 'Falta autorizar o uso dos dados.' : '';
      $('#f-erro').textContent = er; if (er) return;
      const l = db.links.find(l => l.cod === origem); if (l) l.conversas++;
      db.triagem.unshift({ id: FM.id('t'), quando: FM.hoje(), nome: v('#f-nome'), fone: FM.mostraFone(v('#f-fone')), situacao: v('#f-sit'), relato: v('#f-rel'), docs: [...document.querySelectorAll('#f-docs input:checked')].map(i => i.value), origem: l ? l.nome : 'Site', status: 'nova' }); FM.salvar();
      F.querySelector('fieldset').hidden = true; const o = $('#feito'); o.hidden = false;
      o.innerHTML = `<h3>${e(v('#f-nome').split(' ')[0])}, o escritório recebeu.</h3><p>O retorno vem só de ${db.canais.map(c => e(c.rotulo)).join(' ou ')}. Ninguém daqui pede Pix antes de contrato.</p><p>Demonstração: o seu relato já aparece na Triagem do painel.</p><a class="bt" href="painel.html#triagem">Ver no painel</a>`; o.focus(); o.scrollIntoView({ block: 'start' });
    });
  }

  /* ---- cena: a letra miúda ---- */
  const cena = $('#cena'); if (!cena || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const palco = cena.querySelector('.palco'), folha = $('#folha'), cl = [...folha.querySelectorAll('[data-c]')], notas = [...document.querySelectorAll('#notas p')], abre = $('#abre');
  let K = [], vw, vh;
  function medir() {
    vw = palco.clientWidth; vh = palco.clientHeight; folha.style.transform = 'none';
    const base = folha.getBoundingClientRect(), mob = vw < 860;
    K = [{ s: mob ? .32 : vw * .92 / 2040, x: mob ? 14 : vw * .04, y: mob ? 6 : 0 }];
    cl.forEach(c => {
      const r = c.getBoundingClientRect(), s = mob ? (vw - 36) / 622 : Math.min(vw * .6 / 620, 1.5), alvo = vh * (mob ? .33 : .34);
      K.push({ s, x: vw * .5 - (r.left - base.left + r.width / 2) * s, y: alvo - (r.top - base.top + r.height / 2) * s });
    });
    K.push({ ...K[3], y: K[3].y - vh * .3 });
    quadro();
  }
  const lim = v => Math.max(0, Math.min(1, v)), suave = t => t * t * (3 - 2 * t);
  let pend = false;
  function quadro() {
    pend = false; const r = cena.getBoundingClientRect(), topo = parseFloat(getComputedStyle(palco).top) || 0, p = lim((topo - r.top) / (r.height - palco.clientHeight)) * 4;
    const i = Math.min(3, Math.floor(p)), f = p - i, t = suave(lim(f / .5)), a = K[i], b = K[i + 1];
    const ls = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * t), q = Math.abs(b.s - a.s) < 1e-4 ? t : (ls - a.s) / (b.s - a.s);
    folha.style.transform = `translate(${a.x + (b.x - a.x) * q}px,${a.y + (b.y - a.y) * q}px) scale(${ls})`;
    abre.style.opacity = lim(1 - p * 5); abre.style.visibility = p > .22 ? 'hidden' : 'visible';
    abre.style.transform = `translateY(${-p * 120}px)`;
    cl.forEach((c, k) => { const g = lim((p - (k + .42)) / .32); c.style.setProperty('--g', g); c.classList.toggle('on', g > .4); });
    notas.forEach((n, k) => { const en = lim((p - (k + .68)) / .12), sa = k === 2 ? 0 : lim((p - (k + 1.02)) / .1), o = en * (1 - sa); n.style.opacity = o; n.style.visibility = o > .01 ? 'visible' : 'hidden'; n.style.transform = `translateY(${(1 - en) * 40}px)`; });
  }
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(quadro); } }, { passive: true });
  addEventListener('resize', medir); (document.fonts ? document.fonts.ready : Promise.resolve()).then(medir); medir();
})();
