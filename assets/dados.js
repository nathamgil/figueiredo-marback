/* Dados da demonstração. Todas as pessoas, processos e textos são fictícios.
   Site, portal e painel leem e escrevem no mesmo lugar (este navegador). */
(function () {
  const CHAVE = 'fm-demo-v1';
  const dia = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const util = n => { const d = dia(n); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + (n < 0 ? -1 : 1)); return iso(d); };

  const semente = () => ({
    escritorio: {
      nome: 'Figueirêdo Marback Advocacia', advogado: 'Tiago Marback', oab: 'OAB/BA 39.836',
      endereco: 'Travessa Gaspar, 4, Baixa de Quintas, Salvador', horario: 'Segunda a sexta, das 8h às 18h',
      whats: '5571997106334', aviso: ''
    },
    canais: [
      { tipo: 'WhatsApp', valor: '71997106334', rotulo: '(71) 99710-6334' },
      { tipo: 'WhatsApp', valor: '71986806107', rotulo: '(71) 98680-6107' }
    ],
    falsos: [{ valor: '71900000147', rotulo: '(71) 90000-0147', origem: 'Denúncia de cliente (demonstração)', data: util(-1) }],
    golpes: [
      { id: 'g1', quando: util(-1), numero: '(71) 90000-0147', relato: 'Mandou foto da logo e pediu Pix de custas para liberar um alvará.', quem: 'Lúcia Amaral', status: 'novo' }
    ],
    equipe: [
      { id: 'tiago', nome: 'Tiago Marback', papel: 'Sócio', ve: 'Tudo' },
      { id: 'estagio', nome: 'Estágio', papel: 'Estágio', ve: 'Publicações, traduções e provas. Não confirma prazo.' },
      { id: 'recepcao', nome: 'Atendimento', papel: 'Atendimento', ve: 'Triagem, audiências e mensagens. Não vê honorários.' }
    ],
    casos: [
      {
        id: 'c1', cliente: 'Lúcia Amaral', fone: '(71) 90000-0101', acesso: 'LUCIA', tema: 'Empréstimo que não fiz', contra: 'Banco Horizonte',
        tribunal: 'TJBA', numero: '0000101-00.2026.8.05.0000', vara: '3ª Vara do Juizado Especial do Consumidor',
        vez: 'cliente', desde: util(-3), resp: 'Tiago Marback', sensivel: true,
        resumo: 'A audiência está marcada. Antes dela, faltam dois documentos seus.',
        proximo: 'O banco e você se encontram por vídeo com um conciliador. Se não houver acordo, o juiz decide depois.',
        caminho: [
          { d: util(-64), ok: 1, leg: 'Distribuído por sorteio. Classe: Procedimento do Juizado Especial Cível.', pt: 'Seu processo entrou na Justiça e foi sorteado para um juiz.' },
          { d: util(-58), ok: 1, leg: 'Concedida em parte a antecipação de tutela para determinar a suspensão dos descontos, sob pena de multa.', pt: 'O juiz mandou o banco parar os descontos enquanto o caso é analisado. Ainda não é a decisão final.' },
          { d: util(-41), ok: 1, leg: 'Expedida citação eletrônica. Ciência da parte ré.', pt: 'O banco foi avisado do processo e já sabe que precisa se defender.' },
          { d: util(-18), ok: 1, leg: 'Designada audiência de conciliação por videoconferência.', pt: 'Marcaram uma conversa por vídeo entre você e o banco.' }
        ],
        audiencia: { quando: util(6), hora: '09:30', tipo: 'Conciliação por vídeo', link: 'https://exemplo.test/sala', onde: 'Pelo celular ou computador', checks: {}, vista: true },
        provas: [
          { n: 'Documento com foto', s: 'ok' }, { n: 'Extrato com o valor que caiu na conta', s: 'ok' },
          { n: 'Extrato com os descontos do mês', s: 'falta' }, { n: 'Protocolo da reclamação no banco', s: 'refazer', obs: 'A foto saiu cortada. Precisa aparecer o número inteiro.' }
        ],
        pagamentos: [{ n: 'Entrada do contrato', v: 'Valor do contrato', d: util(-70), s: 'pago' }, { n: 'Parcela 2 de 3', v: 'Valor do contrato', d: util(8), s: 'aberto' }],
        mensagens: [
          { de: 'escritorio', t: 'Oi, dona Lúcia. A audiência foi marcada. Deixei aqui a data, o link e o que separar.', d: util(-4) },
          { de: 'cliente', t: 'Doutor, um número me pediu Pix dizendo que era do escritório. É verdade?', d: util(-1) }
        ]
      },
      {
        id: 'c2', cliente: 'Renato Sales', fone: '(71) 90000-0102', acesso: 'RENATO', tema: 'Parcela do carro', contra: 'Financeira Norte',
        tribunal: 'TJBA', numero: '0000102-00.2026.8.05.0000', vara: '7ª Vara de Relações de Consumo', vez: 'escritorio', desde: util(-5), resp: 'Tiago Marback',
        resumo: 'O banco respondeu. O escritório está escrevendo a resposta dele.', proximo: 'Depois da resposta, o juiz decide se precisa de perícia no contrato.',
        caminho: [
          { d: util(-120), ok: 1, leg: 'Recebida a petição inicial.', pt: 'O juiz aceitou analisar o seu pedido.' },
          { d: util(-5), ok: 1, leg: 'Apresentada contestação. Intime-se a parte autora para réplica no prazo de 15 (quinze) dias.', pt: 'O banco se defendeu. Agora o escritório responde ao que ele disse.' }
        ],
        provas: [{ n: 'Contrato do financiamento', s: 'ok' }, { n: 'Comprovantes das parcelas pagas', s: 'ok' }], pagamentos: [], mensagens: []
      },
      {
        id: 'c3', cliente: 'Camila Duarte', fone: '(11) 90000-0103', acesso: 'CAMILA', tema: 'Conta bloqueada', contra: 'Banco Digital Azul',
        tribunal: 'TJSP', numero: '0000103-00.2026.8.26.0000', vara: '2ª Vara do Juizado Especial Cível', vez: 'justica', desde: util(-38), resp: 'Tiago Marback',
        resumo: 'Está tudo entregue. O processo está na mesa do juiz para decidir.', proximo: 'Sai a decisão. Quem perder pode recorrer.',
        caminho: [{ d: util(-90), ok: 1, leg: 'Distribuído.', pt: 'Seu processo entrou na Justiça.' }, { d: util(-38), ok: 1, leg: 'Conclusos para julgamento.', pt: 'O processo está com o juiz, esperando a decisão.' }],
        provas: [{ n: 'Print do bloqueio', s: 'ok' }], pagamentos: [], mensagens: [{ de: 'cliente', t: 'Bom dia! Alguma novidade?', d: util(-2) }]
      },
      {
        id: 'c4', cliente: 'Joana Pires', fone: '(71) 90000-0104', acesso: 'JOANA', tema: 'Nome negativado', contra: 'Loja Central',
        tribunal: 'TJBA', numero: '0000104-00.2026.8.05.0000', vara: '1ª Vara do Juizado Especial do Consumidor', vez: 'contraria', desde: util(-9), resp: 'Estágio',
        resumo: 'A empresa tem prazo aberto para cumprir o que o juiz mandou.', proximo: 'Se o prazo passar sem cumprir, o escritório pede a execução.',
        caminho: [{ d: util(-9), ok: 1, leg: 'Intime-se a executada para pagamento voluntário no prazo de 15 (quinze) dias.', pt: 'A empresa recebeu prazo para cumprir a decisão.' }],
        provas: [], pagamentos: [], mensagens: []
      },
      {
        id: 'c5', cliente: 'Marcos Teles', fone: '(31) 90000-0105', acesso: 'MARCOS', tema: 'Voo', contra: 'Companhia Aérea Sul',
        tribunal: 'TJMG', numero: '0000105-00.2026.8.13.0000', vara: 'Juizado Especial Cível', vez: 'escritorio', desde: util(-1), resp: 'Estágio',
        resumo: 'Chegou uma decisão e o escritório está lendo.', proximo: 'O escritório explica a decisão e o que dá para fazer.',
        caminho: [{ d: util(-1), ok: 1, leg: 'Publicada sentença.', pt: 'Saiu uma decisão.' }],
        audiencia: { quando: util(11), hora: '14:00', tipo: 'Instrução por vídeo', link: 'https://exemplo.test/sala', onde: 'Por vídeo', checks: {}, vista: false },
        provas: [{ n: 'Cartão de embarque', s: 'falta' }], pagamentos: [], mensagens: []
      },
      {
        id: 'c6', cliente: 'Dalva Nunes', fone: '(71) 90000-0106', acesso: 'DALVA', tema: 'Empréstimo que não fiz', contra: 'Banco Horizonte',
        tribunal: 'TJBA', numero: '0000106-00.2026.8.05.0000', vara: '5ª Vara do Juizado Especial do Consumidor', vez: 'justica', desde: util(-12), resp: 'Tiago Marback',
        resumo: 'O pedido está com o juiz.', proximo: 'O juiz marca a audiência ou decide direto.',
        caminho: [{ d: util(-12), ok: 1, leg: 'Conclusos para despacho.', pt: 'O processo está com o juiz para o próximo passo.' }], provas: [], pagamentos: [], mensagens: []
      }
    ],
    publicacoes: [
      { id: 'p1', caso: 'c2', disp: util(0), tribunal: 'TJBA', tipo: 'Intimação', texto: 'Vistos. Tendo em vista a contestação apresentada pela parte ré, acompanhada de documentos, intime-se a parte autora para, querendo, apresentar réplica no prazo de 15 (quinze) dias. Após, voltem os autos conclusos. Cumpra-se.', status: 'nova' },
      { id: 'p2', caso: 'c5', disp: util(0), tribunal: 'TJMG', tipo: 'Intimação', texto: 'Dispensado o relatório. Julgo parcialmente procedente o pedido, nos termos do art. 487, I, do Código de Processo Civil. Sem custas nesta fase. Da sentença cabe recurso inominado no prazo de 10 (dez) dias. Publique-se. Intimem-se.', status: 'nova' },
      { id: 'p3', caso: 'c1', disp: util(0), tribunal: 'TJBA', tipo: 'Intimação', texto: 'Ficam as partes intimadas da audiência de conciliação por videoconferência, devendo a parte autora comparecer pessoalmente, munida de documento de identificação, sob pena de extinção do feito.', status: 'nova' },
      { id: 'p4', caso: 'c6', disp: util(0), tribunal: 'TJBA', tipo: 'Intimação', texto: 'Intime-se a parte autora para juntar comprovante de residência atualizado no prazo de 5 (cinco) dias, sob pena de indeferimento da inicial.', status: 'nova' },
      { id: 'p5', caso: 'c3', disp: util(-1), tribunal: 'TJSP', tipo: 'Intimação', texto: 'Vistos. Conclusos para sentença. Aguarde-se a ordem cronológica de julgamento.', status: 'nova' },
      { id: 'p6', caso: 'c4', disp: util(-1), tribunal: 'TJBA', tipo: 'Intimação', texto: 'Decorrido o prazo sem manifestação da executada, intime-se a parte exequente para requerer o que entender de direito no prazo de 10 (dez) dias.', status: 'nova' },
      { id: 'p7', caso: null, disp: util(-1), tribunal: 'TJRJ', tipo: 'Lista de distribuição', texto: 'Processo distribuído eletronicamente por sorteio. Ato meramente informativo.', status: 'nova' }
    ],
    prazos: [
      { id: 'z1', caso: 'c4', nome: 'Pedir execução', ate: util(2), resp: 'Estágio', feito: false },
      { id: 'z2', caso: 'c1', nome: 'Juntar documentos da audiência', ate: util(4), resp: 'Tiago Marback', feito: false }
    ],
    traducoes: [],
    triagem: [
      { id: 't1', quando: util(0), nome: 'Valter (demonstração)', fone: '(71) 90000-0201', situacao: 'conta', relato: 'Minha conta salário foi bloqueada na sexta e o aplicativo só manda esperar.', docs: ['Print do bloqueio', 'Protocolo'], origem: 'Reel: conta bloqueada', status: 'nova' },
      { id: 't2', quando: util(0), nome: 'Priscila (demonstração)', fone: '(71) 90000-0202', situacao: 'carro', relato: 'Estou com uma parcela atrasada e chegou uma carta registrada.', docs: ['Carta', 'Contrato'], origem: 'Reel: guincho', status: 'nova' },
      { id: 't3', quando: util(-1), nome: 'Edson (demonstração)', fone: '(75) 90000-0203', situacao: 'emprestimo', relato: 'Minha mãe tem 74 anos e apareceu um empréstimo no benefício dela.', docs: [], origem: 'Google', status: 'nova' }
    ],
    links: [
      { cod: 'guincho', nome: 'Reel: guincho', sit: 'carro', visitas: 214, conversas: 19, casos: 4 },
      { cod: 'conta', nome: 'Reel: conta bloqueada', sit: 'conta', visitas: 388, conversas: 27, casos: 6 },
      { cod: 'serasa', nome: 'Reel: SPC e Serasa', sit: 'nome', visitas: 167, conversas: 8, casos: 1 },
      { cod: 'avo', nome: 'Reel: empréstimo da avó', sit: 'emprestimo', visitas: 142, conversas: 15, casos: 5 },
      { cod: 'bio', nome: 'Link da bio', sit: '', visitas: 530, conversas: 22, casos: 3 }
    ],
    registro: []
  });

  const ler = () => { try { const s = localStorage.getItem(CHAVE); if (s) return JSON.parse(s); } catch (e) {} return semente(); };
  let db = ler();
  const FM = window.FM = {
    get db() { return db; },
    salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch (e) {} },
    zerar() { db = semente(); FM.salvar(); },
    recarregar() { db = ler(); },
    id: p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    caso: id => db.casos.find(c => c.id === id),
    hoje: () => iso(dia(0)),
    log(t) { db.registro.unshift({ t, d: new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }); db.registro = db.registro.slice(0, 40); },
    esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    data: s => { const [a, m, d] = s.split('-'); return `${d}/${m}`; },
    dataLonga: s => new Date(s + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }),
    dias: s => Math.round((new Date(iso(dia(0)) + 'T12:00') - new Date(s + 'T12:00')) / 864e5),
    quando(s) { const n = FM.dias(s); return n === 0 ? 'hoje' : n === 1 ? 'ontem' : n === -1 ? 'amanhã' : n > 0 ? `há ${n} dias` : `em ${-n} dias`; },
    /* telefone: só dígitos, sem 55, e tolera celular com ou sem o nono dígito */
    fone(s) { let d = String(s).replace(/\D/g, '').replace(/^0+/, ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); return d; },
    mostraFone(s) { const d = FM.fone(s); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : s; },
    fone8(s) { const d = FM.fone(s); return d.length === 11 && d[2] === '9' ? d.slice(0, 2) + d.slice(3) : d; },
    conferir(s) {
      const d = FM.fone(s); if (d.length < 10) return { r: 'curto' };
      const o = db.canais.find(c => c.valor === d);
      if (o) return { r: 'oficial', c: o };
      const f = db.falsos.find(c => FM.fone8(c.valor) === FM.fone8(d));
      if (f) return { r: 'falso', f };
      return { r: 'nao' };
    },
    SIT: { carro: 'Parcela do carro', conta: 'Conta bloqueada', nome: 'Nome negativado', emprestimo: 'Empréstimo que não fiz', voo: 'Voo' },
    VEZ: {
      cliente: ['Cliente', 'A vez é sua'], escritorio: ['Escritório', 'A vez é do escritório'],
      justica: ['Justiça', 'A vez é da Justiça'], contraria: ['Outra parte', 'A vez é da outra parte']
    },
    /* ---------- prazo em dias úteis (sugestão, nunca certeza) ---------- */
    feriados(ano) {
      const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
        h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
        mes = Math.floor((h + l - 7 * m + 114) / 31), di = ((h + l - 7 * m + 114) % 31) + 1, p = new Date(ano, mes - 1, di, 12),
        mv = n => { const x = new Date(p); x.setDate(x.getDate() + n); return iso(x); };
      return ['01-01', '04-21', '05-01', '07-02', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'].map(x => ano + '-' + x).concat([mv(-48), mv(-47), mv(-2), mv(60)]);
    },
    util(d, uf) {
      const s = iso(d), w = d.getDay(); if (w === 0 || w === 6) return false;
      let f = FM.feriados(d.getFullYear()); if (uf !== 'BA') f = f.filter(x => !x.endsWith('07-02'));
      if (f.includes(s)) return false;
      return true;
    },
    recesso: d => { const md = iso(d).slice(5); return md >= '12-20' || md <= '01-20'; },
    prazo(disp, n, uf) {
      const d = new Date(disp + 'T12:00'), prox = () => { do d.setDate(d.getDate() + 1); while (!FM.util(d, uf)); };
      prox(); const pub = iso(d);                       /* publicação: 1º dia útil após a disponibilização */
      let c = 0; let pulou = false;
      while (c < n) { d.setDate(d.getDate() + 1); if (!FM.util(d, uf)) continue; if (FM.recesso(d)) { pulou = true; continue; } c++; }
      return { pub, fim: iso(d), pulou };
    }
  };
  window.addEventListener('storage', e => { if (e.key === CHAVE) { db = ler(); document.dispatchEvent(new Event('fm:mudou')); } });
})();
