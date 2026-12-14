# AgriMarket · Implementación POO (consola)

Aplicación de consola en JavaScript/Node.js que implementa el MVP de AgriMarket con programación orientada a objetos. Es la transcripción del prototipo funcional de la Actividad 4 y forma parte de la entrega final de **Proyecto de software**.

## Ejecución

Requiere Node.js 18 o superior.

```bash
npm run poo        # consola interactiva
npm run poo:demo   # demostración guiada del flujo completo
npm run test:poo   # 21 pruebas con node:test
```

## Estructura

```
poo/
├── dominio/        Persona, Consumidor, Productor, Producto, Carrito,
│                   ItemCarrito, Solicitud, Catalogo y Tienda
├── persistencia/   Repositorio (abstracto), RepositorioArchivo y RepositorioMemoria
├── interfaz/       Formato de tablas de consola
├── pruebas/        Dominio, servicio y persistencia
├── index.js        Menú interactivo
└── demo.js         Recorrido automático del MVP
```

## Conceptos aplicados

- **Encapsulamiento:** campos privados (`#atributo`), lectores controlados y validaciones en el dominio.
- **Herencia:** `Consumidor` y `Productor` extienden `Persona`.
- **Polimorfismo:** `rol()` y `describir()` se resuelven según la subclase.
- **Abstracción:** `Persona` y `Repositorio` definen contratos; la tienda depende de la abstracción.
- **Persistencia:** archivo JSON en `poo/datos/agrimarket.json` (excluido del repositorio).
- **Seguridad:** contraseñas cifradas con SHA-256.

## Cuentas de demostración

Todas usan la contraseña `123456`.

| Correo | Rol |
| --- | --- |
| maria@ejemplo.com | Consumidor |
| jose@ejemplo.com | Productor |
| maria.lopez@ejemplo.com | Productor |
| pedro@ejemplo.com | Productor |
| ana@ejemplo.com | Productor |

## Documentación

El manual técnico completo está en `docs/Actividad 6 - Entrega final del proyecto.pdf`.
