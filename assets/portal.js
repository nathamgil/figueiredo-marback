(function () {
  const app = document.getElementById('app'), e = FM.esc;
  let id = null, aba = 'agora', modo = 'pt', fluxo = null, raf = 0;
  try { id = sessionStorage.getItem('fm-pasta'); if (localStorage.getItem('fm-letra') === '1') document.body.classList.add('g'); } catch (x) {}
  const h = location.hash.slice(1); if (h && FM.caso(h)) { id = h; }
  const C = () => FM.caso(id);
  const guarda = () => { FM.salvar(); };

  function entrar() {
    app.innerHTML = `<main class="ent"><section class="capa"><a href="./"><img src="img/marca-clara.png" alt="Figueirêdo Marback, voltar ao site"></a><h1>Sua pasta.</h1><p>O escritório manda um código por um dos números oficiais. Ninguém pede senha nem Pix aqui.</p></section>
    <form novalidate><h2>Entrar</h2><label class="campo"><span>Código da sua pasta</span><input class="cod" id="cod" autocomplete="off" autocapitalize="characters" placeholder="LUCIA"></label><p class="err" role="alert"></p><button class="bt">Abrir</button>
    <div class="demo">Demonstração, com pessoas fictícias:<br>${FM.db.casos.slice(0, 3).map(c => `<button type="button" class="bt leve p" data-c="${c.id}">${e(c.cliente)}</button>`).join('')}</div></form></main>`;
    const vai = c => { id = c.id; aba = 'agora'; try { sessionStorage.setItem('fm-pasta', id); } catch (x) {} FM.log(`${c.cliente} abriu a pasta`); guarda(); tela(); scrollTo(0, 0); };
    app.querySelector('form').addEventListener('submit', ev => { ev.preventDefault(); const v = document.getElementById('cod').value.trim().toUpperCase(), c = FM.db.casos.find(c => c.acesso === v); c ? vai(c) : app.querySelector('.err').textContent = 'Código não encontrado. Confira a mensagem do escritório.'; });
    app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => vai(FM.caso(b.dataset.c)));
  }

  const pend = c => c.provas.filter(p => p.s === 'falta' || p.s === 'refazer').length;
  const nomeVez = { cliente: 'Você', escritorio: 'Escritório', justica: 'Justiça', contraria: 'Outra parte' };
  const expl = { cliente: 'Falta algo que só você tem.', escritorio: 'Estamos preparando o próximo passo.', justica: 'Está com o juiz ou a secretaria.', contraria: 'Corre o prazo da outra parte.' };

  function tela() {
    const c = C(); if (!c) return entrar(); parar();
    const abas = [['agora', 'Em que pé está'], ['caminho', 'Caminho']].concat(c.audiencia ? [['audiencia', 'Audiência']] : [], [['provas', 'Provas', pend(c)], ['dinheiro', 'Dinheiro'], ['conversa', 'Conversa']]);
    if (!abas.some(a => a[0] === aba)) aba = 'agora';
    app.innerHTML = `<div class="pasta"><header class="cab"><a href="./"><img src="img/marca-clara.png" alt="Figueirêdo Marback"></a><div><button class="bt leve p" id="letra">${document.body.classList.contains('g') ? 'Letra normal' : 'Letra maior'}</button><button class="bt leve p" id="sair">Fechar pasta</button></div></header>
    <div class="abas" role="tablist">${abas.map(([k, n, q]) => `<button role="tab" aria-selected="${k === aba}" data-a="${k}">${n}${q ? `<b>${q}</b>` : ''}</button>`).join('')}</div><main class="miolo" role="tabpanel">${T[aba](c)}</main></div>`;
    app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { aba = b.dataset.a; tela(); });
    app.querySelector('.abas [aria-selected=true]').scrollIntoView({ block: 'nearest', inline: 'center' });
    document.getElementById('sair').onclick = () => { id = null; try { sessionStorage.removeItem('fm-pasta'); } catch (x) {} history.replaceState(null, '', location.pathname); entrar(); };
    document.getElementById('letra').onclick = () => { const on = document.body.classList.toggle('g'); try { localStorage.setItem('fm-letra', on ? '1' : '0'); } catch (x) {} tela(); };
    if (L[aba]) L[aba](c);
  }

  const T = {
    agora: c => `<p class="id">${e(c.tema)} · ${e(c.cliente)} e ${e(c.contra)}<br>${e(c.numero)} · ${e(c.vara)}</p>
      <h1><mark>${e(c.resumo)}</mark></h1><p class="prox"><b>Depois disso:</b> ${e(c.proximo)}</p><p style="margin-top:24px"><button class="ouvir">Ouvir em voz alta</button></p>
      ${pend(c) ? `<div class="falta"><div><b>${pend(c) === 1 ? 'Falta 1 documento seu' : 'Faltam ' + pend(c) + ' documentos seus'}</b>Dá para mandar a foto por aqui.</div><button class="bt" data-ir="provas">Mandar agora</button></div>` : ''}
      ${c.audiencia ? `<div class="falta"><div><b>${e(c.audiencia.tipo)}, ${FM.dataLonga(c.audiencia.quando)}, ${c.audiencia.hora}</b>${FM.quando(c.audiencia.quando)}</div><button class="bt leve" data-ir="audiencia">Me preparar</button></div>` : ''}
      <section class="vez"><h2>De quem é a vez</h2><ol>${Object.keys(nomeVez).map(k => `<li class="${c.vez === k ? 'on' : ''}"><b>${nomeVez[k]}</b>${c.vez === k ? `${expl[k]}<br>Desde ${FM.data(c.desde)}` : ''}</li>`).join('')}</ol></section>`,
    caminho: c => `<h1>O caminho até aqui</h1><div class="modo" role="group" aria-label="Modo de leitura"><button data-m="pt" aria-pressed="${modo === 'pt'}">Em português</button><button data-m="lei" aria-pressed="${modo === 'lei'}">Como está no tribunal</button></div>
      <ol class="linha-t">${c.caminho.slice().reverse().map(x => `<li><time>${FM.data(x.d)}<small>${FM.quando(x.d)}</small></time><p class="${modo === 'lei' ? 'lei' : ''}">${e(modo === 'lei' ? x.leg : x.pt)}</p></li>`).join('')}</ol>`,
    audiencia: c => { const a = c.audiencia, d = new Date(a.quando + 'T12:00');
      const it = [['doc', 'Documento com foto separado', 'RG, CNH ou carteira de trabalho.'], ['roupa', 'Roupa de sair', 'Camisa com manga. Vale mesmo por vídeo.'], ['lugar', 'Lugar quieto e com luz', 'Sentado, sem dirigir, sem gente passando atrás.'], ['net', 'Celular carregado e internet boa', 'Deixe o carregador por perto.'], ['cedo', 'Entrar 10 minutos antes', 'Chegar depois da hora pode encerrar o processo.']];
      return `<div class="aud"><div><p class="id">${e(a.tipo)}<br>${e(a.onde)}</p><p class="dia">${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}</p><p>${d.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${a.hora}, ${FM.quando(a.quando)}</p><p><button class="bt" id="cal">Pôr no calendário</button></p>
      <h2>O que vão perguntar</h2><div class="duvidas"><details><summary>Tem acordo?</summary><p>Se houver proposta, quem responde é você, depois de falar com o advogado. Não precisa decidir na pressa.</p></details><details><summary>O que aconteceu?</summary><p>Conte do seu jeito, na ordem em que foi. Se não lembrar uma data, diga que não lembra.</p></details><details><summary>E se eu não puder ir?</summary><p>Avise pela Conversa assim que souber. Faltar sem justificar pode encerrar o processo.</p></details></div></div>
      <div><h2 style="margin-top:0">Antes da hora</h2><ul class="chk">${it.map(([k, n, o]) => `<li><label><input type="checkbox" data-k="${k}" ${a.checks[k] ? 'checked' : ''}><span><b>${n}</b><small>${o}</small></span></label></li>`).join('')}</ul>
      <p style="margin-top:22px"><button class="bt leve" id="cam">${a.checks.camera ? 'Testar câmera de novo' : 'Testar câmera e microfone'}</button></p><div id="camb"></div></div></div>`; },
    provas: c => `<h1>O que junta no seu caso</h1><p class="selo">Foto inteira, sem corte, com luz. Se ficar ilegível, o escritório avisa aqui.</p>${c.provas.length ? c.provas.map((p, i) => `<div class="prova"><div><b>${e(p.n)}</b>${p.obs && p.s === 'refazer' ? `<p class="obs">${e(p.obs)}</p>` : ''}${p.img ? `<img src="${p.img}" alt="Arquivo enviado">` : p.arq ? `<p>${e(p.arq)}</p>` : ''}</div>${p.s === 'ok' ? '<span class="est">Conferido</span>' : p.s === 'enviado' ? '<span class="est"><mark>Enviado, em conferência</mark></span>' : `<label class="bt">${p.s === 'refazer' ? 'Mandar de novo' : 'Mandar'}<input class="sr" type="file" accept="image/*,.pdf" data-p="${i}"></label>`}</div>`).join('') : '<p>Nenhum documento pedido até agora.</p>'}`,
    dinheiro: c => { const et = ['Pedido entregue', 'Defesa da outra parte', 'Audiência', 'Decisão', 'Recursos, se houver', 'Cumprimento']; const n = { c1: 2, c2: 1, c3: 3, c4: 5, c5: 4, c6: 1 }[c.id] || 0;
      return `<h1>Quando sai o dinheiro?</h1><p class="prox">Ninguém pode prometer valor nem data. O que dá para mostrar é em que etapa o processo está. Pagamento, se houver, vem só na última.</p><h2>Etapas</h2><ol class="etapas">${et.map((x, i) => `<li class="${i < n ? 'ja' : i === n ? 'on' : ''}">${x}${i === n ? ', você está aqui' : ''}</li>`).join('')}</ol>
      <h2>O que você combinou com o escritório</h2>${c.pagamentos.length ? c.pagamentos.map(p => `<div class="sit-d"><b>${e(p.n)}</b><span>${e(p.v)} · ${FM.data(p.d)}</span><span class="est">${p.s === 'pago' ? 'Pago' : '<mark>Em aberto</mark>'}</span></div>`).join('') : '<p>Nenhuma cobrança registrada.</p>'}<p class="selo" style="margin-top:34px">Cobrança que não está nesta página não é do escritório. <a href="confere.html">Conferir um número</a></p>`; },
    conversa: c => `<h1>Conversa</h1><p class="selo">Fica tudo registrado aqui. O escritório responde em horário comercial.</p><div id="msgs">${c.mensagens.map(m => `<div class="msg ${m.de === 'cliente' ? 'eu' : ''}">${e(m.t)}<small>${m.de === 'cliente' ? 'Você' : 'Escritório'}, ${FM.quando(m.d)}</small></div>`).join('') || '<p>Nenhuma mensagem ainda.</p>'}</div><form class="manda"><label class="sr" for="mt">Mensagem</label><textarea class="cx" id="mt" placeholder="Escreva sua dúvida"></textarea><button class="bt">Enviar</button></form>`
  };

  const L = {
    agora(c) {
      app.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { aba = b.dataset.ir; tela(); scrollTo(0, 0); });
      const o = app.querySelector('.ouvir'); if (!('speechSynthesis' in window)) { o.hidden = true; return; }
      o.onclick = () => { if (speechSynthesis.speaking) { speechSynthesis.cancel(); o.classList.remove('on'); o.textContent = 'Ouvir em voz alta'; return; }
        const u = new SpeechSynthesisUtterance(`${c.resumo} Depois disso: ${c.proximo}. De quem é a vez: ${nomeVez[c.vez]}. ${expl[c.vez]}`); u.lang = 'pt-BR'; u.rate = .95; u.onend = () => { o.classList.remove('on'); o.textContent = 'Ouvir em voz alta'; }; speechSynthesis.speak(u); o.classList.add('on'); o.textContent = 'Parar'; };
    },
    caminho() { app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { modo = b.dataset.m; tela(); }); },
    audiencia(c) {
      const a = c.audiencia; if (!a.vista) { a.vista = true; guarda(); }
      app.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { a.checks[i.dataset.k] = i.checked; guarda(); });
      document.getElementById('cal').onclick = () => {
        const d = a.quando.replace(/-/g, ''), hh = a.hora.replace(':', ''), fim = String(+hh.slice(0, 2) + 1).padStart(2, '0') + hh.slice(2);
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Figueiredo Marback//Pasta//PT', 'BEGIN:VEVENT', 'UID:' + c.id + '@pasta', `DTSTART;TZID=America/Bahia:${d}T${hh}00`, `DTEND;TZID=America/Bahia:${d}T${fim}00`, 'SUMMARY:' + a.tipo, 'DESCRIPTION:Entre 10 minutos antes. Documento com foto.', 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Audiência em 1 hora', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); l.download = 'audiencia.ics'; l.click();
      };
      document.getElementById('cam').onclick = async () => {
        const b = document.getElementById('camb'); parar();
        try {
          fluxo = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          b.innerHTML = '<div class="cam"><video autoplay muted playsinline></video><div class="nv"><i></i></div><p>Está se vendo? Fale alguma coisa: a barra amarela tem que mexer. Nada é gravado.</p></div>'; b.querySelector('video').srcObject = fluxo;
          const ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(); ctx.createMediaStreamSource(fluxo).connect(an); const v = new Uint8Array(an.fftSize), i = b.querySelector('i');
          (function m() { an.getByteTimeDomainData(v); let x = 0; v.forEach(q => x = Math.max(x, Math.abs(q - 128))); i.style.width = Math.min(100, x * 1.6) + '%'; raf = requestAnimationFrame(m); })();
          a.checks.camera = true; guarda();
        } catch (x) { b.innerHTML = '<div class="cam"><p>A câmera não abriu. Autorize o uso no navegador ou teste em outro aparelho. Se não conseguir, avise pela Conversa.</p></div>'; }
      };
    },
    provas(c) {
      app.querySelectorAll('[data-p]').forEach(i => i.onchange = () => {
        const f = i.files[0]; if (!f) return; const p = c.provas[i.dataset.p];
        const fim = () => { p.s = 'enviado'; p.arq = f.name; if (c.vez === 'cliente' && !pend(c)) { c.vez = 'escritorio'; c.desde = FM.hoje(); c.resumo = 'Recebemos o que faltava. O escritório está conferindo.'; } FM.log(`${c.cliente} enviou: ${p.n}`); guarda(); tela(); };
        if (!f.type.startsWith('image/')) return fim();
        const im = new Image(); im.onload = () => { const k = Math.min(1, 480 / im.width), cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); p.img = cv.toDataURL('image/jpeg', .6); fim(); }; im.onerror = fim; im.src = URL.createObjectURL(f);
      });
    },
    conversa(c) {
      app.querySelector('form').addEventListener('submit', ev => { ev.preventDefault(); const t = document.getElementById('mt').value.trim(); if (!t) return; c.mensagens.push({ de: 'cliente', t, d: FM.hoje() }); guarda(); tela(); });
    }
  };
  function parar() { if (fluxo) fluxo.getTracks().forEach(t => t.stop()); fluxo = null; cancelAnimationFrame(raf); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  document.addEventListener('fm:mudou', tela);
  id ? tela() : entrar();
})();
