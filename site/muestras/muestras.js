// En /muestras/, la pantalla grande muestra la especialidad elegida en la lista.
// En compu se elige al pasar por la lista. En celular se desliza, y avanza sola despacio.
const ESPERA = 5000;
const ESPERA_TRAS_TOCAR = 9000;
const enCelular = window.matchMedia('(max-width: 899px)');
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.rubro').forEach((rubro) => {
  const lista = rubro.querySelector('.rubro__lista');
  const carril = rubro.querySelector('.rubro__vistas');
  const pausa = rubro.querySelector('.rubro__pausa');
  const vistas = [...rubro.querySelectorAll('.rubro__vista')];
  const enlaces = [...rubro.querySelectorAll('[data-ver]')];
  const suave = () => (sinMovimiento.matches ? 'auto' : 'smooth');
  let actual = -1;
  let sentido = 1;
  let reloj = 0;
  let quieto = 0;
  let tocando = false;
  let aLaVista = false;
  let pausado = sinMovimiento.matches;

  const mostrar = (indice) => {
    if (indice === actual) return;
    actual = indice;
    vistas.forEach((v, i) => v.classList.toggle('es-visible', i === indice));
    enlaces.forEach((e, i) => e.classList.toggle('es-activo', i === indice));
  };
  const centrarEnlace = () => {
    const e = enlaces[actual];
    lista.scrollTo({ left: e.offsetLeft - (lista.clientWidth - e.offsetWidth) / 2, behavior: suave() });
  };
  const irA = (indice) => carril.scrollTo({ left: indice * carril.clientWidth, behavior: suave() });

  // La barra se acomoda recién al frenar: moverla durante el arrastre corta el encaje de la pantalla.
  const alFrenar = () => {
    if (tocando) return;
    const corrido = Math.abs(carril.scrollLeft - actual * carril.clientWidth);
    if (corrido > 2) irA(actual);
    else centrarEnlace();
  };

  const programar = (espera = ESPERA) => {
    clearTimeout(reloj);
    if (pausado || !aLaVista || !enCelular.matches || document.hidden) return;
    reloj = setTimeout(() => {
      // Al llegar a una punta vuelve deslizando para el otro lado.
      if (!vistas[actual + sentido]) sentido = -sentido;
      if (vistas[actual + sentido]) irA(actual + sentido);
      programar();
    }, espera);
  };
  const rotular = () => {
    pausa.textContent = pausado ? 'Reproducir' : 'Pausar';
  };

  enlaces.forEach((enlace, i) => {
    enlace.addEventListener('pointerenter', () => { if (!enCelular.matches) mostrar(i); });
    enlace.addEventListener('focus', () => { if (!enCelular.matches) mostrar(i); });
    enlace.addEventListener('click', (ev) => {
      // Con teclado o lector de pantalla (detail 0) el enlace abre el sitio.
      if (!enCelular.matches || ev.detail === 0) return;
      ev.preventDefault();
      irA(i);
      programar(ESPERA_TRAS_TOCAR);
    });
  });
  carril.addEventListener('scroll', () => {
    if (!enCelular.matches) return;
    mostrar(Math.round(carril.scrollLeft / carril.clientWidth));
    clearTimeout(quieto);
    quieto = setTimeout(alFrenar, 120);
  }, { passive: true });
  [carril, lista].forEach((zona) => {
    zona.addEventListener('touchstart', () => { tocando = true; clearTimeout(reloj); }, { passive: true });
    ['touchend', 'touchcancel'].forEach((t) => zona.addEventListener(t, () => {
      tocando = false;
      clearTimeout(quieto);
      if (zona === carril) quieto = setTimeout(alFrenar, 120);
      programar(ESPERA_TRAS_TOCAR);
    }, { passive: true }));
  });
  pausa.addEventListener('click', () => {
    pausado = !pausado;
    rotular();
    programar();
  });
  new IntersectionObserver(([entrada]) => {
    aLaVista = entrada.isIntersecting;
    programar();
  }, { threshold: 0.6 }).observe(carril);
  document.addEventListener('visibilitychange', () => programar());
  enCelular.addEventListener('change', () => {
    carril.scrollLeft = 0;
    actual = -1;
    mostrar(0);
    programar();
  });
  rotular();
  mostrar(0);
});
