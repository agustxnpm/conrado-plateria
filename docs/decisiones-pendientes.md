# Decisiones Pendientes — Backend Platería

> Registro vivo de ambigüedades de negocio y decisiones técnicas que **NO** se inventaron durante la implementación.
> Cada ítem debe resolverse con el cliente (la dueña) antes de codificar la lógica que lo consume.
>
> **Estados:** `pending` · `in-review` · `resolved` · `deferred`

---

## Dominio: Promociones y Descuentos

### P-001 — Resolución de promociones concurrentes
- **Estado:** `pending`
- **Contexto:** Una promoción puede tener alcance combinado (productos + categorías + sucursales). Dos o más promos pueden matchear al mismo ítem en la misma venta.
- **Pregunta:** Si dos promos aplican simultáneamente (ej: "10% en anillos" + "5% en sucursal Centro"), ¿qué hace el sistema?
  - a) Acumula descuentos (10% + 5% = 15%).
  - b) Aplica solo la de mayor porcentaje.
  - c) Permite definir prioridad explícita en cada promo.
  - d) Solo puede haber una promo activa por producto/sucursal/fecha (validación al crear).
- **Bloquea:** Motor de cálculo de precio en el punto de venta.

### P-002 — Promoción vs. Combo: precedencia
- **Estado:** `pending`
- **Contexto:** Si un producto está incluido en un Combo activo y además tiene una Promoción vigente, ¿cómo se resuelve el precio cuando el cliente lleva exactamente los productos del combo?
- **Pregunta:** ¿El combo "gana" siempre, o se compara cuál da mejor precio al cliente?
- **Bloquea:** Motor de cálculo de precio.

### P-003 — Tope mínimo de descuento
- **Estado:** `pending`
- **Pregunta:** ¿Existe un porcentaje máximo de descuento permitido por política comercial (ej: nunca más del 40%)? Si acumulan promos, ¿se trunca?
- **Bloquea:** Validaciones del motor de descuentos.

---

## Dominio: Venta por Mayor / Menor

### P-004 — Umbral mayor/menor automático
- **Estado:** `pending`
- **Contexto:** El requerimiento dice que el precio puede cambiar automáticamente "según la cantidad comprada".
- **Pregunta:** ¿Cuál es la regla? ¿Existe una cantidad mínima global (ej: ≥10 unidades = mayor) o se define por producto / por categoría?
- **Bloquea:** Lógica de selección automática de `tipoVenta` en `VentaEntity`.

### P-005 — Precio mayor en `ProductoEntity`
- **Estado:** `pending`
- **Contexto:** Hoy `ProductoEntity` solo tiene `precioBase`. No hay `precioMayor`.
- **Pregunta:** ¿El precio por mayor es un campo distinto, o un porcentaje de descuento sobre el `precioBase`?
- **Bloquea:** Migración de schema en `productos`.

---

## Dominio: Pedidos Personalizados (Grabados)

### P-006 — Cancelación de pedido con seña cobrada
- **Estado:** `pending`
- **Pregunta:** Si un cliente cancela el pedido después de pagar la seña (50%), ¿qué pasa?
  - a) Se devuelve el dinero (genera otro tipo de movimiento).
  - b) La seña queda como "perdida" para el cliente.
  - c) Se ofrece crédito en la tienda.
- **Bloquea:** Estado adicional `CANCELADO` en `EstadoPedido` y su flujo contable.

### P-007 — Modificación del grabado en taller
- **Estado:** `pending`
- **Pregunta:** Si la pieza ya está `EN_TALLER` y el cliente quiere cambiar la descripción del grabado, ¿el sistema lo permite? ¿Quién autoriza?
- **Bloquea:** Reglas de edición sobre `PedidoPersonalizadoEntity`.

### P-008 — Pedido sin entrega en fecha prometida
- **Estado:** `pending`
- **Pregunta:** ¿Hay alertas automáticas cuando `fechaPrometida` está vencida y el estado sigue distinto de `ENTREGADO`?
- **Bloquea:** Notificaciones / dashboard de la dueña.

---

## Dominio: Traspasos entre Sucursales

### P-009 — Discrepancia en recepción
- **Estado:** `pending`
- **Pregunta:** Si el Local A envía 5 unidades y el Local B recibe 4, ¿cómo se modela?
  - a) Permitir `cantidadRecibida` distinta de `cantidad` y abrir un "ajuste de inventario".
  - b) Rechazar el traspaso completo y obligar a generar uno nuevo.
- **Bloquea:** Posible nuevo campo `cantidadRecibida` en `TraspasoEntity` y entidad `AjusteStock`.

### P-010 — Quién puede aprobar la recepción
- **Estado:** `pending`
- **Pregunta:** ¿Cualquier `VENDEDOR` de la sucursal destino puede marcar `RECIBIDO`, o solo un rol específico?
- **Bloquea:** Reglas de autorización en el caso de uso de recepción.

### P-011 — Stock "en tránsito"
- **Estado:** `pending`
- **Contexto:** Hoy, al enviar un traspaso, se descuenta del origen pero todavía no está en destino.
- **Pregunta:** ¿Importa visibilizar este stock "en tránsito" en algún reporte? Si sí, ¿cuenta como inventario de la red para la dueña?
- **Bloquea:** Reportes consolidados de inventario.

---

## Dominio: Caja y Arqueo

### P-012 — Una sola caja abierta por sucursal
- **Estado:** `pending`
- **Pregunta:** ¿Solo puede existir una `CajaEntity` con estado `ABIERTA` por sucursal a la vez? ¿O el sistema soporta múltiples cajas físicas simultáneas (ej: dos vendedoras en paralelo)?
- **Bloquea:** Validación al abrir caja + relación caja↔venta.

### P-013 — Cierre forzado / cierre con diferencia
- **Estado:** `pending`
- **Pregunta:** Al cerrar caja, si el `montoFinal` declarado no coincide con (montoInicial + ventas efectivo - gastos), ¿qué hace el sistema?
  - a) Bloquea el cierre.
  - b) Permite cerrar y registra la diferencia como "faltante/sobrante".
- **Bloquea:** Lógica del caso de uso `CerrarCaja`.

### P-014 — Pago mixto (split payment)
- **Estado:** `pending`
- **Contexto:** Hoy `VentaEntity.metodoPago` es un único valor. La nota original mencionaba que esto se evalúa "más adelante".
- **Pregunta:** ¿El cliente puede pagar una venta con dos métodos a la vez (ej: 50% efectivo + 50% transferencia)? Si sí, hay que migrar a una entidad `PagoVenta` (1..N por venta).
- **Bloquea:** Modelo de pagos. **Decisión actual:** se difiere — venta tiene un solo método.

---

## Dominio: Stock

### P-015 — Stock negativo
- **Estado:** `pending`
- **Pregunta:** ¿El sistema permite vender si `cantidad = 0`? En algunos rubros sí (se difiere la entrega). En platería de alta gama, probablemente no.
- **Bloquea:** Validación en el caso de uso `RegistrarVenta`.

### P-016 — Punto de pedido: alertas
- **Estado:** `pending`
- **Pregunta:** Cuando `cantidad <= puntoPedido`, ¿qué pasa? ¿Email a la dueña, badge en dashboard, sugerencia de traspaso desde otra sucursal?
- **Bloquea:** Servicio de alertas / notificaciones.

### P-017 — Productos sin stock por sucursal
- **Estado:** `pending`
- **Pregunta:** Cuando se crea un producto nuevo, ¿se genera automáticamente un registro `StockEntity` con `cantidad = 0` para las 3 sucursales, o solo se crea cuando llega físicamente la primera unidad?
- **Bloquea:** Caso de uso `CrearProducto`.

---

## Dominio: Categorías

### P-018 — Producto sin categoría
- **Estado:** `resolved`
- **Decisión:** `ProductoEntity.categoria` es nullable. Un producto puede existir sin categoría asignada.
- **Razón:** No bloquear migración del catálogo actual desde los cuadernos.

### P-019 — Eliminación de categoría con productos asociados
- **Estado:** `pending`
- **Pregunta:** Si la dueña desactiva una categoría, ¿qué pasa con los productos que la tienen asignada? ¿Quedan huérfanos, se reasignan, se bloquea el desactivado?
- **Bloquea:** Caso de uso `DesactivarCategoria`.

---

## Seguridad y Multi-tenant

### P-020 — Aislamiento de datos por sucursal
- **Estado:** `pending`
- **Contexto:** Las vendedoras solo ven datos de su sucursal; la dueña ve todo.
- **Pregunta:** ¿El filtro por `sucursal_id` se aplica vía interceptor JPA (Hibernate filters), o se valida explícitamente en cada caso de uso? La primera es más segura pero menos visible.
- **Bloquea:** Estrategia de seguridad transversal.

### P-021 — Reset de contraseña
- **Estado:** `pending`
- **Pregunta:** ¿Cómo se resetea la contraseña de una vendedora? ¿Solo la dueña, autoservicio por email, link temporal?
- **Bloquea:** Endpoints de gestión de usuarios.

---

## Auditoría

### P-022 — Quién modificó qué
- **Estado:** `pending`
- **Contexto:** Hoy `AuditableEntity` tiene `createdAt` y `updatedAt`, pero no `createdBy` ni `updatedBy`.
- **Pregunta:** ¿La dueña necesita rastrear qué usuaria modificó cada registro? En operaciones sensibles (precios, stock, gastos) probablemente sí.
- **Bloquea:** Posible extensión de `AuditableEntity` con campos de usuario + integración con Spring Data Auditing.

---

## Cómo trabajar este documento

1. Cuando se resuelva un ítem con el cliente, cambiar estado a `resolved` y agregar la decisión tomada bajo `**Decisión:**`.
2. Si un ítem se posterga sin definición, marcarlo `deferred` con la razón.
3. Cualquier ambigüedad nueva detectada durante la implementación se agrega aquí con un ID incremental.
4. Antes de implementar una feature que dependa de un ítem `pending`, **detener y preguntar** (regla #4 de copilot-instructions).
