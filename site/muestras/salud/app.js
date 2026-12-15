(() => {
  const form = document.querySelector('.turno__form');
  const vista = document.querySelector('.turno__vista');
  const enviar = document.querySelector('.boton--turno');

  const armarMensaje = (datos, profesional) => {
    const partes = [
      `Hola, quisiera pedir un turno con ${profesional}.`,
      `Motivo: ${datos.get('motivo').toLowerCase()}.`,
      datos.get('primera') === 'Sí' ? 'Es la primera consulta.' : 'Ya soy paciente.',
      datos.has('cobertura') ? `Cobertura: ${datos.get('cobertura').toLowerCase()}.` : '',
      `Día: ${datos.get('dia').toLowerCase()}.`,
      datos.get('nombre').trim() ? `Nombre: ${datos.get('nombre').trim()}.` : '',
    ];
    return partes.filter(Boolean).join(' ');
  };

  const actualizar = () => {
    const mensaje = armarMensaje(new FormData(form), form.dataset.profesional);
    vista.textContent = mensaje;
    enviar.href = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
  };

  form.addEventListener('input', actualizar);
  form.addEventListener('submit', (e) => e.preventDefault());
  actualizar();

  document.querySelectorAll('[data-motivo]').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      const opcion = [...form.elements.motivo].find((o) => o.value === enlace.dataset.motivo);
      if (opcion) opcion.checked = true;
      actualizar();
    });
  });

  // La navegación toma fondo al salir de la portada; el botón fijo del celular se esconde en el turno.
  const nav = document.querySelector('.nav');
  const fijo = document.querySelector('.fijo');
  const portada = document.querySelector('.portada');
  const turno = document.querySelector('.turno');
  let enPortada = true;
  let enTurno = false;
  const pintar = () => {
    nav.classList.toggle('nav--fija', !enPortada);
    fijo.classList.toggle('fijo--visible', !enTurno);
  };
  new IntersectionObserver(([e]) => { enPortada = e.isIntersecting; pintar(); }, { rootMargin: '-80px 0px 0px 0px' }).observe(portada);
  new IntersectionObserver(([e]) => { enTurno = e.isIntersecting || e.boundingClientRect.top < 0; pintar(); }).observe(turno);
})();
