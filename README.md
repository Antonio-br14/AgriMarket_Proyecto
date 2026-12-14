# AgriMarket

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![Tests](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)

Prototipo funcional de una plataforma web para la **comercialización directa de productos agrícolas** en Purísima, Córdoba (Colombia). Conecta a pequeños productores con compradores locales para reducir la intermediación y mejorar el precio que recibe el campesino.

![Pantalla de inicio](capturas/inicio.png)

## Actividad 6 - Entrega final del proyecto

Entrega final del curso **Proyecto de software** (docente Ana Milena Mosquera). El prototipo funcional de la Actividad 4 se transcribió a una **aplicación de consola en JavaScript/Node.js** que aplica programación orientada a objetos: clases, encapsulamiento con campos privados, herencia, polimorfismo y abstracción.

- **Código POO:** carpeta [`poo/`](poo/) con dominio, servicio, persistencia, interfaz de consola y pruebas.
- **Demostración automática:** `npm run poo:demo` recorre el flujo completo sin interacción manual.
- **Consola interactiva:** `npm run poo`.
- **Pruebas:** `npm run test:poo` (21 pruebas con el runner de Node).
- **Prototipo web desplegado:** https://agrimarketac.netlify.app/
- **Documento final (PDF):** [`docs/Actividad 6 - Entrega final del proyecto.pdf`](docs/Actividad%206%20-%20Entrega%20final%20del%20proyecto.pdf)

### Clases principales

| Clase | Responsabilidad |
| --- | --- |
| `Persona` (abstracta) | Datos comunes y contrato del rol. |
| `Consumidor` | Carrito de compras y solicitudes. |
| `Productor` | Perfil de la finca y publicación de productos. |
| `Producto` | Datos, reglas de precio, disponibilidad y estado. |
| `Carrito` / `ItemCarrito` | Acumulación de productos y cálculo de totales. |
| `Solicitud` | Estado, transiciones (aceptar/rechazar) y total. |
| `Catalogo` | Búsqueda, filtro y ordenamiento. |
| `Tienda` | Casos de uso y coordinación del dominio. |
| `Repositorio` → `RepositorioArchivo` | Abstracción de persistencia en JSON. |

## Entrega final - Análisis y diseño de sistemas

> Esta sección corresponde a otra asignatura. La entrega de **Proyecto de software** (Actividad 6) se documenta en la sección anterior y en `docs/Actividad 6 - Entrega final del proyecto.pdf`.

Este repositorio se reutiliza para la entrega final del proyecto AgriMarket. El MVP es **solo frontend**: usa React, Vite y `localStorage` como mecanismo de persistencia; no requiere backend ni base de datos para desplegarse.

- **Docente:** Tatiana Lizbeth Cabrera Vargas
- **Repositorio:** https://github.com/Antonio-br14/AgriMarket-
- **Figma:** https://www.figma.com/design/OuKVpZzNMY4gfrzjhDTxwI/AgriMarket-%C2%B7-Actividad-2?node-id=0-1&t=SHYAk67AYlZdsncD-1
- **Maze T1:** https://app.maze.co/report/New-study-4/ykGh1wnJfOYDm833uOWc-KEgSqdMraWq/intro
- **Maze T2:** https://app.maze.co/report/New-study-2/FgxTy2l8CzEH-yPNlGfcoVYQTollZhWS/intro
- **Maze T3:** https://app.maze.co/report/New-study-3/ciOTRa9qbv0eXY5-kMX7-RwHb5oNltQL/intro
- **Trello:** https://trello.com/b/cvtxjMnA/agrimarket
- **Despliegue:** pendiente de publicar en Vercel, Netlify o GitHub Pages.
- **Video:** pendiente de cargar y enlazar en el documento consolidado.

## Contenido

- **Prototipo funcional** del producto mínimo viable (MVP): registro, perfil del productor, publicación de productos, catálogo, búsqueda, detalle y solicitudes de compra.
- **Implementación POO en consola** del mismo MVP en la carpeta `poo/`.
- Documentos del proyecto (formulación y construcción del prototipo) en `docs/`.
- Capturas de pantalla en `capturas/`.
- Diagramas (EDT, cronograma, matriz de riesgos y mapa) en `diagramas/`.

### Documentos de la entrega

| Documento | Archivo |
| --- | --- |
| Actividad 2 - Formulación del proyecto | `docs/Actividad2_Formulacion_Proyecto_AgriMarket.pdf` |
| Actividad 4 - Diseño del prototipo | `docs/Actividad4_Prototipo_Funcional_AgriMarket.pdf` |
| Actividad 6 - Entrega final del proyecto | `docs/Actividad 6 - Entrega final del proyecto.pdf` |
| Manual de usuario (complementario) | `docs/manual-usuario/Manual_Usuario_AgriMarket.pdf` |
| Manual de usuario editable | `docs/manual-usuario/Manual_Usuario_AgriMarket.pptx` |

## Demo sin instalar nada

Abre `demo.html` en el navegador (Edge o Chrome). Es una versión compilada de un solo archivo.

## Tecnologías

- **React 18** con componentes, hooks y Context API.
- **React Router** (HashRouter, funciona también como archivo local).
- **Vite** para desarrollo y compilación.
- **lucide-react** para iconografía.
- **CSS3** responsivo.
- **localStorage** para simular la persistencia.
- **ESLint + Prettier** para calidad y estilo de código.
- **Vitest + Testing Library** para pruebas automatizadas.

## Estructura

```
src/
├── main.jsx            Punto de entrada (router + providers)
├── App.jsx             Rutas de la aplicación
├── styles.css
├── components/         Header, ProductCard
├── pages/              Inicio, Login, Registro, Catalogo, Detalle,
│                       Solicitud, Exito, Panel, Publicar
├── context/            StoreContext (estado), ToastContext (notificaciones)
└── data/               seed.js (datos de ejemplo), storage.js

poo/
├── dominio/            Persona, Producto, Carrito, Solicitud, Catalogo, Tienda
├── persistencia/       Repositorio, RepositorioArchivo, RepositorioMemoria
├── interfaz/           Formato de tablas de consola
├── pruebas/            Pruebas con node:test
├── index.js            Menú interactivo
└── demo.js             Demostración guiada

docs/                   Documentos de las actividades 2, 4 y 6
```

## Puesta en marcha

Requisitos: Node.js 18 o superior.

```bash
npm install
npm run dev
```

Abre la URL que indica la terminal (por defecto http://localhost:5173).

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila a `dist/` (un solo archivo) |
| `npm run preview` | Previsualiza la compilación |
| `npm run lint` | Análisis estático con ESLint |
| `npm run format` | Formatea con Prettier |
| `npm test` | Ejecuta las pruebas del prototipo web |
| `npm run test:watch` | Pruebas en modo interactivo |
| `npm run test:poo` | Ejecuta las 21 pruebas de la implementación POO |
| `npm run poo` | Inicia la consola interactiva de AgriMarket |
| `npm run poo:demo` | Ejecuta la demostración guiada del flujo completo |

## Rutas

| Ruta | Vista |
| --- | --- |
| `/` | Inicio |
| `/login` | Ingreso |
| `/registro` | Registro |
| `/catalogo` | Catálogo |
| `/producto/:id` | Detalle del producto |
| `/solicitud` | Solicitud de compra |
| `/exito` | Confirmación |
| `/panel` | Panel del productor |
| `/publicar` | Publicar producto |

## Flujos

- **Consumidor:** inicio → catálogo → detalle → agregar a la solicitud → confirmar.
- **Productor:** panel → publicar producto → ver productos y solicitudes recibidas.

## Pruebas

```bash
npm test
npm run test:coverage
```

El prototipo web incluye 49 pruebas en 9 archivos: unitarias de dominio, datos y hooks, de componentes y de integración. Cobertura actual: **94,4 % de líneas/statements**, **88,44 % de ramas** y **72,54 % de funciones**; el umbral configurado es 85 % de líneas/statements, 80 % de ramas y 70 % de funciones.

La implementación POO agrega 21 pruebas con `npm run test:poo`: dominio, servicio y persistencia. El total del proyecto es de 70 pruebas automatizadas.

## Integración continua

El repositorio incluye `.github/workflows/ci.yml`, que ejecuta lint, pruebas y build en cada push y pull request.

## Despliegue

- **Vercel:** importa el repositorio, framework Vite, build `npm run build`, output `dist`. No requiere variables de entorno ni backend.
- **Netlify:** https://agrimarketac.netlify.app/ (build `npm run build`, publica `dist`).
- **GitHub Pages:** publica el contenido de `dist/` (la app usa HashRouter, por lo que no requiere configuración de rutas).

## Equipo

- Antonio José Barrios Reyes
- Cristian Santiago Hernández García

Facultad de Ingeniería - Programa de Ingeniería de Software
Corporación Universitaria Iberoamericana
Docente: Ana Milena Mosquera
2026

## Licencia

MIT. Ver [LICENSE](LICENSE).
