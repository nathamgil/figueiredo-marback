/* Painel, parte 1: casca, Hoje, Publicações, Traduções, Casos */
(function () {
  const app = document.getElementById('app'), dlg = document.getElementById('dlg'), e = FM.esc;
  let papel = 'tiago'; try { papel = sessionStorage.getItem('fm-papel') || 'tiago'; } catch (x) {}
  const db = () => FM.db;
  const P = window.PAINEL = { telas: {}, liga: {}, papel: () => papel };
  const MENU = [['hoje', 'Hoje'], ['publicacoes', 'Publicações'], ['traducoes', 'Traduções'], ['casos', 'Casos'], ['audiencias', 'Audiências'], null, ['triagem', 'Triagem'], ['golpes', 'Golpes'], null, ['conteudo', 'Conteúdo'], ['regua', 'Régua OAB'], null, ['site', 'Site'], ['equipe', 'Equipe']];
  const PODE = { tiago: null, estagio: ['hoje', 'publicacoes', 'traducoes', 'casos'], recepcao: ['hoje', 'audiencias', 'triagem', 'golpes'] };
  P.pode = k => !PODE[papel] || PODE[papel].includes(k);
  const conta = { publicacoes: () => db().publicacoes.filter(p => p.status === 'nova').length, traducoes: () => db().traducoes.length, triagem: () => db().triagem.filter(t => t.status === 'nova').length, golpes: () => db().golpes.filter(g => g.status === 'novo').length };
  let tela = location.hash.slice(1) || 'hoje'; if (!MENU.some(m => m && m[0] === tela)) tela = 'hoje';

  P.salvar = t => { if (t) FM.log(t); FM.salvar(); };
  P.toast = t => { const o = document.getElementById('toast'); o.textContent = t; o.classList.add('on'); clearTimeout(P._t); P._t = setTimeout(() => o.classList.remove('on'), 3200); };
  P.ir = k => { tela = k; document.getElementById('toast').classList.remove('on'); history.replaceState(null, '', '#' + k); P.desenha(); scrollTo(0, 0); };
  P.copiar = async (t, m) => { try { await navigator.clipboard.writeText(t); P.toast(m || 'Copiado.'); } catch (x) { P.dialogo(`<h1>Copie o texto</h1><textarea class="cx" style="min-height:220px">${e(t)}</textarea>`); } };
  P.dialogo = h => { dlg.innerHTML = `<div class="dl"><button class="bt leve x" data-x>Fechar</button>${h}</div>`; dlg.querySelector('[data-x]').onclick = () => dlg.close(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; return dlg; };
  P.cab = (t, s, d = '') => `<header><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div>${d}</header>`;

  P.desenha = () => {
    if (!P.pode(tela)) tela = 'hoje';
    app.innerHTML = `<div class="mesa"><aside class="lado"><img src="img/marca-clara.png" alt="Figueirêdo Marback"><nav aria-label="Painel">${MENU.map(m => !m ? '<hr>' : !P.pode(m[0]) ? '' : `<button data-t="${m[0]}" ${m[0] === tela ? 'aria-current="page"' : ''}>${m[1]}${conta[m[0]] && conta[m[0]]() ? `<b class="q">${conta[m[0]]()}</b>` : ''}</button>`).join('')}</nav>
      <div class="quem"><label for="papel">Ver como</label><select id="papel">${db().equipe.map(q => `<option value="${q.id}" ${q.id === papel ? 'selected' : ''}>${e(q.nome)}</option>`).join('')}</select><a href="./">Abrir o site</a><a href="cliente.html">Abrir a pasta do cliente</a></div></aside>
      <main class="area">${P.telas[tela]()}</main></div>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => P.ir(b.dataset.t));
    app.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => P.ir(b.dataset.ir));
    app.querySelectorAll('[data-caso]').forEach(b => b.onclick = () => P.abreCaso(b.dataset.caso));
    const at = app.querySelector('.lado [aria-current]'); if (at && innerWidth < 861) at.scrollIntoView({ block: 'nearest', inline: 'center' });
    document.getElementById('papel').onchange = ev => { papel = ev.target.value; try { sessionStorage.setItem('fm-papel', papel); } catch (x) {} P.desenha(); };
    if (P.liga[tela]) P.liga[tela]();
  };
  const A = s => app.querySelector(s), AA = s => [...app.querySelectorAll(s)];

  /* ---------------- HOJE ---------------- */
  const espera = () => db().casos.filter(c => c.mensagens.length && c.mensagens[c.mensagens.length - 1].de === 'cliente');
  P.telas.hoje = () => {
    const prz = db().prazos.filter(p => !p.feito).sort((a, b) => a.ate < b.ate ? -1 : 1), nv = conta.publicacoes(), esp = espera(), au = db().casos.filter(c => c.audiencia && c.audiencia.quando >= FM.hoje()).sort((a, b) => a.audiencia.quando < b.audiencia.quando ? -1 : 1);
    const pode = P.pode('publicacoes');
    const f = [pode && nv ? `<mark>${nv} publicações</mark> para ler` : '', pode && prz.length ? `${prz.length} prazos abertos` : '', esp.length ? `${esp.length} clientes esperando resposta` : '', conta.triagem() && P.pode('triagem') ? `${conta.triagem()} pessoas na triagem` : ''].filter(Boolean);
    const fr = f.length > 1 ? f.slice(0, -1).join(', ') + ' e ' + f[f.length - 1] : f[0] || 'Mesa limpa';
    return P.cab('Hoje', FM.dataLonga(FM.hoje())) + `<p class="frase">${fr.replace(/^(\d)/, '$1')}.</p><div class="hoje"><div>
      ${pode ? `<section><h2>Prazos</h2><ul class="fila">${prz.map(p => { const c = FM.caso(p.caso), n = -FM.dias(p.ate); return `<li class="${n <= 2 ? 'urg' : ''}"><time>${FM.data(p.ate)}<small>${FM.quando(p.ate)}</small></time><div><b>${e(p.nome)}</b><span>${c ? `${e(c.cliente)} e ${e(c.contra)}` : 'Sem caso'} · ${e(p.resp)}</span></div><button class="bt leve p" data-feito="${p.id}">Feito</button></li>`; }).join('') || '<li><span></span><span>Nenhum prazo aberto.</span></li>'}</ul></section>` : ''}
      <section><h2>Clientes esperando resposta</h2><ul class="fila">${esp.map(c => { const m = c.mensagens[c.mensagens.length - 1]; return `<li class="${FM.dias(m.d) >= 2 ? 'urg' : ''}"><time>${FM.quando(m.d)}</time><div><b>${e(c.cliente)}</b><span>${e(m.t)}</span></div><button class="bt leve p" data-caso="${c.id}">Responder</button></li>`; }).join('') || '<li><span></span><span>Ninguém esperando.</span></li>'}</ul></section></div>
      <div><section><h2>Próximas audiências</h2><ul class="pouco">${au.map(c => `<li><b>${FM.data(c.audiencia.quando)}, ${c.audiencia.hora}</b> ${FM.quando(c.audiencia.quando)}<br><button class="lk" data-caso="${c.id}">${e(c.cliente)}</button>, ${e(c.audiencia.tipo.toLowerCase())}<br>${preparo(c)}</li>`).join('') || '<li>Nenhuma marcada.</li>'}</ul></section>
      ${pode ? `<section><h2>Parados na Justiça</h2><ul class="pouco">${db().casos.filter(c => c.vez === 'justica').sort((a, b) => a.desde < b.desde ? -1 : 1).map(c => `<li><button class="lk" data-caso="${c.id}">${e(c.cliente)}</button><br>${FM.dias(c.desde)} dias sem andar, ${c.tribunal}</li>`).join('')}</ul></section>` : ''}
      <section><h2>Últimos movimentos</h2><ul class="pouco">${db().registro.slice(0, 5).map(r => `<li>${e(r.t)}<br><small>${r.d}</small></li>`).join('') || '<li>O que a equipe e os clientes fizerem aparece aqui.</li>'}</ul></section></div></div>`;
  };
  function preparo(c) { const a = c.audiencia, n = Object.values(a.checks).filter(Boolean).length; return !a.vista ? '<mark>Cliente ainda não abriu</mark>' : `Abriu a pasta, ${n} de 6 itens prontos`; }
  P.preparo = preparo;
  P.liga.hoje = () => AA('[data-feito]').forEach(b => b.onclick = () => { const p = db().prazos.find(p => p.id === b.dataset.feito); p.feito = true; P.salvar('Prazo concluído: ' + p.nome); P.toast('Prazo concluído.'); P.desenha(); });

  /* ---------------- PUBLICAÇÕES ---------------- */
  let sel = null;
  const REGRAS = [
    [/recurso inominado|embargos|apela/i, 'Avaliar recurso'], [/r[ée]plica/i, 'Réplica'], [/audi[êe]ncia/i, 'Avisar cliente da audiência'],
    [/juntar|comprovante|emendar/i, 'Juntar documento'], [/requerer o que entender|execu/i, 'Pedir execução'], [/conclusos/i, 'Só acompanhar'], [/distribu/i, 'Só acompanhar']
  ];
  const sugere = p => { const m = p.texto.match(/prazo de (\d+)/i), r = REGRAS.find(r => r[0].test(p.texto)); return { dias: m ? +m[1] : 0, ato: r ? r[1] : 'Ler e classificar' }; };
  const grifa = t => e(t).replace(/(no prazo de \d+ \([^)]+\) dias|sob pena de [^.,]+|parcialmente procedente|audiência de [a-zçãê]+(?: por videoconferência)?|recurso inominado)/gi, '<mark>$1</mark>');
  P.telas.publicacoes = () => {
    const L = db().publicacoes.slice().sort((a, b) => (a.status === 'nova' ? 0 : 1) - (b.status === 'nova' ? 0 : 1)); const p = L.find(x => x.id === sel) || L[0]; sel = p.id; const c = FM.caso(p.caso), s = sugere(p), uf = p.tribunal.slice(2);
    return P.cab('Publicações', 'O que saiu no Diário de Justiça com a OAB do escritório. Use J e K para andar na lista.') + `<div class="pub"><div class="li">${L.map(x => { const k = FM.caso(x.caso); return `<button data-p="${x.id}" ${x.id === sel ? 'aria-current="true"' : ''} class="${x.status !== 'nova' ? 'ok' : ''}"><b>${k ? e(k.cliente) : 'Sem caso ligado'}</b><small>${x.tribunal} · ${FM.quando(x.disp)}<br>${x.status === 'nova' ? sugere(x).ato + (sugere(x).dias ? `, ${sugere(x).dias} dias` : '') : 'Tratada'}</small></button>`; }).join('')}</div>
      <div class="tx"><p class="m">${c ? `${e(c.cliente)} e ${e(c.contra)}<br>${e(c.numero)} · ${e(c.vara)}` : `${p.tribunal} · ${p.tipo}`}</p><p class="lei">${grifa(p.texto)}</p></div>
      <div class="ac">${p.status !== 'nova' ? '<h2>Já tratada</h2><p>Se precisar, reabra para mudar o prazo.</p><button class="bt leve" id="reab">Reabrir</button>' : `<h2>Sugestão</h2><label class="campo"><span>O que fazer</span><input id="ato" value="${s.ato}"></label><label class="campo"><span>Dias úteis</span><input id="dias" type="number" min="0" max="60" value="${s.dias}"></label><label class="campo"><span>Quem faz</span><select id="resp">${db().equipe.filter(q => q.id !== 'recepcao').map(q => `<option>${e(q.nome)}</option>`).join('')}</select></label><div id="calc"></div>
      ${papel === 'tiago' ? '<button class="bt" id="conf">Confirmar prazo</button>' : '<button class="bt" disabled>Prazo: só advogado confirma</button>'}<button class="bt leve" id="sem">Ciente, sem prazo</button>`}${c ? '<button class="bt leve" id="trad">Mandar para tradução</button><button class="bt leve" data-caso="' + c.id + '">Abrir o caso</button>' : ''}</div></div>` + vivo();
  };
  P.liga.publicacoes = () => {
    const p = db().publicacoes.find(x => x.id === sel), c = FM.caso(p.caso);
    AA('[data-p]').forEach(b => b.onclick = () => { sel = b.dataset.p; P.desenha(); });
    const calc = () => { const o = A('#calc'); if (!o) return; const n = +A('#dias').value; if (!n) { o.innerHTML = '<p class="av">Sem prazo para contar.</p>'; return; } const r = FM.prazo(p.disp, n, p.tribunal.slice(2)); o.innerHTML = `<p class="fim">${FM.data(r.fim)}</p><p class="av">Publicada em ${FM.data(r.pub)}. Conta dias úteis, feriado nacional${p.tribunal === 'TJBA' ? ', 2 de julho' : ''} e Carnaval${r.pulou ? ', e pula o recesso de 20/12 a 20/01' : ''}. Feriado municipal e suspensão do tribunal: conferir.</p>`; };
    calc(); if (A('#dias')) A('#dias').oninput = calc;
    const prox = t => { P.toast(t); const n = db().publicacoes.find(x => x.status === 'nova'); if (n) sel = n.id; P.desenha(); };
    if (A('#conf')) A('#conf').onclick = () => { const n = +A('#dias').value; if (!n) { P.toast('Informe os dias ou use "Ciente, sem prazo".'); return; } const r = FM.prazo(p.disp, n, p.tribunal.slice(2)); db().prazos.push({ id: FM.id('z'), caso: p.caso, nome: A('#ato').value, ate: r.fim, resp: A('#resp').value, feito: false }); p.status = 'tratada'; if (c) { c.vez = 'escritorio'; c.desde = FM.hoje(); traduz(p, true); } P.salvar(`Prazo confirmado: ${A('#ato').value}, ${FM.data(r.fim)}`); prox(c ? 'Prazo confirmado. A tradução está pronta para revisar.' : 'Prazo confirmado.'); };
    if (A('#sem')) A('#sem').onclick = () => { p.status = 'tratada'; P.salvar('Publicação lida, sem prazo'); prox('Lida, sem prazo.'); };
    if (A('#reab')) A('#reab').onclick = () => { p.status = 'nova'; P.salvar(); P.desenha(); };
    if (A('#trad')) A('#trad').onclick = () => { traduz(p); P.salvar(); P.desenha(); P.toast('Está em Traduções, esperando revisão.'); };
    ligaVivo();
  };
  document.addEventListener('keydown', ev => { if (tela !== 'publicacoes' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || dlg.open || ev.ctrlKey || ev.metaKey) return; const k = ev.key.toLowerCase(); if (k !== 'j' && k !== 'k') return; const ids = AA('[data-p]').map(b => b.dataset.p), i = ids.indexOf(sel) + (k === 'j' ? 1 : -1); if (ids[i]) { sel = ids[i]; P.desenha(); } });

  /* ---------------- TRADUÇÕES ---------------- */
  const MODELO = [
    [/r[ée]plica/i, 'O banco ou a empresa se defendeu. Agora o escritório responde ao que foi dito.', 'Depois da resposta, o juiz decide o próximo passo.'],
    [/parcialmente procedente/i, 'Saiu a decisão. O juiz aceitou uma parte do pedido. O escritório vai explicar o que isso quer dizer e o que dá para fazer.', 'Ainda cabe recurso, seu ou da outra parte.'],
    [/audi[êe]ncia/i, 'Você precisa estar na audiência. A data, o link e o que separar estão na aba Audiência.', 'Na audiência, as partes conversam e podem ou não fechar acordo.'],
    [/comprovante de resid/i, 'O juiz pediu um comprovante de residência novo. Mande a foto pela aba Provas.', 'Com o documento, o processo continua.'],
    [/conclusos|aguarde-se/i, 'O processo está na fila do juiz. Não falta nada de você.', 'Sai a decisão. Não dá para saber o dia.'],
    [/exequente|executada/i, 'A outra parte não cumpriu no prazo. O escritório vai pedir a cobrança na Justiça.', 'O juiz analisa o pedido de cobrança.']
  ];
  function traduz(p, quieto) { if (!p.caso || db().traducoes.some(t => t.pub === p.id)) return; const m = MODELO.find(m => m[0].test(p.texto)); db().traducoes.push({ id: FM.id('d'), pub: p.id, caso: p.caso, leg: p.texto, pt: m ? m[1] : '', prox: m ? m[2] : '', vez: /comprovante|comparecer/i.test(p.texto) ? 'cliente' : !/prazo de/i.test(p.texto) && /conclusos|aguarde/i.test(p.texto) ? 'justica' : 'escritorio' }); }
  const RISCO = [[/garant|com certeza|vamos ganhar|causa ganha/i, 'Parece promessa de resultado.'], [/R\$\s?\d/i, 'Cita valor. Confira se já pode ser dito.'], [/antecipação de tutela|autos|exequ|réplica|contestação|liminar|citação|intima|procedente/i, 'Ainda tem juridiquês.']];
  P.telas.traducoes = () => P.cab('Traduções', 'O cliente só vê depois que alguém do escritório aprova.') + (db().traducoes.map(t => { const c = FM.caso(t.caso); return `<article class="trad" data-tr="${t.id}"><div><b>${e(c.cliente)} e ${e(c.contra)}</b><p class="lei">${grifa(t.leg)}</p></div><div><label class="campo"><span>O que o cliente vai ler</span><textarea data-f="pt">${e(t.pt)}</textarea></label><label class="campo"><span>E depois disso</span><input data-f="prox" value="${e(t.prox)}"></label><label class="campo"><span>De quem é a vez</span><select data-f="vez">${Object.entries(FM.VEZ).map(([k, v]) => `<option value="${k}" ${k === t.vez ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label><div class="aviso" role="status"></div><div class="pe"><button class="bt" data-ok>Aprovar e mostrar ao cliente</button><button class="bt leve" data-no>Descartar</button></div></div></article>`; }).join('') || '<p class="vazio">Nada para revisar. Em Publicações, use "Mandar para tradução".</p>');
  P.liga.traducoes = () => AA('[data-tr]').forEach(a => {
    const t = db().traducoes.find(t => t.id === a.dataset.tr), c = FM.caso(t.caso), av = a.querySelector('.aviso');
    const ver = () => { const x = a.querySelector('[data-f=pt]').value; av.textContent = RISCO.filter(r => r[0].test(x)).map(r => r[1]).join(' '); }; ver();
    a.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { t[i.dataset.f] = i.value; FM.salvar(); ver(); });
    a.querySelector('[data-ok]').onclick = () => { if (!t.pt.trim()) { P.toast('Escreva o texto para o cliente.'); return; } c.caminho.push({ d: FM.hoje(), ok: 1, leg: t.leg, pt: t.pt }); c.resumo = t.pt; c.proximo = t.prox || c.proximo; if (c.vez !== t.vez) { c.vez = t.vez; c.desde = FM.hoje(); } if (/comprovante de residência/i.test(t.leg) && !c.provas.some(p => /residência/.test(p.n))) c.provas.push({ n: 'Comprovante de residência atualizado', s: 'falta' }); db().traducoes = db().traducoes.filter(x => x !== t); P.salvar(`${c.cliente} já vê o novo andamento`); P.desenha(); P.toast(`${c.cliente} já vê isso na pasta.`); };
    a.querySelector('[data-no]').onclick = () => { db().traducoes = db().traducoes.filter(x => x !== t); P.salvar(); P.desenha(); };
  });

  /* ---------------- CASOS ---------------- */
  let q = '';
  P.telas.casos = () => P.cab('De quem é a vez', 'Cada caso fica na coluna de quem precisa agir. O número de dias mostra o que travou.', `<input class="cx busca" id="q" aria-label="Buscar caso" placeholder="Buscar cliente, empresa ou número" value="${e(q)}">`) + `<div class="vezes">${['escritorio', 'cliente', 'justica', 'contraria'].map(v => { const l = db().casos.filter(c => c.vez === v && (c.cliente + c.contra + c.numero + c.tema).toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.desde < b.desde ? -1 : 1); return `<div class="${v === 'escritorio' ? 'esc-col' : ''}"><h2>${FM.VEZ[v][0]}<span>${l.length}</span></h2>${l.map(c => { const n = FM.dias(c.desde); return `<button class="ficha" data-caso="${c.id}"><b>${e(c.cliente)}</b><small>${e(c.tema)}<br>${e(c.contra)}, ${c.tribunal}</small><i class="${n >= 30 ? 'par' : ''}">${n === 0 ? 'desde hoje' : n + (n === 1 ? ' dia' : ' dias')}</i></button>`; }).join('')}</div>`; }).join('')}</div>`;
  P.liga.casos = () => { A('#q').oninput = ev => { q = ev.target.value; P.desenha(); const i = A('#q'); i.focus(); i.setSelectionRange(q.length, q.length); }; };
  P.abreCaso = id => {
    const c = FM.caso(id), din = papel === 'tiago';
    const d = P.dialogo(`<h1>${e(c.cliente)}</h1><p>${e(c.tema)} · ${e(c.contra)}<br><span class="lei">${e(c.numero)} · ${e(c.vara)} · ${c.tribunal}</span></p><div class="duas"><div>
      <h2>O que o cliente está lendo</h2><p><mark>${e(c.resumo)}</mark></p><h2>De quem é a vez</h2><select class="cx" id="vz">${Object.entries(FM.VEZ).map(([k, v]) => `<option value="${k}" ${k === c.vez ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
      <h2>Provas</h2>${c.provas.map((p, i) => `<div class="pr"><div><b>${e(p.n)}</b><br>${{ ok: 'Conferido', falta: 'Esperando o cliente', enviado: 'Chegou, falta conferir', refazer: 'Pedido de novo' }[p.s]}</div>${p.img ? `<img src="${p.img}" alt="">` : ''}${p.s === 'enviado' ? `<span><button class="bt p" data-po="${i}">Serve</button> <button class="bt leve p" data-pr="${i}">Pedir de novo</button></span>` : ''}</div>`).join('') || '<p>Nenhuma pedida.</p>'}
      <form class="pr" id="np"><input class="cx" style="flex:1" aria-label="Pedir documento" placeholder="Pedir outro documento"><button class="bt p">Pedir</button></form>
      ${din ? `<h2>Honorários</h2>${c.pagamentos.map(p => `<div class="pr"><span>${e(p.n)}</span><b>${e(p.v)} · ${FM.data(p.d)} · ${p.s === 'pago' ? 'pago' : 'em aberto'}</b></div>`).join('') || '<p>Nada registrado.</p>'}` : ''}</div>
      <div><h2>Conversa</h2>${c.mensagens.map(m => `<div class="msg ${m.de === 'cliente' ? '' : 'eu'}">${e(m.t)}</div>`).join('') || '<p>Sem mensagens.</p>'}<form id="rm"><label class="sr" for="rt">Resposta</label><textarea class="cx" id="rt" placeholder="Responder na pasta do cliente"></textarea><p style="margin-top:10px"><button class="bt p">Enviar</button> <a class="bt leve p" target="_blank" href="cliente.html#${c.id}">Ver como cliente</a></p></form>
      <h2>Andamentos</h2>${c.caminho.slice().reverse().map(x => `<div class="pr" style="display:block"><b>${FM.data(x.d)}</b> ${e(x.pt)}<br><span class="lei" style="color:#555">${e(x.leg)}</span></div>`).join('')}</div></div>`);
    d.querySelector('#vz').onchange = ev => { c.vez = ev.target.value; c.desde = FM.hoje(); P.salvar(`${c.cliente}: vez mudou para ${FM.VEZ[c.vez][0]}`); P.desenha(); P.toast('Mudou no painel e na pasta do cliente.'); };
    d.querySelectorAll('[data-po]').forEach(b => b.onclick = () => { c.provas[b.dataset.po].s = 'ok'; P.salvar('Prova conferida: ' + c.provas[b.dataset.po].n); P.abreCaso(id); });
    d.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { const p = c.provas[b.dataset.pr]; p.s = 'refazer'; p.obs = 'Ficou ilegível. Mande de novo, com luz e sem cortar.'; delete p.img; c.vez = 'cliente'; c.desde = FM.hoje(); P.salvar('Pedido de novo: ' + p.n); P.abreCaso(id); P.desenha(); });
    d.querySelector('#np').onsubmit = ev => { ev.preventDefault(); const v = d.querySelector('#np input').value.trim(); if (!v) return; c.provas.push({ n: v, s: 'falta' }); P.salvar(`Pedido a ${c.cliente}: ${v}`); P.abreCaso(id); P.toast('O cliente já vê o pedido.'); };
    d.querySelector('#rm').onsubmit = ev => { ev.preventDefault(); const t = d.querySelector('#rt').value.trim(); if (!t) return; c.mensagens.push({ de: 'escritorio', t, d: FM.hoje() }); P.salvar(`Resposta enviada a ${c.cliente}`); P.abreCaso(id); P.desenha(); P.toast('Resposta na pasta do cliente.'); };
  };

  /* ---------------- AO VIVO: totais reais do DJEN, sem nomes ---------------- */
  const vivo = () => `<section class="vivo escuro"><h2>Diário ao vivo</h2><p>Consulta pública do CNJ pela OAB. Esta demonstração mostra só totais: nenhum nome ou processo fica na tela ou salvo.</p><form id="vf"><input id="vo" aria-label="Número da OAB" inputmode="numeric" value="39836"><select id="vu" aria-label="UF">${'BA AC AL AM AP CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ').map(u => `<option>${u}</option>`).join('')}</select><button class="bt am">Consultar 30 dias</button></form><div id="vr" aria-live="polite"></div></section>`;
  function ligaVivo() {
    A('#vf').onsubmit = async ev => {
      ev.preventDefault(); const o = A('#vr'), oab = A('#vo').value.replace(/\D/g, ''), uf = A('#vu').value; if (!oab) return;
      const bt = A('#vf .bt'); bt.disabled = true; o.innerHTML = '<p>Consultando o Diário…</p>';
      const d0 = new Date(); d0.setDate(d0.getDate() - 30); const f = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      try {
        const dias = {}, trib = {}, proc = new Set(); let tot = 0, lido = 0;
        for (let pg = 1; pg <= 8; pg++) {
          const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 25000);
          const r = await fetch(`https://comunicaapi.pje.jus.br/api/v1/comunicacao?numeroOab=${oab}&ufOab=${uf}&itensPorPagina=100&pagina=${pg}&dataDisponibilizacaoInicio=${f(d0)}&dataDisponibilizacaoFim=${f(new Date())}`, { signal: ctl.signal }); clearTimeout(tm);
          if (!r.ok) throw new Error(r.status); const j = await r.json(); tot = j.count || 0; const it = j.items || []; lido += it.length;
          it.forEach(i => { dias[i.data_disponibilizacao] = (dias[i.data_disponibilizacao] || 0) + 1; trib[i.siglaTribunal] = (trib[i.siglaTribunal] || 0) + 1; proc.add(i.numero_processo); });
          if (!it.length || lido >= tot) break;
        }
        const ds = Object.keys(dias).sort(), mx = Math.max(1, ...Object.values(dias)), tr = Object.entries(trib).sort((a, b) => b[1] - a[1]);
        o.innerHTML = tot ? `<div class="nums"><div><b>${tot}</b>publicações</div><div><b>${proc.size}${lido < tot ? '+' : ''}</b>processos diferentes</div><div><b>${tr.length}</b>tribunais</div></div><div class="dias" role="img" aria-label="Publicações por dia, máximo ${mx}">${ds.map(d => `<i style="height:${dias[d] / mx * 100}%" title="${FM.data(d)}: ${dias[d]}"></i>`).join('')}</div><small>${FM.data(ds[0])} a ${FM.data(ds[ds.length - 1])}, maior dia com ${mx}. ${tr.slice(0, 5).map(t => `${e(t[0])} ${t[1]}`).join(', ')}. Fonte: DJEN, CNJ.</small>` : '<p>Nenhuma publicação para essa OAB nos últimos 30 dias.</p>';
      } catch (x) { o.innerHTML = '<p>O Diário não respondeu agora. Ele limita consultas seguidas: espere um minuto e tente de novo.</p>'; }
      bt.disabled = false;
    };
  }
  document.addEventListener('fm:mudou', () => { if (!/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !dlg.open) P.desenha(); });
  P.A = A; P.AA = AA; P.espera = espera;
  addEventListener('DOMContentLoaded', P.desenha);
})();
