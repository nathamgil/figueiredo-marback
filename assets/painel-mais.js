/* Painel, parte 2: Audiências, Triagem, Golpes, Conteúdo, Régua, Site, Equipe */
(function () {
  const P = PAINEL, e = FM.esc, A = P.A, AA = P.AA, db = () => FM.db;

  /* ---------------- AUDIÊNCIAS ---------------- */
  P.telas.audiencias = () => {
    const l = db().casos.filter(c => c.audiencia).sort((a, b) => a.audiencia.quando < b.audiencia.quando ? -1 : 1);
    return P.cab('Audiências', 'Quem já se preparou e quem precisa de um lembrete.') + l.map(c => { const a = c.audiencia, K = { doc: 'documento', roupa: 'roupa', lugar: 'lugar', net: 'internet', cedo: 'horário', camera: 'câmera testada' }; return `<article class="cartao"><div class="topo"><div><h2>${FM.dataLonga(a.quando)}, ${a.hora}</h2><p>${e(c.cliente)} e ${e(c.contra)}, ${e(a.tipo.toLowerCase())}, ${c.tribunal}</p></div><b>${FM.quando(a.quando)}</b></div><p>${P.preparo(c)}</p>${Object.entries(K).map(([k, n]) => `<span class="tag" style="${a.checks[k] ? 'background:var(--mt)' : ''}">${a.checks[k] ? '✓ ' : ''}${n}</span>`).join('')}<div class="pe"><button class="bt p" data-lem="${c.id}">Copiar lembrete</button><button class="bt leve p" data-caso="${c.id}">Abrir o caso</button></div></article>`; }).join('');
  };
  P.liga.audiencias = () => AA('[data-lem]').forEach(b => b.onclick = () => { const c = FM.caso(b.dataset.lem), a = c.audiencia; P.copiar(`Oi, ${c.cliente.split(' ')[0]}. Sua audiência é ${FM.dataLonga(a.quando)}, às ${a.hora}, por vídeo. Abra sua pasta para testar a câmera e ver o que separar. Entre 10 minutos antes, com documento e camisa com manga.`, 'Lembrete copiado. Envie por um número oficial.'); });

  /* ---------------- TRIAGEM ---------------- */
  P.telas.triagem = () => {
    const l = db().triagem, nv = l.filter(t => t.status === 'nova'), ou = l.filter(t => t.status !== 'nova');
    const urg = t => t.situacao === 'carro' || /leil|apreens|sal[áa]rio|carta/i.test(t.relato);
    return P.cab('Triagem', 'Relatos que chegaram pelo site. O mais sensível a prazo vem primeiro.') + (nv.sort((a, b) => urg(b) - urg(a)).map(t => `<article class="cartao"><div class="topo"><div><h2>${e(t.nome)}</h2><p>${FM.SIT[t.situacao] || 'Outro assunto'} · ${e(t.fone)} · ${FM.quando(t.quando)}</p></div><p>${urg(t) ? '<mark>Olhar primeiro</mark>' : ''}</p></div><p style="font-size:20px">${e(t.relato)}</p>${t.docs.map(d => `<span class="tag">✓ ${e(d)}</span>`).join('') || '<span class="tag">Ainda sem documentos</span>'}<span class="tag">Veio de: ${e(t.origem)}</span><div class="pe"><button class="bt p" data-ac="${t.id}">Abrir pasta</button><button class="bt leve p" data-co="${t.id}">Verificar conflito</button><button class="bt leve p" data-re="${t.id}">Não é para nós</button></div></article>`).join('') || '<p class="vazio">Ninguém esperando.</p>') + (ou.length ? `<h2 style="margin-top:34px">Já tratados</h2>${ou.map(t => `<p>${e(t.nome)}: ${t.status === 'aceita' ? 'virou pasta' : 'encerrado'}</p>`).join('')}` : '');
  };
  P.liga.triagem = () => {
    const pega = id => db().triagem.find(t => t.id === id);
    AA('[data-co]').forEach(b => b.onclick = () => { const t = pega(b.dataset.co); const ac = db().casos.filter(c => t.relato.toLowerCase().includes(c.contra.toLowerCase()) || c.cliente.toLowerCase() === t.nome.toLowerCase()); P.dialogo(`<h1>Conflito</h1><p>${ac.length ? 'Encontrado em: ' + ac.map(c => e(c.cliente) + ' e ' + e(c.contra)).join(', ') : 'Nenhum nome do relato bate com cliente ou parte contrária já cadastrada.'}</p><p>A busca olha só o que está no painel. A decisão é do advogado.</p>`); });
    AA('[data-re]').forEach(b => b.onclick = () => { const t = pega(b.dataset.re); t.status = 'recusada'; P.salvar('Triagem encerrada: ' + t.nome); P.desenha(); P.copiar(`Oi, ${t.nome.split(' ')[0]}. Lemos o seu relato e este caso não é da nossa área. Se puder, procure a Defensoria Pública ou o Procon da sua cidade. Guarde os documentos que já separou.`, 'Encerrado. A resposta foi copiada.'); });
    AA('[data-ac]').forEach(b => b.onclick = () => {
      const t = pega(b.dataset.ac), id = FM.id('c'); t.status = 'aceita'; const l = db().links.find(l => l.nome === t.origem); if (l) l.casos++;
      const cod = t.nome.split(' ')[0].normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase() + Math.floor(100 + Math.random() * 900);
      db().casos.push({ id, cliente: t.nome, fone: t.fone, acesso: cod, tema: FM.SIT[t.situacao] || 'Em análise', contra: 'A confirmar', tribunal: 'Sem processo', numero: 'Ainda não ajuizado', vara: 'Em análise', vez: 'escritorio', desde: FM.hoje(), resp: 'Tiago Marback', resumo: 'O escritório está lendo os seus documentos.', proximo: 'Alguém da equipe conversa com você antes de qualquer pedido na Justiça.', caminho: [{ d: FM.hoje(), ok: 1, leg: 'Atendimento registrado.', pt: 'Seu relato virou uma pasta no escritório.' }], provas: t.docs.map(n => ({ n, s: 'falta' })), pagamentos: [], mensagens: [] });
      P.salvar(`Pasta aberta: ${t.nome}`); P.desenha();
      P.dialogo(`<h1>Pasta aberta</h1><p>Código do cliente: <mark>${cod}</mark></p><p>Os documentos que a pessoa disse ter já estão na lista de provas.</p><p style="margin-top:20px"><a class="bt" href="cliente.html#${id}">Ver como cliente</a></p>`);
    });
  };

  /* ---------------- GOLPES ---------------- */
  P.telas.golpes = () => P.cab('Golpes', 'Números usados em nome do escritório. O que entra aqui já responde no "É golpe?" do site.') + `<div class="duas"><div><h2>Denúncias</h2>${db().golpes.map(g => `<article class="cartao"><div class="topo"><h2>${e(g.numero)}</h2><span>${FM.quando(g.quando)}</span></div><p>${e(g.relato)}</p><p>Relatado por: ${e(g.quem)}</p><div class="pe">${g.status === 'novo' ? `<button class="bt p" data-gl="${g.id}">Marcar como falso</button>` : '<b>Na lista de falsos</b>'}<button class="bt leve p" data-gr="${g.id}">Relato para o B.O.</button></div></article>`).join('') || '<p class="vazio">Nenhuma denúncia.</p>'}</div>
    <div><h2>Canais oficiais</h2><ul class="pouco">${db().canais.map((c, i) => `<li><b>${e(c.rotulo)}</b>, ${e(c.tipo)} <button class="lk" data-cx="${i}" style="float:right">Tirar</button></li>`).join('')}</ul><form id="nc" style="display:flex;gap:10px;margin:16px 0 34px"><input class="cx" aria-label="Novo número oficial" placeholder="(71) 9 0000-0000" inputmode="tel"><button class="bt p">Incluir</button></form>
    <h2>Números falsos</h2><ul class="pouco">${db().falsos.map((f, i) => `<li><b>${e(f.rotulo)}</b><br>${e(f.origem)} <button class="lk" data-fx="${i}" style="float:right">Tirar</button></li>`).join('') || '<li>Nenhum.</li>'}</ul><p style="margin-top:24px"><button class="bt" id="al">Copiar alerta para publicar</button></p></div></div>`;
  P.liga.golpes = () => {
    AA('[data-gl]').forEach(b => b.onclick = () => { const g = db().golpes.find(g => g.id === b.dataset.gl); g.status = 'falso'; if (!db().falsos.some(f => FM.fone8(f.valor) === FM.fone8(g.numero))) db().falsos.push({ valor: FM.fone(g.numero), rotulo: g.numero, origem: 'Denúncia recebida pelo site', data: FM.hoje() }); P.salvar('Número marcado como falso'); P.desenha(); P.toast('O site já avisa quem conferir esse número.'); });
    AA('[data-gr]').forEach(b => b.onclick = () => { const g = db().golpes.find(g => g.id === b.dataset.gr); P.dialogo(`<h1>Relato para o B.O.</h1><p class="lei" style="font-size:20px;margin-top:18px">Em ${FM.data(g.quando)}, pessoa não identificada, usando o número ${e(g.numero)}, apresentou-se em nome de ${e(db().escritorio.nome)} a ${g.quem === 'Não informado' ? 'pessoa que preferiu não se identificar' : e(g.quem)}. Segundo o relato: ${e(g.relato)} O escritório declara que o número não é seu. Canais oficiais: ${db().canais.map(c => e(c.rotulo)).join(' e ')}.</p><p style="margin-top:22px"><button class="bt" onclick="print()">Imprimir</button></p>`); });
    AA('[data-cx]').forEach(b => b.onclick = () => { db().canais.splice(+b.dataset.cx, 1); P.salvar('Canal oficial removido'); P.desenha(); });
    AA('[data-fx]').forEach(b => b.onclick = () => { db().falsos.splice(+b.dataset.fx, 1); P.salvar('Número tirado da lista de falsos'); P.desenha(); });
    A('#nc').onsubmit = ev => { ev.preventDefault(); const v = A('#nc input').value, d = FM.fone(v); if (d.length < 10) { P.toast('Número com DDD.'); return; } db().canais.push({ tipo: 'WhatsApp', valor: d, rotulo: `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` }); P.salvar('Canal oficial incluído'); P.desenha(); };
    A('#al').onclick = () => P.copiar(`Atenção: estão usando o nome do escritório para pedir dinheiro.\n\nNossos únicos números são ${db().canais.map(c => c.rotulo).join(' e ')}.\n\nRecebeu contato de outro número? Não pague e não mande documento. Confira no site, em "É golpe?".`, 'Alerta copiado.');
  };

  /* ---------------- CONTEÚDO ---------------- */
  P.telas.conteudo = () => {
    const l = db().links.slice().sort((a, b) => b.conversas - a.conversas), mx = Math.max(1, ...l.map(x => x.conversas));
    return P.cab('Conteúdo', 'Qual vídeo trouxe conversa e qual conversa virou caso. Números de exemplo, até ligar o site de verdade.') + `<div class="rol"><table><thead><tr><th>De onde veio</th><th class="n">Visitas</th><th>Conversas</th><th class="n">Viraram caso</th><th></th></tr></thead><tbody>${l.map(x => `<tr><td><b>${e(x.nome)}</b><br>${FM.SIT[x.sit] ? 'Abre em: ' + FM.SIT[x.sit] : 'Abre na capa'}</td><td class="n">${x.visitas}</td><td style="min-width:190px"><b>${x.conversas}</b><span class="barra" style="width:${x.conversas / mx * 100}%"></span></td><td class="n">${x.casos}</td><td><button class="lk" data-cp="${x.cod}">Copiar</button></td></tr>`).join('')}</tbody></table></div>
    <div class="duas" style="margin-top:44px"><form id="nl"><h2>Link para o próximo vídeo</h2><label class="campo"><span>Nome do vídeo</span><input id="ln" placeholder="Reel: conta bloqueada, parte 2"></label><label class="campo"><span>Abre em qual situação</span><select id="ls"><option value="">Capa do site</option>${Object.entries(FM.SIT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><button class="bt">Criar link</button></form>
    <div><h2>O que mais perguntam</h2><ul class="pouco">${Object.entries(db().triagem.reduce((a, t) => (a[t.situacao] = (a[t.situacao] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li><b>${FM.SIT[k] || 'Outro assunto'}</b>, ${n} na triagem</li>`).join('')}</ul><p style="margin-top:16px">Tema que repete aqui é pauta de vídeo.</p></div></div>`;
  };
  P.liga.conteudo = () => {
    const url = c => location.href.replace(/painel\.html.*$/, '') + '?v=' + c;
    AA('[data-cp]').forEach(b => b.onclick = () => P.copiar(url(b.dataset.cp), 'Link copiado.'));
    A('#nl').onsubmit = ev => { ev.preventDefault(); const n = A('#ln').value.trim(); if (!n) { P.toast('Dê um nome ao vídeo.'); return; } let cod = n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^reel:\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'video'; while (db().links.some(l => l.cod === cod)) cod += '2'; db().links.push({ cod, nome: n, sit: A('#ls').value, visitas: 0, conversas: 0, casos: 0 }); P.salvar('Link criado: ' + n); P.desenha(); P.copiar(url(cod), 'Link criado e copiado.'); };
  };

  /* ---------------- RÉGUA OAB (Provimento 205/2021) ---------------- */
  const R = [
    [/\b(garant\w+|causa ganha|com certeza (vai|você)|100%|sem risco)\b/gi, 1, 'Promessa de resultado', 'Art. 6º', 'Troque por "pode", "depende do caso" ou explique a regra.'],
    [/\b(reduzo|consigo|recupero|resolvo|limpo)\b[^.\n!?]{0,40}/gi, 1, 'Soa como resultado prometido', 'Art. 6º', 'Fale do tema: "é possível discutir o contrato na Justiça".'],
    [/(receb\w+|ganh\w+|indeniza\w+)[^.\n!?]{0,40}(r\$\s?[\d.,]+|\d+\s?mil)|(mais de|\+ ?de?)\s?r?\$?\s?\d[\d.]*\s?(mil)?[^.\n!?]{0,24}(danos|indeniza)/gi, 1, 'Valor de indenização', 'Arts. 3º e 6º', 'Tire o valor. Explique o que costuma ser analisado.'],
    [/\+?\s?(mais de|\+ ?de)\s?[\d.]+\s?(mil)?\s?(acordos|clientes|processos|causas|vitórias)[^.\n!?]{0,20}/gi, 1, 'Número de resultados', 'Arts. 3º e 4º', 'Tire o número. Diga a área em que atua.'],
    [/\b(grátis|gratuit\w+|de graça|sem custo|promoção|desconto|só paga se)\b/gi, 1, 'Preço ou gratuidade', 'Art. 3º, I', 'Não fale de valor para atrair cliente.'],
    [/\b(especialista)\b/gi, 2, '"Especialista"', 'Art. 3º, III', 'Só com título. Sem ele, use "advogado que atua em".'],
    [/\b(o melhor|melhor (amigo|advogad\w+)|número 1|nº 1|o mais (bem|completo))\b/gi, 2, 'Comparação ou elogio a si', 'Art. 3º, IV', 'Descreva o que faz, sem se comparar.'],
    [/\b(meu cliente|minha cliente|cliente nosso|caso real)\b/gi, 2, 'Pode ser caso concreto', 'Arts. 4º e 6º', 'Conte como situação hipotética e sem detalhe que identifique.'],
    [/\b(me chama|chama no direct|entre em contato|contrate|procure já|clique no link|agende)\b[^.\n!?]{0,24}/gi, 2, 'Chamada para contratar', 'Art. 3º, § 1º', 'Prefira convidar a ler: "expliquei no site o que guardar".'],
    [/\b(processar|processe)\b[^.\n!?]{0,30}/gi, 2, 'Incentivo a processar', 'Art. 3º, § 1º', 'Comece pelo canal da empresa, Procon e Banco Central.'],
    [/\b(decisão favorável|ganhamos|vencemos|liminar deferida|conseguimos)\b/gi, 1, 'Divulga resultado', 'Art. 4º, § 2º', 'Explique a tese, sem dizer quem ganhou.']
  ];
  let leg = 'Conta bloqueada? Você pode receber mais de R$ 5 mil em danos morais! Sou especialista e já fiz +de 1.000 acordos. Me chama no direct!';
  P.telas.regua = () => P.cab('Régua OAB', 'Cole a legenda ou o roteiro antes de postar. A régua aponta trechos a rever, e quem decide é o advogado.') + `<div class="duas regua"><div><label class="campo"><span>Legenda ou roteiro</span><textarea id="lt">${e(leg)}</textarea></label><p style="color:var(--cinza)">Exemplo escrito para a demonstração. Confere palavras com base no Provimento 205/2021. Não lê imagem nem contexto e não substitui a análise da OAB.</p></div><div id="lr" aria-live="polite"></div></div>`;
  P.liga.regua = () => {
    const roda = () => {
      leg = A('#lt').value; const ach = [], pos = [];
      R.forEach(r => { r[0].lastIndex = 0; let m, um = null; while ((m = r[0].exec(leg))) { if (!m[0]) { r[0].lastIndex++; continue; } um = um || m[0]; pos.push([m.index, m.index + m[0].length]); } if (um) ach.push([r, um]); });
      pos.sort((a, b) => a[0] - b[0]); let h = '', k = 0; pos.forEach(([a, b]) => { if (b <= k) return; a = Math.max(a, k); h += e(leg.slice(k, a)) + '<mark>' + e(leg.slice(a, b)) + '</mark>'; k = b; }); h += e(leg.slice(k));
      A('#lr').innerHTML = `<h2>${!leg.trim() ? 'Cole um texto' : !ach.length ? 'Nenhum trecho apontado' : ach.length === 1 ? '1 ponto para rever' : ach.length + ' pontos para rever'}</h2><div class="pm">${h}</div>${ach.sort((a, b) => a[0][1] - b[0][1]).map(([r, t]) => `<div class="achado ${r[1] === 2 ? 'at' : ''}"><b>${r[2]}</b>${r[3]} · <em>${e(t.trim())}</em><br>${r[4]}</div>`).join('')}`;
    }; A('#lt').oninput = roda; roda();
  };

  /* ---------------- SITE ---------------- */
  P.telas.site = () => { const s = db().escritorio; return P.cab('Site', 'O que muda aqui muda no site.', '<a class="bt leve" href="./">Abrir o site</a>') + `<form id="fs" style="max-width:720px"><label class="campo"><span>Faixa de aviso no topo (recesso, golpe, feriado)</span><input name="aviso" value="${e(s.aviso)}" placeholder="Vazio: não aparece"></label><label class="campo"><span>Endereço</span><input name="endereco" value="${e(s.endereco)}"></label><label class="campo"><span>Horário</span><input name="horario" value="${e(s.horario)}"></label><button class="bt">Salvar</button></form>`; };
  P.liga.site = () => { A('#fs').onsubmit = ev => { ev.preventDefault(); new FormData(ev.target).forEach((v, k) => db().escritorio[k] = v.trim()); P.salvar('Site atualizado'); P.toast('Salvo. Já está no site.'); }; };

  /* ---------------- EQUIPE ---------------- */
  P.telas.equipe = () => P.cab('Equipe', 'Cada papel vê só o que precisa. Troque em "Ver como" para testar.') + `<div class="rol"><table><thead><tr><th>Pessoa</th><th>Papel</th><th>O que vê</th></tr></thead><tbody>${db().equipe.map(q => `<tr><td><b>${e(q.nome)}</b></td><td>${e(q.papel)}</td><td>${e(q.ve)}</td></tr>`).join('')}</tbody></table></div><h2 style="margin-top:44px">Registro</h2><ul class="pouco">${db().registro.slice(0, 12).map(r => `<li>${e(r.t)}, ${r.d}</li>`).join('') || '<li>Nada ainda.</li>'}</ul><p style="margin-top:34px"><button class="bt leve" id="zera">Recomeçar a demonstração</button></p>`;
  P.liga.equipe = () => { A('#zera').onclick = () => { FM.zerar(); P.desenha(); P.toast('Demonstração recomeçada.'); }; };
})();
