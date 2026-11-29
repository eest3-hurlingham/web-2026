(() => {
    'use strict';

    function iniciarNavegacion() {
        const hamburger = document.querySelector('.hamburger');
        const nav = document.querySelector('nav');

        const menuPrincipal = document.getElementById('navegacion-principal');
        if (!hamburger || !nav || !menuPrincipal) {
            document.documentElement.classList.remove('nav-preparada');
            return;
        }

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
        document.documentElement.classList.remove('nav-preparada');
    }

    // Preparar el menú antes del primer renderizado; sin JS queda desplegado.
    document.addEventListener('DOMContentLoaded', () => {
        try {
            iniciarNavegacion();
        } catch (error) {
            document.documentElement.classList.remove('nav-preparada');
            console.error('Error al iniciar navegación', error);
        }
    });
    document.documentElement.classList.add('nav-preparada');
})();
