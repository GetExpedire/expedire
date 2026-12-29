/* Expedire. Os tempos das páginas correm de verdade; este arquivo cuida deles e do painel do Foto Timer. */
(() => {
  'use strict';

  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  /* Claro ou escuro: segue o aparelho até a pessoa escolher; a escolha fica guardada. O <head> já pôs data-tema antes da primeira pintura. */
  const pagina = document.documentElement;
  const aparelhoEscuro = matchMedia('(prefers-color-scheme: dark)');
  const temaGuardado = () => {
    try {
      const t = localStorage.getItem('tema');
      return t === 'claro' || t === 'escuro' ? t : null;
    } catch {
      return null;
    }
  };
  const temaDoAparelho = () => (aparelhoEscuro.matches ? 'escuro' : 'claro');
  const aoMudarTema = [];
  const botoesTema = [...document.querySelectorAll('[data-modo]')];
  const poeTema = (tema) => {
    pagina.dataset.tema = tema;
    botoesTema.forEach((b) => b.setAttribute('aria-pressed', String(tema === 'escuro')));
    const cor = getComputedStyle(document.body).backgroundColor;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => (m.content = cor));
    aoMudarTema.forEach((f) => f(tema));
  };
  botoesTema.forEach((b) =>
    b.addEventListener('click', () => {
      const tema = pagina.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      try {
        localStorage.setItem('tema', tema);
      } catch {
        /* Sem armazenamento a escolha vale só nesta página. */
      }
      if (document.startViewTransition && !calmo.matches) document.startViewTransition(() => poeTema(tema));
      else poeTema(tema);
    }),
  );
  aparelhoEscuro.addEventListener('change', () => temaGuardado() || poeTema(temaDoAparelho()));
  addEventListener('storage', (e) => e.key === 'tema' && poeTema(temaGuardado() ?? temaDoAparelho()));
  poeTema(pagina.dataset.tema === 'escuro' || pagina.dataset.tema === 'claro' ? pagina.dataset.tema : temaDoAparelho());
  const MOLA = (() => {
    const mola = 'linear(0,0.091,0.281,0.485,0.662,0.799,0.894,0.955,0.991,1.009,1.015,1.016,1.014,1.01,1.007,1.005,1.003,1.001,1,1,1)';
    return window.CSS && CSS.supports('transition-timing-function', mola) ? mola : 'cubic-bezier(0.2,0.9,0.25,1)';
  })();

  /** O mesmo formato do app: minutos a partir de 10, minutos e segundos abaixo disso, "+" depois de acabar. */
  const escreve = (ms) => {
    const relogio = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (ms <= 0) return `+${relogio(Math.floor(-ms / 1000))}`;
    const s = Math.ceil(ms / 1000);
    return s >= 600 ? `${Math.ceil(s / 60)} min` : relogio(s);
  };

  /** Relógio que só anda enquanto a peça está na tela, com a aba aberta e sem pausa. */
  const grupos = [];
  let pausado = false;
  class Grupo {
    constructor(raiz, pinta, limiar = 0.01) {
      this.raiz = raiz;
      this.pinta = pinta;
      this.t = 0;
      this.ligado = false;
      this.visivel = false;
      this.desde = 0;
      grupos.push(this);
      new IntersectionObserver(
        ([entrada]) => {
          this.visivel = entrada.intersectionRatio >= limiar;
          raiz.classList.toggle('fora', !this.visivel);
          this.acerta();
        },
        { threshold: [0, limiar] },
      ).observe(raiz);
    }
    agora() {
      return this.ligado ? this.t + performance.now() - this.desde : this.t;
    }
    acerta() {
      const liga = this.visivel && !document.hidden && !pausado;
      if (liga !== this.ligado) {
        this.t = this.agora();
        this.desde = performance.now();
        this.ligado = liga;
      }
      this.raiz.classList.toggle('parado', pausado);
      this.pinta(this.agora());
    }
    zera() {
      this.t = 0;
      this.desde = performance.now();
    }
  }
  document.addEventListener('visibilitychange', () => grupos.forEach((g) => g.acerta()));
  setInterval(() => grupos.forEach((g) => g.ligado && g.pinta(g.agora())), 200);

  const estadoDe = (resta) => (resta <= 0 ? 'acabou' : pausado ? 'pausado' : 'correndo');
  /** Como no app: se o ícone e o tempo não cabem na etiqueta, a letra diminui em vez de ser cortada. */
  const cabe = (foto) => {
    const etiqueta = foto.querySelector('.etiqueta');
    etiqueta.style.fontSize = '';
    if (!etiqueta.clientWidth) return;
    const hora = etiqueta.querySelector('.hora');
    const sobra = hora.scrollWidth / hora.clientWidth;
    if (sobra > 1) etiqueta.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(etiqueta).fontSize) / sobra) * 10) / 10}px`;
  };
  const pintaFoto = (foto, resta) => {
    const texto = escreve(resta);
    const alvo = foto.querySelector('.tempo');
    const estado = estadoDe(resta);
    const mudou = alvo.textContent.length !== texto.length || foto.dataset.estado !== estado;
    if (alvo.textContent !== texto) alvo.textContent = texto;
    if (foto.dataset.estado !== estado) foto.dataset.estado = estado;
    if (mudou) cabe(foto);
    return estado;
  };
  const cabeTudo = () => document.querySelectorAll('.foto[data-estado]').forEach(cabe);
  let ajuste = 0;
  addEventListener('resize', () => {
    clearTimeout(ajuste);
    ajuste = setTimeout(cabeTudo, 150);
  });

  /* Pausar e continuar: vale para todos os tempos da página. */
  const botoesPausa = [...document.querySelectorAll('[data-pausa]')];
  const rotulaPausa = () =>
    botoesPausa.forEach((b) => {
      b.querySelector('span').textContent = pausado ? b.dataset.continuar : b.dataset.pausar;
      b.querySelector('.i-pausa').style.display = pausado ? 'none' : '';
      b.querySelector('.i-segue').style.display = pausado ? '' : 'none';
    });
  botoesPausa.forEach((b) =>
    b.addEventListener('click', () => {
      pausado = !pausado;
      rotulaPausa();
      grupos.forEach((g) => g.acerta());
    }),
  );

  /* Fotos soltas com tempo (início e lista de usos). */
  document.querySelectorAll('[data-tempos]').forEach((raiz) => {
    const fotos = [...raiz.querySelectorAll('.foto[data-resta]')].map((el) => ({ el, fim: Number(el.dataset.resta) * 1000 }));
    const mais = raiz.querySelector('[data-mais]');
    const pausa = raiz.querySelector('[data-pausa]');
    const grupo = new Grupo(raiz, (agora) => {
      let acabou = false;
      for (const f of fotos) acabou = pintaFoto(f.el, f.fim - agora) === 'acabou' || acabou;
      if (mais && mais.hidden === acabou) {
        const foco = document.activeElement;
        mais.hidden = !acabou;
        if (pausa) pausa.hidden = acabou;
        if (acabou && foco === pausa) mais.focus();
        if (!acabou && foco === mais && pausa) pausa.focus();
      }
    });
    if (mais)
      mais.addEventListener('click', () => {
        const agora = grupo.agora();
        for (const f of fotos) if (f.fim - agora <= 0) f.fim = agora + 5 * 60000;
        grupo.acerta();
      });
  });

  /* O painel do Foto Timer. */
  const raiz = document.querySelector('[data-painel]');
  if (raiz) painel(raiz);
  rotulaPausa();
  cabeTudo();

  function painel(raiz) {
    const aparelho = raiz.querySelector('.aparelho');
    const grade = aparelho.querySelector('.grade');
    const vazio = aparelho.querySelector('.vazio');
    const dica = raiz.querySelector('[data-dica]');
    const aviso = raiz.querySelector('[data-aviso]');
    const telas = { painel: aparelho.querySelector('.painel'), camera: aparelho.querySelector('.camera'), alerta: aparelho.querySelector('.alerta') };
    const alerta = { foto: telas.alerta.querySelector('.foto'), img: telas.alerta.querySelector('.foto img') };
    const camera = {
      img: telas.camera.querySelector('.camera__visor img'),
      etiqueta: telas.camera.querySelector('.camera__visor .etiqueta'),
      clarao: telas.camera.querySelector('.camera__clarao'),
      tempos: [...telas.camera.querySelectorAll('.camera__tempos button')],
    };
    const molde = grade.querySelector('.foto').cloneNode(true);
    const TEXTOS = {
      'pt-BR': { nova: 'Nova foto', acabou: 'O tempo acabou', encerrar: 'Encerrar', silenciar: 'Silenciar', mais: 'Mais 5 minutos', vazio: 'Tire uma foto para começar', fechar: 'Fechar', tirar: 'Tirar foto', minutos: 'Minutos', abrir: 'O tempo acabou' },
      en: { nova: 'New photo', acabou: 'Time’s up', encerrar: 'Finish', silenciar: 'Silence', mais: 'Add 5 minutes', vazio: 'Take a photo to start', fechar: 'Close', tirar: 'Take photo', minutos: 'Minutes', abrir: 'Time’s up' },
      es: { nova: 'Nueva foto', acabou: 'Se acabó el tiempo', encerrar: 'Terminar', silenciar: 'Silenciar', mais: '5 minutos más', vazio: 'Toma una foto para empezar', fechar: 'Cerrar', tirar: 'Tomar foto', minutos: 'Minutos', abrir: 'Se acabó el tiempo' },
    };
    const NOMES = {
      en: { maquina: 'Laundry', panela: 'Beans', esteira: 'Treadmill', carro: 'Parking', pizza: 'Pizza', cafe: 'Coffee', inflavel: 'Bouncer', bicicleta: 'Bike' },
      es: { maquina: 'Ropa', panela: 'Frijoles', esteira: 'Cinta', carro: 'Parking', pizza: 'Pizza', cafe: 'Café', inflavel: 'Inflable', bicicleta: 'Bici' },
    };
    const nomeDe = (t) => NOMES[lingua]?.[t.foto] ?? t.nome;
    const DICAS = {
      inicio: 'Os tempos deste painel estão correndo. O primeiro acaba daqui a pouco.',
      alerta: 'O tempo acabou. Encerre, peça mais 5 minutos ou silencie.',
      depois: 'Aperte Nova foto para começar outro tempo.',
      camera: 'Escolha os minutos e aperte o botão amarelo.',
    };
    const inicio = [...grade.querySelectorAll('.foto')].map((el) => ({ foto: el.dataset.foto, nome: el.querySelector('.nome').textContent, alt: el.querySelector('img').alt, resta: Number(el.dataset.resta) }));
    /** Na primeira vez o painel usa as fotos que já vieram na página, para nada piscar. */
    let prontas = [...grade.querySelectorAll('.foto')];
    const reserva = JSON.parse(raiz.dataset.reserva);

    let lingua = 'pt-BR';
    let tempos = [];
    let fila = [];
    let visao = 'painel';
    let minutos = 20;
    let proxima = 0;
    let espera = 0;
    let ocupado = false;

    const grupo = new Grupo(raiz.querySelector('.aparelho'), pinta, 0.55);

    function criaFoto(t) {
      const el = molde.cloneNode(true);
      el.dataset.foto = t.foto;
      el.dataset.estado = 'correndo';
      el.removeAttribute('data-resta');
      const img = el.querySelector('img');
      img.src = `/assets/fotos/${t.foto}.webp`;
      img.alt = t.alt;
      el.querySelector('.nome').textContent = nomeDe(t);
      el.querySelector('.foto__abrir')?.remove();
      return el;
    }

    function comeca() {
      clearTimeout(espera);
      grupo.zera();
      tempos = inicio.map((t) => ({ ...t, fim: t.resta * 1000 }));
      fila = [];
      proxima = 0;
      minutos = 20;
      grade.replaceChildren(...tempos.map((t, i) => (t.el = prontas ? prontas[i] : criaFoto(t))));
      prontas = null;
      forma();
      troca('painel', true);
      diz('inicio');
      pinta(grupo.agora());
    }

    function diz(qual) {
      dica.textContent = DICAS[qual];
    }

    function forma() {
      const n = tempos.length;
      grade.dataset.n = n;
      grade.dataset.forma = n >= 10 ? 'tres' : n >= 5 ? 'quadrada' : 'alta';
      vazio.hidden = n > 0;
    }

    /** Muda a grade e leva cada foto do lugar antigo ao novo; foto nova cresce até o lugar. */
    function arruma(muda) {
      const antes = new Map(tempos.map((t) => [t.el, t.el.getBoundingClientRect()]));
      muda();
      tempos.sort((a, b) => a.fim - b.fim);
      tempos.forEach((t) => grade.appendChild(t.el));
      forma();
      tempos.forEach((t) => cabe(t.el));
      if (calmo.matches) return;
      for (const t of tempos) {
        const de = antes.get(t.el);
        const para = t.el.getBoundingClientRect();
        if (!de) {
          t.el.animate([{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: MOLA });
        } else if (de.left !== para.left || de.top !== para.top) {
          t.el.animate([{ transform: `translate(${de.left - para.left}px, ${de.top - para.top}px)` }, { transform: 'none' }], { duration: 500, easing: MOLA });
        }
      }
    }

    function pinta(agora) {
      for (const t of tempos) {
        const resta = t.fim - agora;
        const estado = pintaFoto(t.el, resta);
        if (estado === 'acabou' && !t.tocou) {
          t.tocou = true;
          fila.push(t);
          abreBotao(t);
          clearTimeout(espera);
          // A etiqueta fica vermelha no painel antes de o alerta tomar a tela.
          espera = setTimeout(() => fila.length && troca('alerta'), calmo.matches ? 0 : 900);
        }
      }
      if (visao === 'alerta' && fila[0]) pintaFoto(alerta.foto, fila[0].fim - agora);
    }

    /** Tempo esgotado no painel: a foto abre o alerta de novo. */
    function abreBotao(t) {
      if (t.el.querySelector('.foto__abrir')) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'foto__abrir';
      b.setAttribute('aria-label', `${nomeDe(t)}: ${TEXTOS[lingua].abrir}`);
      b.addEventListener('click', () => {
        fila = [t, ...fila.filter((outro) => outro !== t)];
        troca('alerta');
      });
      t.el.appendChild(b);
    }

    function troca(nova, direto) {
      const dentro = aparelho.contains(document.activeElement);
      if (nova === 'alerta') {
        const t = fila[0];
        alerta.img.src = `/assets/fotos/${t.foto}.webp`;
        alerta.img.alt = t.alt;
        alerta.foto.querySelector('.nome').textContent = nomeDe(t);
        pintaFoto(alerta.foto, t.fim - grupo.agora());
        aviso.textContent = `${nomeDe(t)}: ${TEXTOS[lingua].acabou}`;
        diz('alerta');
      }
      if (nova === 'camera') {
        const livre = reserva.filter((r) => !tempos.some((t) => t.foto === r.foto));
        const cena = (livre.length ? livre : reserva)[proxima % (livre.length || reserva.length)];
        camera.cena = cena;
        camera.img.src = `/assets/fotos/${cena.foto}.webp`;
        camera.img.alt = cena.alt;
        camera.etiqueta.hidden = true;
        marca(minutos);
        diz('camera');
      }
      const sai = telas[visao];
      const entra = telas[nova];
      visao = nova;
      for (const [nome, tela] of Object.entries(telas)) {
        tela.inert = nome !== nova;
        if (nome !== 'painel' && tela !== entra && tela !== sai) tela.hidden = true;
      }
      entra.hidden = false;
      const anima = !direto && !calmo.matches && sai !== entra;
      if (nova !== 'painel') {
        if (anima) entra.animate([{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: MOLA });
        if (sai !== telas.painel && sai !== entra) sai.hidden = true;
      } else if (sai !== entra) {
        if (anima) {
          sai.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(28px)', opacity: 0 }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
            if (visao === 'painel') sai.hidden = true;
          };
        } else sai.hidden = true;
      }
      if (dentro && !direto) entra.querySelector('[data-foco]')?.focus({ preventScroll: true });
    }

    function volta(depois) {
      if (fila.length) {
        troca('alerta');
        return;
      }
      troca('painel');
      diz(depois ?? 'depois');
    }

    function marca(valor) {
      minutos = valor;
      camera.tempos.forEach((b) => {
        const meu = Number(b.dataset.min) === valor;
        b.setAttribute('aria-pressed', String(meu));
        b.textContent = meu ? `${b.dataset.min} min` : b.dataset.min;
      });
    }

    function idioma(codigo) {
      lingua = codigo;
      const t = TEXTOS[codigo];
      aparelho.lang = codigo;
      aparelho.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t[el.dataset.t]));
      aparelho.querySelectorAll('[data-rotulo]').forEach((el) => el.setAttribute('aria-label', t[el.dataset.rotulo]));
      tempos.forEach((tempo) => {
        tempo.el.querySelector('.nome').textContent = nomeDe(tempo);
        cabe(tempo.el);
      });
      if (fila[0]) alerta.foto.querySelector('.nome').textContent = nomeDe(fila[0]);
      tempos.forEach((tempo) => tempo.el.querySelector('.foto__abrir')?.setAttribute('aria-label', `${nomeDe(tempo)}: ${t.abrir}`));
    }

    aparelho.querySelector('.nova').addEventListener('click', () => troca('camera'));
    telas.camera.querySelector('.camera__fechar').addEventListener('click', () => volta());
    camera.tempos.forEach((b) => b.addEventListener('click', () => marca(Number(b.dataset.min))));
    telas.camera.querySelector('.disparador').addEventListener('click', () => {
      if (ocupado) return;
      ocupado = true;
      const novo = { ...camera.cena, fim: grupo.agora() + minutos * 60000 };
      proxima += 1;
      camera.etiqueta.querySelector('.tempo').textContent = `${minutos} min`;
      camera.etiqueta.hidden = false;
      if (!calmo.matches) camera.clarao.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
      setTimeout(
        () => {
          ocupado = false;
          novo.el = criaFoto(novo);
          arruma(() => tempos.push(novo));
          pinta(grupo.agora());
          volta();
        },
        calmo.matches ? 500 : 750,
      );
    });
    telas.alerta.querySelector('[data-acao="encerrar"]').addEventListener('click', () => {
      const t = fila.shift();
      if (!t) return;
      arruma(() => {
        tempos = tempos.filter((outro) => outro !== t);
        t.el.remove();
      });
      volta();
    });
    telas.alerta.querySelector('[data-acao="mais"]').addEventListener('click', () => {
      const t = fila.shift();
      if (!t) return;
      t.tocou = false;
      t.el.querySelector('.foto__abrir')?.remove();
      arruma(() => (t.fim = grupo.agora() + 5 * 60000));
      pinta(grupo.agora());
      volta();
    });
    telas.alerta.querySelector('[data-acao="silenciar"]').addEventListener('click', () => {
      fila.shift();
      volta();
    });
    /* O painel começa no modo da página e a acompanha até alguém mexer em Claro/Escuro; daí em diante só esses botões mandam nele. */
    const temas = [...raiz.querySelectorAll('input[name="tema"]')];
    let temaEscolhido = false;
    const temaDoPainel = (tema) => {
      aparelho.dataset.tema = tema;
      temas.forEach((r) => (r.checked = r.value === tema));
    };
    temas.forEach((r) =>
      r.addEventListener('change', () => {
        if (!r.checked) return;
        temaEscolhido = true;
        aparelho.dataset.tema = r.value;
      }),
    );
    temaDoPainel(pagina.dataset.tema);
    aoMudarTema.push((tema) => temaEscolhido || temaDoPainel(tema));
    raiz.querySelectorAll('input[name="idioma"]').forEach((r) => r.addEventListener('change', () => r.checked && idioma(r.value)));
    raiz.querySelector('[data-recomecar]').addEventListener('click', comeca);

    const lida = raiz.querySelector('input[name="idioma"]:checked');
    comeca();
    if (lida && lida.value !== lingua) idioma(lida.value);
  }
})();
