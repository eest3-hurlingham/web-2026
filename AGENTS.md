# AGENTS.md — Técnica 3 Hurlingham

## Objetivo
Mantener y mejorar la web institucional existente sin alterar su identidad visual, contenido ni funcionalidades. La refactorización técnica es independiente del rediseño 2027.

## Reglas obligatorias
1. HTML5, CSS3 y JavaScript nativo. No incorporar frameworks, librerías, dependencias, tecnologías adicionales ni procesos de compilación.
2. Separación de responsabilidades: HTML para estructura, CSS para presentación y JS para comportamiento, en archivos separados. No usar estilos, scripts ni manejadores de eventos inline. Migrar los existentes cuando se intervenga el componente, preservando su funcionamiento.
3. HTML semántico: header, nav, main, section, article, footer; jerarquía coherente de encabezados; botones para acciones y enlaces para navegación.
4. Mobile First: diseño fluido, sin desplazamiento horizontal de página, verificando pantallas pequeñas y grandes.
5. Accesibilidad: objetivo WCAG 2.2 AA; teclado, foco visible, contraste, textos alternativos, etiquetas de formularios, controles de pausa y respeto a prefers-reduced-motion.
6. DRY: reutilizar componentes y evitar duplicaciones innecesarias.
7. KISS: soluciones simples, legibles y mantenibles, sin abstracciones prematuras.
8. CSS modular: variables CSS para colores, tipografía, espaciado, radios y sombras; componentes consistentes; Grid y Flexbox nativos.
9. Rendimiento y SEO: imágenes dimensionadas y optimizadas, carga diferida fuera del primer viewport, evitar saltos de diseño; preservar canonical, sitemap, robots, rutas y metadatos.
   - Preferir WebP cuando reduzca peso sin deteriorar legibilidad o identidad; conservar originales, usar dimensiones reales y variantes ajustadas al tamaño de uso. Priorizar el recurso LCP y evitar cargar bibliotecas completas para unos pocos iconos; documentar licencias.
10. Progressive Enhancement: contenido y navegación esenciales utilizables sin JavaScript; JS añade mejoras sin ocultar contenido imprescindible.

## Restricciones
- No cambiar colores, tipografías, tamaños, composición, rutas ni información institucional sin autorización.
- Preservar Formspree, Vercel Analytics, mapas y carruseles circulares.
- No agregar dependencias ni procesos de compilación. Revisar recursos externos existentes sin sustituirlos unilateralmente.
- Solicitar autorización antes de aplicar cualquier mejora que requiera cambios visuales.
- No inventar datos institucionales, credenciales ni destinatarios.

## Flujo Git
- Crear ramas de trabajo desde dev y abrir PR hacia dev; nunca push directo a dev/main ni merge sin aprobación.
- Mantener redesign/landing-2027 separado; no trasladar sus cambios visuales.
- Auditar y documentar alcance antes de intervenir. Realizar cambios pequeños y verificables.

## Criterios de aceptación
- Validar HTML, navegación, teclado, foco, contraste, formularios sin enviar datos reales, carruseles, movimiento reducido y funcionamiento esencial sin JS.
- Comparar móvil (320 y 390 px), tablet y escritorio (1280 y 1440 px) con producción, sin desbordamientos ni regresiones visuales.
- Medir rendimiento y verificar enlaces, canonical, sitemap, robots y preview de Vercel.
- Informar archivos modificados, pruebas ejecutadas y limitaciones; no declarar pruebas superadas si no fueron ejecutadas.
