# V1 — Alcance: Gestión Completa

> Guía de desarrollo para la primera versión del sistema.
> Define **qué se construye**, **por qué existe** y **cuáles son los límites funcionales** de cada módulo.
> Todo lo que está acá debe estar funcionando antes de considerar la V1 como entregada.

---

## Objetivo de la V1

Reemplazar los cuadernos de papel y las planillas sueltas por un sistema operativo que los 3 locales puedan usar desde el día uno. El foco es **eliminar el dolor diario**, no sofisticar la tecnología.

La dueña necesita tener visibilidad real de lo que pasa en cada sucursal sin tener que estar físicamente presente. Las vendedoras necesitan una herramienta que no las frene en el mostrador.

---

## Módulos a desarrollar

### 1. Gestión de sucursales y stock independiente

Cada sucursal opera de forma aislada: tiene su propio stock, su propia caja y sus propios datos. Una vendedora del Local A **no ve** la información del Local B.

**Qué construir:**
- ABM de sucursales (solo Admin puede gestionar sucursales).
- Stock por sucursal: cada producto tiene un registro de cantidad independiente por local.
- Filtrado automático por `sucursal_id` en todos los endpoints que devuelvan datos operativos (ventas, stock, caja, pedidos).

**Restricción crítica:** la separación de datos se maneja a nivel de columna (`sucursal_id`), no con bases de datos separadas. Cada query de datos operativos **siempre** filtra por sucursal.

---

### 2. Registro de ventas multicanal y arqueo de caja

El sistema debe soportar múltiples métodos de pago en una misma venta. Al final del día, la caja se cierra y el sistema calcula el arqueo automáticamente, sin que la vendedora tenga que sumar a mano.

**Qué construir:**
- Apertura y cierre de caja por sucursal (una caja activa a la vez por local).
- Registro de ventas con uno o más métodos de pago: Efectivo, Transferencia, Mercado Pago (y los que se definan como necesarios).
- Cálculo automático del arqueo al cierre: total por método de pago, total general, gastos registrados del día.
- Un cierre de caja no puede editarse una vez confirmado.

---

### 3. Módulo de grabados y pedidos personalizados

Los pedidos con grabado son el flujo más crítico del negocio y el que más se pierde en papel. El sistema debe controlarlo de principio a fin.

**Qué construir:**
- Creación de pedido personalizado: cliente, producto, descripción del grabado, precio total.
- Registro de la seña obligatoria del 50% al crear el pedido. No existe un pedido personalizado sin seña registrada.
- Ciclo de vida con estados explícitos:
  - `PENDIENTE` — el pedido fue tomado y la seña cobrada.
  - `EN_TALLER` — el producto está siendo trabajado.
  - `LISTO` — listo para que el cliente retire.
  - `ENTREGADO` — el cliente retiró y abonó el saldo restante (50%).
- El cobro del saldo restante ocurre únicamente al pasar al estado `ENTREGADO`.
- Los pedidos son visibles solo para la sucursal que los originó, excepto para la Admin.

---

### 4. Traspasos entre sucursales

Cuando un local necesita un producto que tiene otro, el movimiento de stock debe quedar registrado formalmente. No hay traspasos implícitos ni ajustes manuales de stock.

**Qué construir:**
- Registro de traspaso: sucursal origen, sucursal destino, producto, cantidad.
- Flujo de estados: `SOLICITADO` → `EN_CAMINO` → `RECIBIDO`.
- El stock se descuenta de la sucursal origen y se acredita en la sucursal destino únicamente al confirmarse como `RECIBIDO`.
- Trazabilidad completa: quién solicitó, cuándo, qué producto, en qué estado está.

---

### 5. Panel administrativo

La dueña necesita ver los 3 locales desde el celular o la PC sin tener que llamar a cada vendedora.

**Qué construir:**
- Vista consolidada de aperturas y cierres de caja por sucursal y fecha.
- Listado de gastos registrados por cada local.
- Estado de pedidos personalizados de todas las sucursales.
- Acceso a traspasos en curso.
- **El panel es de solo lectura para la V1.** Las operaciones se realizan desde el punto de venta de cada sucursal.

**Restricción de rol:** este panel solo es accesible para usuarios con rol `ADMIN`.

---

### 6. Promociones y combos

El sistema debe detectar y aplicar precios especiales automáticamente en el punto de venta, sin que la vendedora tenga que recordar qué promo aplica.

**Qué construir:**
- ABM de promociones: descuento porcentual o precio fijo, con fechas de vigencia y alcance (producto, categoría o sucursal).
- ABM de combos: conjunto de productos que, comprados juntos, aplican un precio especial.
- Aplicación automática del precio por mayor cuando la cantidad comprada supera el umbral definido.
- La lógica de resolución cuando dos promos coinciden está **bloqueada** por [P-001](./decisiones-pendientes.md#p-001) y [P-002](./decisiones-pendientes.md#p-002). No implementar hasta resolver con la dueña.

---

## Límites de la V1

Lo siguiente **no forma parte de la V1** y no debe implementarse hasta que se defina en el backlog:

- Facturación AFIP / comprobantes fiscales.
- Programa de clientes VIP o fidelización.
- Integración con WhatsApp.
- Devoluciones y cambios.
- Reportes avanzados o analíticas de tendencias.

---

## Criterio de aceptación general

La V1 está lista cuando:

1. Los 3 locales pueden operar de forma independiente: abrir caja, registrar ventas, cerrar caja.
2. Los pedidos con grabado tienen un estado visible y el cobro en dos tramos funciona correctamente.
3. Los traspasos entre sucursales descuentan y acreditan stock correctamente.
4. La Admin puede ver el estado de los 3 locales desde un solo panel.
5. Las promos y combos se aplican automáticamente (con las decisiones de P-001 y P-002 resueltas).
6. No hay datos de una sucursal visibles para otra sucursal (verificado con tests).
