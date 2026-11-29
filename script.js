(() => {
    'use strict';

    const CONSULTA_TACTIL = '(max-width: 768px), (hover: none) and (pointer: coarse)';
    const CONSULTA_MOVIMIENTO_REDUCIDO = '(prefers-reduced-motion: reduce)';

    // Las copias permiten continuidad visual sin duplicar contenido accesible.
    function copiarElementoInerte(elemento) {
        const copia = elemento.cloneNode(true);
        copia.inert = true;
        copia.setAttribute('aria-hidden', 'true');
        return copia;
    }

    function iniciarNavegacion() {
        const hamburger = document.querySelector('.hamburger');
        const nav = document.querySelector('nav');

        const menuPrincipal = document.getElementById('navegacion-principal');
        if (!hamburger || !nav || !menuPrincipal) return;

        const menuMovil = window.matchMedia('(max-width: 768px)');

        function establecerMenu(abierto) {
            nav.classList.toggle('nav-open', abierto);
            hamburger.setAttribute('aria-expanded', String(abierto));
        }

        hamburger.addEventListener('click', function () {
            establecerMenu(!nav.classList.contains('nav-open'));
        });

        document.addEventListener('click', function (e) {
            nav.querySelectorAll('details[open]').forEach((menu) => {
                if (!menu.contains(e.target)) menu.open = false;
            });

            if (!nav.contains(e.target)) {
                establecerMenu(false);
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape' || e.defaultPrevented) return;

            const abiertos = [...nav.querySelectorAll('details[open]')];
            if (abiertos.length) {
                const menu = abiertos.find((item) => item.contains(document.activeElement)) ?? abiertos[0];
                abiertos.forEach((item) => { item.open = false; });
                menu.querySelector('summary').focus();
                e.preventDefault();
            } else if (nav.classList.contains('nav-open')) {
                establecerMenu(false);
                hamburger.focus();
                e.preventDefault();
            }
        });

        menuMovil.addEventListener('change', () => {
            const focoEnMenu = menuPrincipal.contains(document.activeElement);
            establecerMenu(false);
            if (menuMovil.matches && focoEnMenu) hamburger.focus();
            if (!menuMovil.matches && document.activeElement === hamburger) nav.querySelector('.logo').focus();
        });
        nav.classList.add('nav-enhanced');
    }

    function iniciarCarruselEquipo() {
        const equipo = document.querySelector('#integracion .carrusel-inner');
        if (!equipo) return;
        const control = document.querySelector('.control-movimiento--equipo');
        const movil = window.matchMedia(CONSULTA_TACTIL);
        // En pantallas táctiles se conserva el desplazamiento manual por defecto.
        let pausaManual = movil.matches;
        const movimientoReducido = window.matchMedia(CONSULTA_MOVIMIENTO_REDUCIDO);
        const fichas = [...equipo.children];
        if (!fichas.length) return;
        const anteriores = fichas.map(copiarElementoInerte);
        const siguientes = fichas.map(copiarElementoInerte);
        let arrastre;
        let cuadro;
        let tiempoAnterior;
        let posicion;
        let finDeScroll;
        equipo.tabIndex = 0;

        function desplazar(destino) {
            // Las tres tandas son idénticas. La del medio deja recorrido a ambos lados.
            const vuelta = fichas[0].offsetLeft;
            if (!vuelta) return;
            posicion = vuelta + ((destino % vuelta) + vuelta) % vuelta;
            equipo.scrollLeft = posicion;
        }

        function animar(tiempo) {
            if (tiempoAnterior !== undefined) {
                desplazar(posicion + Math.min(tiempo - tiempoAnterior, 50) * equipo.clientWidth / 20000);
            }
            tiempoAnterior = tiempo;
            cuadro = window.requestAnimationFrame(animar);
        }

        function actualizarAnimacion() {
            window.cancelAnimationFrame(cuadro);
            tiempoAnterior = undefined;
            equipo.classList.remove('carrusel-inner--reproduciendo');
            if (control) {
                control.hidden = movimientoReducido.matches;
                control.dataset.pausado = String(pausaManual);
                control.setAttribute('aria-label', pausaManual ? 'Reproducir carrusel' : 'Pausar carrusel');
            }
            if (pausaManual || movimientoReducido.matches || document.hidden ||
                arrastre || equipo.matches(':focus-within') || (!movil.matches && equipo.matches(':hover'))) return;
            equipo.classList.add('carrusel-inner--reproduciendo');
            posicion = equipo.scrollLeft;
            cuadro = window.requestAnimationFrame(animar);
        }

        function ajustarEquipo() {
            equipo.classList.toggle('carrusel-inner--arrastrable', !movil.matches);
            desplazar(0);
            actualizarAnimacion();
        }

        function cerrarVueltaEquipo() {
            if (arrastre || tiempoAnterior !== undefined) return;
            const inicio = fichas[0].offsetLeft;
            const fin = siguientes[0].offsetLeft;
            const actual = equipo.scrollLeft;
            if (actual < inicio - 1) {
                equipo.scrollLeft = actual + inicio;
            } else if (actual >= fin - 1) {
                equipo.scrollLeft = actual - inicio;
            }
        }

        equipo.prepend(...anteriores);
        equipo.append(...siguientes);
        equipo.classList.add('carrusel-inner--circular');

        if ('onscrollend' in equipo) {
            equipo.addEventListener('scrollend', cerrarVueltaEquipo);
        } else {
            equipo.addEventListener('scroll', () => {
                window.clearTimeout(finDeScroll);
                if (movil.matches) {
                    finDeScroll = window.setTimeout(cerrarVueltaEquipo, 200);
                }
            }, { passive: true });
        }

        equipo.addEventListener('pointerdown', (evento) => {
            if (movil.matches) {
                pausaManual = true;
                actualizarAnimacion();
                return;
            }
            if (evento.pointerType !== 'mouse' || evento.button !== 0 || arrastre) return;
            evento.preventDefault();
            arrastre = { id: evento.pointerId, x: evento.clientX };
            posicion = equipo.scrollLeft;
            equipo.setPointerCapture(evento.pointerId);
            equipo.classList.add('carrusel-inner--arrastrando');
            actualizarAnimacion();
        });

        equipo.addEventListener('pointermove', (evento) => {
            if (movil.matches || arrastre?.id !== evento.pointerId) return;
            desplazar(posicion + arrastre.x - evento.clientX);
            arrastre.x = evento.clientX;
        });

        equipo.addEventListener('lostpointercapture', () => {
            arrastre = undefined;
            equipo.classList.remove('carrusel-inner--arrastrando');
            actualizarAnimacion();
        });

        control?.addEventListener('click', () => {
            pausaManual = !pausaManual;
            actualizarAnimacion();
        });
        equipo.addEventListener('mouseenter', actualizarAnimacion);
        equipo.addEventListener('mouseleave', actualizarAnimacion);
        equipo.addEventListener('focusin', actualizarAnimacion);
        equipo.addEventListener('focusout', () => window.requestAnimationFrame(actualizarAnimacion));
        document.addEventListener('visibilitychange', actualizarAnimacion);
        movimientoReducido.addEventListener('change', actualizarAnimacion);
        movil.addEventListener('change', () => {
            pausaManual = movil.matches;
            ajustarEquipo();
        });
        ajustarEquipo();
    }

    function iniciarGalerias() {
        document.querySelectorAll('.galeria-album').forEach((album) => {
            const destacada = album.querySelector('.galeria-destacada');
            if (!destacada) return;
            const enlace = destacada.querySelector('a');
            const imagen = destacada.querySelector('img');
            const indicador = destacada.querySelector('figcaption');
            const miniaturas = [...album.querySelectorAll('.galeria-fotos a')];
            if (!enlace || !imagen || !indicador || !miniaturas.length) return;
            let seleccionada = miniaturas[0];

            seleccionada.setAttribute('aria-current', 'true');
            indicador.textContent = `Foto 1 de ${miniaturas.length}`;
            miniaturas.forEach((miniatura, indice) => {
                miniatura.setAttribute('aria-label', `Ver foto ${indice + 1} en grande`);
                miniatura.addEventListener('click', (evento) => {
                    if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
                    evento.preventDefault();
                    seleccionada.removeAttribute('aria-current');
                    seleccionada = miniatura;
                    seleccionada.setAttribute('aria-current', 'true');
                    enlace.href = miniatura.href;
                    imagen.src = miniatura.href;
                    indicador.textContent = `Foto ${indice + 1} de ${miniaturas.length}`;
                    enlace.focus({ preventScroll: true });
                    destacada.scrollIntoView({ block: 'nearest' });
                });
            });
        });
    }

    function iniciarAvisos() {
        const avisos = document.querySelector('#avisos');
        if (!avisos) return;

        const contenedor = avisos.querySelector('.avisos-paneles');
        if (!contenedor) return;
        const paneles = [...contenedor.querySelectorAll('.aviso')];
        const controles = avisos.querySelector('.avisos-controles');
        const estado = avisos.querySelector('.avisos-estado');
        const pausa = avisos.querySelector('.aviso-pausa');
        const botonAnterior = controles?.querySelector('.aviso-anterior');
        const botonSiguiente = controles?.querySelector('.aviso-siguiente');
        if (!paneles.length || !estado || !pausa || !botonAnterior || !botonSiguiente ||
            paneles.some((panel) => !panel.querySelector('h3'))) return;
        const movil = window.matchMedia(CONSULTA_TACTIL);
        const movimientoReducido = window.matchMedia(CONSULTA_MOVIMIENTO_REDUCIDO);
        const titulo = document.createElement('span');
        titulo.className = 'avisos-estado-titulo';
        let actual = 0;
        let pausado = movimientoReducido.matches;
        let temporizador;
        let finDeScroll;
        let recorrido = paneles;

        const anterior = copiarElementoInerte(paneles.at(-1));
        const siguientes = paneles.slice(0, 2).map(copiarElementoInerte);

        function mostrar(indice) {
            actual = (indice + paneles.length) % paneles.length;
            paneles.forEach((panel, posicion) => {
                panel.hidden = !movil.matches && posicion !== actual;
            });
            titulo.textContent = paneles[actual].querySelector('h3').textContent;
            estado.replaceChildren(`${actual + 1} / ${paneles.length} `, titulo);
        }

        function actualizarAvisoVisible() {
            const desplazamiento = contenedor.scrollLeft;
            const masCercano = recorrido.reduce((mejor, panel) => {
                return Math.abs(panel.offsetLeft - desplazamiento) < Math.abs(mejor.offsetLeft - desplazamiento)
                    ? panel : mejor;
            });
            const indice = (recorrido.indexOf(masCercano) + paneles.length - 1) % paneles.length;
            if (indice !== actual) mostrar(indice);
            return masCercano;
        }

        function cerrarVuelta() {
            if (!movil.matches || recorrido === paneles) return;
            const visible = actualizarAvisoVisible();
            if (visible !== paneles[actual]) {
                contenedor.scrollLeft = paneles[actual].offsetLeft;
            }
        }

        function actualizarAvance() {
            window.clearInterval(temporizador);
            pausa.textContent = pausado ? 'Reproducir' : 'Pausar';
            const detenido = movil.matches || pausado ||
                avisos.matches(':hover, :focus-within') || document.hidden;
            estado.setAttribute('aria-live', detenido ? 'polite' : 'off');
            if (!detenido) {
                temporizador = window.setInterval(() => mostrar(actual + 1), 3000);
            }
        }

        function ajustarAvisos() {
            mostrar(actual);
            if (movil.matches) {
                contenedor.prepend(anterior);
                contenedor.append(...siguientes);
                recorrido = [anterior, ...paneles, ...siguientes];
                contenedor.tabIndex = 0;
                contenedor.scrollLeft = paneles[actual].offsetLeft;
            } else {
                [anterior, ...siguientes].forEach((panel) => panel.remove());
                recorrido = paneles;
                contenedor.removeAttribute('tabindex');
            }
            actualizarAvance();
        }

        botonAnterior.addEventListener('click', () => mostrar(actual - 1));
        botonSiguiente.addEventListener('click', () => mostrar(actual + 1));
        pausa.addEventListener('click', () => {
            pausado = !pausado;
            actualizarAvance();
        });
        const tieneFinDeScroll = 'onscrollend' in contenedor;
        contenedor.addEventListener('scroll', () => {
            if (!movil.matches || recorrido === paneles) return;
            actualizarAvisoVisible();
            if (!tieneFinDeScroll) {
                window.clearTimeout(finDeScroll);
                finDeScroll = window.setTimeout(cerrarVuelta, 200);
            }
        }, { passive: true });
        if (tieneFinDeScroll) contenedor.addEventListener('scrollend', cerrarVuelta);
        avisos.addEventListener('mouseenter', actualizarAvance);
        avisos.addEventListener('mouseleave', actualizarAvance);
        avisos.addEventListener('focusin', actualizarAvance);
        avisos.addEventListener('focusout', () => window.requestAnimationFrame(actualizarAvance));
        document.addEventListener('visibilitychange', actualizarAvance);
        movil.addEventListener('change', ajustarAvisos);
        movimientoReducido.addEventListener('change', () => {
            pausado = movimientoReducido.matches;
            actualizarAvance();
        });
        contenedor.setAttribute('data-carrusel', '');
        controles.hidden = false;
        ajustarAvisos();
    }

    /* Entradas progresivas de la portada. El contenido siempre parte visible. */
    function iniciarEntradasPortada() {
        if (!document.body.classList.contains('portada-animada') ||
            !('IntersectionObserver' in window) || !Element.prototype.animate) return;

        const reducirMovimiento = window.matchMedia(CONSULTA_MOVIMIENTO_REDUCIDO);
        const animaciones = new Set();
        const observador = new IntersectionObserver((entradas) => {
            entradas.forEach((entrada) => {
                if (!entrada.isIntersecting) return;
                observador.unobserve(entrada.target);
                if (reducirMovimiento.matches) return;

                // Mantener el contraste de los textos durante la entrada de estos componentes.
                const conservarContraste = entrada.target.matches('.service-card, .carrusel');
                const animacion = entrada.target.animate([
                    { opacity: conservarContraste ? 1 : 0, translate: '0 18px' },
                    { opacity: 1, translate: '0 0' }
                ], {
                    duration: 650,
                    delay: Number(entrada.target.dataset.demoraEntrada || 0),
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    fill: 'backwards'
                });
                animaciones.add(animacion);
                animacion.finished.catch(() => {}).finally(() => animaciones.delete(animacion));
            });
        }, { threshold: 0.12 });

        document.querySelectorAll(
            '.hero h1, .hero p, section > h2, .avisos-encabezado, ' +
            '.service-card, .historia img, .carrusel, .contact-box'
        ).forEach((elemento) => observador.observe(elemento));

        document.querySelectorAll('.historia img').forEach((imagen, indice) => {
            imagen.dataset.demoraEntrada = (indice % 4) * 90;
        });
        const textoHero = document.querySelector('.hero p');
        if (textoHero) textoHero.dataset.demoraEntrada = 160;

        reducirMovimiento.addEventListener('change', () => {
            if (!reducirMovimiento.matches) return;
            animaciones.forEach((animacion) => animacion.cancel());
            animaciones.clear();
        });
    }

    /* La ilustración parte estática; solo se anima si su control está disponible. */
    function iniciarIlustracion() {
        const ilustracion = document.getElementById('hero-animacion');
        const control = document.querySelector('.control-movimiento--hero');
        if (!ilustracion || !control) return;
        const movimientoReducido = window.matchMedia(CONSULTA_MOVIMIENTO_REDUCIDO);
        let pausaManual = false;
        function actualizar() {
            control.hidden = movimientoReducido.matches;
            ilustracion.toggleAttribute('data-animacion', !movimientoReducido.matches);
            ilustracion.dataset.pausado = String(pausaManual);
            control.dataset.pausado = String(pausaManual);
            control.setAttribute('aria-label', pausaManual ? 'Reproducir animación' : 'Pausar animación');
        }
        control.addEventListener('click', () => {
            pausaManual = !pausaManual;
            actualizar();
        });
        movimientoReducido.addEventListener('change', actualizar);
        actualizar();
    }

    // Cada componente se inicia de forma independiente: un fallo no bloquea los demás.
    document.addEventListener('DOMContentLoaded', () => {
        for (const iniciar of [iniciarNavegacion, iniciarCarruselEquipo, iniciarGalerias, iniciarAvisos, iniciarEntradasPortada, iniciarIlustracion]) {
            try {
                iniciar();
            } catch (error) {
                console.error('Error al iniciar ' + iniciar.name, error);
            }
        }
    });
})();
