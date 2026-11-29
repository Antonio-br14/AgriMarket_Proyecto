# Historias de usuario del taller

Este documento reúne las cinco historias de usuario que el equipo implementó como parte del taller de control de versiones del módulo **Mantenimiento de Software**. Las historias amplían el producto mínimo viable (MVP) de AgriMarket construido en actividades anteriores y se desarrollaron en ramas independientes para integrarlas posteriormente a `main`.

## Resumen

| ID | Historia | Prioridad | Responsable | Rama | Estado |
|---|---|---|---|---|---|
| HU-01 | Historial de solicitudes del consumidor | Alta | Antonio José Barrios Reyes | `feature/hu-01-historial-solicitudes` | Implementada |
| HU-02 | Precios de referencia del administrador | Alta | Cristian Santiago Hernández García | `feature/hu-02-precios-referencia` | Implementada |
| HU-03 | Orden del catálogo por precio y nombre | Media | Antonio José Barrios Reyes | `feature/hu-03-orden-catalogo` | Implementada |
| HU-04 | Productos favoritos del consumidor | Media | Cristian Santiago Hernández García | `feature/hu-04-favoritos` | Implementada |
| HU-05 | Exportación de solicitudes a CSV | Alta | Antonio José Barrios Reyes | `feature/hu-05-exportar-csv` | Implementada |

## HU-01. Historial de solicitudes

**Como** consumidor, **quiero** consultar el historial de mis solicitudes **para** hacer seguimiento a su estado y a su valor.

Criterios de aceptación:

1. Dado que inicié sesión, cuando abro «Mis pedidos», entonces veo cada solicitud con fecha, total, número de productos y estado.
2. Dado que no he enviado solicitudes, cuando abro el historial, entonces veo un mensaje que indica que aún no hay registros.
3. Dado que no he iniciado sesión, cuando abro el historial, entonces se me invita a ingresar para consultar mis solicitudes.

## HU-02. Precios de referencia

**Como** administrador, **quiero** registrar precios de referencia por producto **para** orientar a los productores sobre el valor de venta.

Criterios de aceptación:

1. Dado que estoy en el módulo de precios, cuando registro producto, precio mayor que cero y fecha, entonces el precio aparece en el listado.
2. Dado que falta un dato o el precio no es válido, cuando intento guardar, entonces el sistema muestra un mensaje de error.
3. Dado que existen precios registrados, cuando recargo la página, entonces los datos se conservan en el almacenamiento local.

## HU-03. Orden del catálogo

**Como** consumidor, **quiero** ordenar el catálogo por precio o por nombre **para** comparar las opciones disponibles.

Criterios de aceptación:

1. Dado que estoy en el catálogo, cuando elijo «Menor precio» o «Mayor precio», entonces los productos se ordenan por su precio.
2. Dado que elijo «Nombre A-Z», entonces los productos se ordenan alfabéticamente.
3. Dado que aplico una categoría o una búsqueda, entonces el orden se mantiene sobre los resultados filtrados.

## HU-04. Productos favoritos

**Como** consumidor, **quiero** guardar productos favoritos **para** encontrarlos rápidamente en una visita posterior.

Criterios de aceptación:

1. Dado que observo una tarjeta de producto, cuando marco el corazón, entonces el producto se guarda como favorito.
2. Dado que tengo favoritos guardados, cuando abro «Favoritos», entonces veo únicamente esos productos.
3. Dado que quiero quitar un favorito, cuando vuelvo a marcar el corazón, entonces el producto desaparece de la lista y el cambio persiste.

## HU-05. Exportación de solicitudes

**Como** productor, **quiero** exportar las solicitudes recibidas a un archivo CSV **para** analizarlas en una hoja de cálculo.

Criterios de aceptación:

1. Dado que existen solicitudes, cuando presiono «Exportar CSV», entonces se descarga un archivo con encabezados y una fila por solicitud.
2. Dado que un texto contiene comas o comillas, entonces el archivo las escapa correctamente.
3. Dado que no hay solicitudes, entonces el sistema informa que no hay datos para exportar.
