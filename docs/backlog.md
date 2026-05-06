# Backlog — Platería Management System

> Backlog vivo del proyecto. Las features se priorizan por **valor de negocio entregado** (eliminar dolor real de la dueña), no por sofisticación técnica.
>
> **Estado de cada story:** `todo` · `in-progress` · `done` · `blocked` (referencia un ítem `pending` en [decisiones-pendientes.md](./decisiones-pendientes.md)).
>
> **Convención:** las stories que dependen de una decisión de negocio sin resolver se marcan `blocked` y enlazan al ID `P-XXX` correspondiente. **No se implementan hasta destrabarse con la dueña.**

---

## Mapa de Fases

| Fase | Objetivo | Resultado tangible para el cliente |
|---|---|---|
| **0** | Cimientos técnicos | Repo, CI, BD, deploy local funcional |
| **1** | Catálogo y multi-tenant | Login + ABM productos + stock por sucursal |
| **2** | Motor de ventas | Caja, gastos, POS básico, arqueo |
| **3** | Corazón del negocio | Grabados (50% seña), traspasos, promos |
| **4** | Escalabilidad y datos | Dashboard dueña, alertas, WhatsApp |
| **5** | Operación avanzada | Facturación AFIP, clientes VIP, devoluciones |

---

# FASE 0 — Cimientos Técnicos

> **Objetivo:** dejar el proyecto listo para iterar rápido. Sin esto, cada feature después cuesta el doble.

## Epic 0.1 — Infraestructura de Desarrollo

- **Story 0.1.1** — `done` — Setup Spring Boot 4 + Java 25 + Maven.
- **Story 0.1.2** — `todo` — Docker Compose con PostgreSQL para desarrollo local. Un comando levanta todo (`docker compose up`).
- **Story 0.1.3** — `todo` — Configurar **Flyway** para migraciones versionadas. Toda creación/cambio de tabla pasa por un script `V__nombre.sql`. **No usar `ddl-auto: update` en ningún ambiente.**
- **Story 0.1.4** — `todo` — Variables de entorno externalizadas (`application.yaml` lee de env). Nada de credenciales en el repo.
- **Story 0.1.5** — `todo` — Configurar perfiles `dev`, `test`, `prod` con sus propios YAML.

## Epic 0.2 — Calidad y CI

- **Story 0.2.1** — `todo` — GitHub Actions: build + tests en cada PR.
- **Story 0.2.2** — `todo` — Configurar **Testcontainers** para tests de integración con PostgreSQL real (no H2). Garantiza que los tests reflejen el comportamiento real de la BD.
- **Story 0.2.3** — `todo` — Cobertura mínima de tests configurada (sin obsesionarse con %; foco en flujos críticos).
- **Story 0.2.4** — `todo` — Linter / formatter (ej: Spotless o google-java-format) en pre-commit y CI.

## Epic 0.3 — Capa de Aplicación Base

- **Story 0.3.1** — `todo` — **Manejador global de excepciones** (`@RestControllerAdvice`) con respuestas consistentes: `BusinessException`, `NotFoundException`, `ValidationException` → JSON predecible.
- **Story 0.3.2** — `todo` — Estructura base de paquetes hexagonal pragmática: `domain`, `application` (casos de uso), `infrastructure` (persistence, web, security). **Sin abstracciones prematuras.**
- **Story 0.3.3** — `todo` — Logging estructurado (JSON en prod, legible en dev). Correlation ID por request para trazabilidad.

---

# FASE 1 — Catálogo y Multi-tenant

> **Objetivo:** la dueña carga el catálogo, las vendedoras se loguean y ven solo lo de su sucursal.

## Epic 1.1 — Persistencia de Entidades JPA

- **Story 1.1.1** — `done` — Entidades base + enums (Sucursal, Usuario, Producto, Stock, Caja, Categoria).
- **Story 1.1.2** — `done` — Entidades transaccionales (Venta, VentaDetalle, PedidoPersonalizado).
- **Story 1.1.3** — `done` — Entidades de soporte (Traspaso, Promocion, Combo+ComboProducto, Gasto).
- **Story 1.1.4** — `todo` — Migración Flyway inicial (`V1__schema_inicial.sql`) que refleje el modelo actual. **Generada manualmente, no por Hibernate.**
- **Story 1.1.5** — `todo` — Seed data para entorno dev: 3 sucursales reales, 1 admin, 1 vendedora por sucursal, 5 categorías base, 10 productos de ejemplo.

## Epic 1.2 — Autenticación y Multi-tenant

- **Story 1.2.1** — `todo` — Login con username/password → JWT. Password hasheado con BCrypt.
- **Story 1.2.2** — `todo` — JWT incluye `sucursal_id` y `rol`. Spring Security expone un `SecurityContext` con esa info.
- **Story 1.2.3** — `todo` — **Filtro multi-tenant transversal:** todo query a entidades con `sucursal_id` se filtra automáticamente por la sucursal del usuario logueado, salvo rol `ADMIN`. → `blocked` por **P-020** (estrategia: Hibernate Filter vs validación explícita).
- **Story 1.2.4** — `todo` — Test de seguridad end-to-end: VENDEDOR de Sucursal A no puede leer/escribir datos de Sucursal B (devuelve 403/404).
- **Story 1.2.5** — `todo` — Cambio de contraseña por la propia usuaria. → `blocked` parcial por **P-021** (reset por olvido).

## Epic 1.3 — ABM Catálogo

- **Story 1.3.1** — `todo` — CRUD de Categorías (solo Admin). Desactivar en vez de eliminar. → `blocked` por **P-019** (qué pasa con productos huérfanos).
- **Story 1.3.2** — `todo` — CRUD de Productos (solo Admin): nombre, descripción, precioBase, esPersonalizable, categoría opcional.
- **Story 1.3.3** — `todo` — Soft delete: marcar producto como `activo=false` en vez de eliminar. Productos inactivos no aparecen en POS pero sí en historial.
- **Story 1.3.4** — `todo` — Definir si existe `precioMayor` o se calcula como % sobre `precioBase`. → `blocked` por **P-005**.

## Epic 1.4 — Stock por Sucursal

- **Story 1.4.1** — `todo` — Caso de uso `IngresarStockInicial`: la vendedora carga cantidades para productos de su sucursal.
- **Story 1.4.2** — `todo` — Test de dominio: stock no puede ser negativo nunca (excepto si **P-015** se resuelve permitiéndolo).
- **Story 1.4.3** — `todo` — Definir si se autocrea `StockEntity(cantidad=0)` para las 3 sucursales al crear un producto. → `blocked` por **P-017**.
- **Story 1.4.4** — `todo` — Configurar `puntoPedido` por sucursal/producto desde la UI.
- **Story 1.4.5** — `todo` — Vista "Stock por sucursal" para vendedoras (su sucursal) y dueña (todas).

---

# FASE 2 — Motor de Ventas

> **Objetivo:** las sucursales empiezan a registrar plata real. Reemplaza el cuaderno de caja.

## Epic 2.1 — Caja Diaria

- **Story 2.1.1** — `todo` — Caso de uso `AbrirCaja`: vendedora declara `montoInicial`. → `blocked` por **P-012** (¿una sola caja abierta por sucursal o múltiples?).
- **Story 2.1.2** — `todo` — Validación: no se pueden registrar ventas ni gastos sin una caja `ABIERTA` para la sucursal actual.
- **Story 2.1.3** — `todo` — Caso de uso `CerrarCaja`: declara `montoFinal`. Sistema calcula esperado = `montoInicial + ventasEfectivo - gastos`. → `blocked` por **P-013** (cierre con diferencia: bloquear o registrar faltante).
- **Story 2.1.4** — `todo` — Endpoint para que la dueña vea el estado de caja de cualquier sucursal en tiempo real.
- **Story 2.1.5** — `todo` — Reporte de cierre de caja: PDF/JSON con detalle de ventas, gastos, totales por método de pago.

## Epic 2.2 — Gastos Operativos

- **Story 2.2.1** — `todo` — CRUD básico de gastos: descripción, monto, categoría (`LIMPIEZA/REPARACIONES/REPARTIDOR/OTROS`), vinculado a caja+usuario actual.
- **Story 2.2.2** — `todo` — Restricción: solo se puede registrar gasto contra la caja abierta de la sucursal del usuario logueado.
- **Story 2.2.3** — `todo` — Listado de gastos del día filtrable por categoría (para arqueo).

## Epic 2.3 — Punto de Venta (POS)

- **Story 2.3.1** — `todo` — Buscador rápido de productos en el POS (por nombre y código). Performance importa: la vendedora no espera.
- **Story 2.3.2** — `todo` — Carrito en memoria del front: agregar/quitar items, modificar cantidades.
- **Story 2.3.3** — `todo` — Validación de stock al agregar al carrito (no permite exceder stock disponible). Ver **P-015**.
- **Story 2.3.4** — `todo` — Selección de método de pago (`EFECTIVO/TRANSFERENCIA/MERCADO_PAGO`).
- **Story 2.3.5** — `todo` — Caso de uso `RegistrarVenta` (transaccional): crea Venta+VentaDetalle, descuenta Stock, todo en una sola transacción atómica.
- **Story 2.3.6** — `todo` — Determinación automática de `tipoVenta` (MENOR/MAYOR) según cantidad. → `blocked` por **P-004** (umbral).
- **Story 2.3.7** — `todo` — Comprobante imprimible/descargable post-venta (ticket simple, sin AFIP aún).

## Epic 2.4 — Anulación / Devolución de Ventas

> **Faltaba en el backlog original.** Es crítico: las vendedoras se equivocan, los clientes devuelven. No tener esto fuerza a "borrar" registros, rompiendo trazabilidad.

- **Story 2.4.1** — `todo` — Anulación de venta del día (mismo turno, misma caja). Reversión total con devolución de stock. Solo Admin o supervisor.
- **Story 2.4.2** — `todo` — Devolución parcial: cliente devuelve uno de varios items. Stock se reincorpora; movimiento queda asentado en caja como "egreso por devolución".
- **Story 2.4.3** — `todo` — Bitácora: toda anulación/devolución registra usuario, fecha, motivo (texto libre obligatorio).

---

# FASE 3 — Corazón del Negocio

> **Objetivo:** eliminar definitivamente los cuadernos de grabados y automatizar precios. Acá está el dolor más grande del cliente.

## Epic 3.1 — Pedidos Personalizados (Grabados) 📍 PRIORIDAD MÁXIMA

- **Story 3.1.1** — `todo` — **Regla de dominio:** `PedidoPersonalizado` con `montoSena < montoTotal * 0.5` lanza `BusinessException("La seña debe ser al menos el 50%")`. Test unitario puro, sin BD.
- **Story 3.1.2** — `todo` — Caso de uso `RegistrarPedidoPersonalizado`: crea pedido en estado `PENDIENTE` + crea `VentaEntity` por el monto de la seña en la caja del día (vinculada al pedido vía `pedido_personalizado_id`).
- **Story 3.1.3** — `todo` — Validación: solo productos con `esPersonalizable = true` aceptan grabado.
- **Story 3.1.4** — `todo` — Transiciones de estado válidas: `PENDIENTE → EN_TALLER → LISTO → ENTREGADO`. Cualquier otra combinación lanza excepción.
- **Story 3.1.5** — `todo` — Caso de uso `EntregarPedido`: marca como `ENTREGADO` + crea segunda `VentaEntity` por el saldo restante en la caja del día. **Si el pedido no tenía stock reservado, descontar acá.** (Pendiente decidir el momento del descuento; ver nota.)
- **Story 3.1.6** — `todo` — Manejo de cancelación. → `blocked` por **P-006** (qué pasa con la seña).
- **Story 3.1.7** — `todo` — Edición de descripción de grabado en estado `EN_TALLER`. → `blocked` por **P-007**.
- **Story 3.1.8** — `todo` — Vista Kanban (frontend) con columnas: Pendiente / En Taller / Listo / Entregado (últimos 7 días). Filtrable por sucursal.
- **Story 3.1.9** — `todo` — Alertas de pedidos con `fechaPrometida` vencida y estado ≠ `ENTREGADO`. → `blocked` por **P-008**.

## Epic 3.2 — Traspasos entre Sucursales

- **Story 3.2.1** — `todo` — Caso de uso `EnviarTraspaso` (sucursal origen): valida stock disponible, descuenta stock origen, crea `TraspasoEntity` en `EN_CAMINO`.
- **Story 3.2.2** — `todo` — Caso de uso `RecibirTraspaso` (sucursal destino): suma stock destino, marca `RECIBIDO`, completa `usuarioReceptor` y `fechaRecepcion`.
- **Story 3.2.3** — `todo` — Caso de uso `CancelarTraspaso`: solo si está `EN_CAMINO`. Reintegra stock al origen.
- **Story 3.2.4** — `todo` — Manejo de discrepancias (envió 5, recibió 4). → `blocked` por **P-009**.
- **Story 3.2.5** — `todo` — Restricción de quién puede aceptar recepción. → `blocked` por **P-010**.
- **Story 3.2.6** — `todo` — Vista de traspasos pendientes para cada sucursal destino.
- **Story 3.2.7** — `todo` — Reporte de stock "en tránsito" para la dueña. → `blocked` por **P-011**.

## Epic 3.3 — Motor de Descuentos (Promos y Combos)

- **Story 3.3.1** — `todo` — CRUD de Promociones (Admin): nombre, %, fechas, alcances (productos / categorías / sucursales).
- **Story 3.3.2** — `todo` — CRUD de Combos (Admin): nombre, productos+cantidades, precio combo.
- **Story 3.3.3** — `todo` — Servicio `CalcularPrecioCarrito`: dado un carrito, aplica combos primero, luego promos. → `blocked` por **P-002** (Combo vs Promo) y **P-001** (concurrencia entre promos).
- **Story 3.3.4** — `todo` — Validación de tope máximo de descuento. → `blocked` por **P-003**.
- **Story 3.3.5** — `todo` — Visualización en POS: la vendedora ve qué descuento se aplicó y por qué (transparencia).

---

# FASE 4 — Inteligencia y Automatización

> **Objetivo:** la dueña controla desde el celular. El sistema empuja información en vez de esperar a que la pidan.

## Epic 4.1 — Dashboard Directivo (Admin)

- **Story 4.1.1** — `todo` — Resumen del día: ventas totales por sucursal, ticket promedio, métodos de pago.
- **Story 4.1.2** — `todo` — Comparativo entre sucursales (gráfico de barras, último mes).
- **Story 4.1.3** — `todo` — Top 10 productos más vendidos (filtrable por período y sucursal).
- **Story 4.1.4** — `todo` — Estado consolidado de cajas (cuáles están abiertas, montos del día).
- **Story 4.1.5** — `todo` — Pedidos personalizados activos: cuántos en cada estado, cuántos vencidos.

## Epic 4.2 — Alertas y Notificaciones

- **Story 4.2.1** — `todo` — Alerta interna (badge en dashboard) cuando `cantidad <= puntoPedido`. → `blocked` por **P-016**.
- **Story 4.2.2** — `todo` — Sugerencia automática de traspaso: "El producto X está bajo en Centro pero hay 8 unidades en Norte". (Nice to have)
- **Story 4.2.3** — `todo` — Notificación WhatsApp al cliente cuando pedido pasa a `LISTO`. Requiere proveedor (Twilio / WhatsApp Cloud API).
- **Story 4.2.4** — `todo` — Notificación interna a la dueña cuando se cierra una caja con diferencia. Depende de **P-013**.

## Epic 4.3 — Auditoría Avanzada

- **Story 4.3.1** — `todo` — Extender `AuditableEntity` con `createdBy` / `updatedBy` vía Spring Data JPA Auditing. → `blocked` por **P-022**.
- **Story 4.3.2** — `todo` — Bitácora de cambios sensibles (precios de productos, anulaciones de venta, modificaciones de stock manual). Tabla append-only.
- **Story 4.3.3** — `todo` — Reporte "Quién hizo qué" filtrable por usuario/fecha (solo Admin).

---

# FASE 5 — Operación Avanzada

> **Objetivo:** features que aportan valor real pero no son críticas para arrancar. Se priorizan según feedback del primer ciclo.

## Epic 5.1 — Facturación AFIP (Argentina)

> **Faltaba en el backlog original.** En Argentina, sin facturación electrónica el sistema queda incompleto para uso real comercial.

- **Story 5.1.1** — `todo` — Investigar/integrar **AFIP WSFE** (Web Service Facturación Electrónica). Definir: ¿Monotributo? ¿Responsable Inscripto? ¿Consumidor Final por defecto?
- **Story 5.1.2** — `todo` — Tipo de comprobante por venta: Factura A / B / C / Ticket Fiscal según receptor.
- **Story 5.1.3** — `todo` — Manejo de CAE (Código de Autorización Electrónica) en `VentaEntity`.
- **Story 5.1.4** — `todo` — Reimpresión / reenvío por email al cliente.
- **Story 5.1.5** — `todo` — Modo offline: si AFIP no responde, encolar y reintentar.

## Epic 5.2 — Pago Mixto (Split Payment)

- **Story 5.2.1** — `todo` — Refactor: `VentaEntity.metodoPago` único → entidad `PagoVenta` (1..N por venta). → `blocked` por **P-014** (decisión del cliente sobre si lo necesita).

## Epic 5.3 — Clientes y Fidelización

- **Story 5.3.1** — `todo` — Entidad `Cliente` opcional (DNI, nombre, contacto). Asociar a venta cuando aplique.
- **Story 5.3.2** — `todo` — Histórico de compras por cliente.
- **Story 5.3.3** — `todo` — Programa de fidelización: descuentos automáticos por frecuencia/monto acumulado. (Definir reglas con la dueña antes.)
- **Story 5.3.4** — `todo` — Cumpleaños del mes: lista para que la vendedora ofrezca algo especial.

## Epic 5.4 — Importación Inicial desde Cuadernos

> **Faltaba en el backlog original.** El cliente arranca con datos en papel; necesita una vía para no cargar 1000 productos a mano.

- **Story 5.4.1** — `todo` — Importador desde CSV/Excel: catálogo de productos.
- **Story 5.4.2** — `todo` — Importador de stock inicial por sucursal.
- **Story 5.4.3** — `todo` — Validación previa con reporte de errores antes de persistir.

## Epic 5.5 — Mobile / Acceso Remoto

- **Story 5.5.1** — `todo` — UI responsive: dashboard de la dueña funciona bien en celular.
- **Story 5.5.2** — `todo` — Evaluar PWA vs app nativa (probablemente PWA es suficiente).

---

# Operación y Mantenimiento (Transversal a todas las fases)

## Epic Ops.1 — Backups y Recuperación

- **Story Ops.1.1** — `todo` — Backup automático diario de PostgreSQL.
- **Story Ops.1.2** — `todo` — Procedimiento documentado de restore.
- **Story Ops.1.3** — `todo` — Retención: 30 días diarios, 12 meses mensuales.

## Epic Ops.2 — Monitoreo

- **Story Ops.2.1** — `todo` — Healthcheck endpoint (`/actuator/health`) expuesto.
- **Story Ops.2.2** — `todo` — Logs centralizados (mínimo: archivo rotado por día; ideal: stack ELK o similar liviano).
- **Story Ops.2.3** — `todo` — Alerta si la API cae (uptime monitor externo).

## Epic Ops.3 — Onboarding del Cliente

- **Story Ops.3.1** — `todo` — Manual breve para vendedoras (3-5 páginas con screenshots).
- **Story Ops.3.2** — `todo` — Capacitación inicial presencial / video.
- **Story Ops.3.3** — `todo` — Canal de soporte definido (WhatsApp, email).

---

# Roadmap Sugerido (Iteraciones)

> Cada iteración = entregable usable. Nunca soltar al cliente con un sistema "casi listo".

| Iteración | Fases | Entrega tangible |
|---|---|---|
| **Sprint 0** | Fase 0 + Story 1.1.4 + 1.1.5 | Repo, CI, BD migrada con datos seed. Demo: levantar el sistema con un comando. |
| **Sprint 1** | Epic 1.2 + 1.3 | Login funcionando, dueña carga catálogo. Demo: dueña ve productos, vendedora se loguea. |
| **Sprint 2** | Epic 1.4 + 2.1 + 2.2 | Stock + Caja + Gastos. Demo: vendedora abre caja, ingresa stock, registra gasto, cierra caja. |
| **Sprint 3** | Epic 2.3 + 2.4 | POS funcionando. Demo: venta completa con descuento de stock + anulación. |
| **Sprint 4** | Epic 3.1 (grabados) | **El gran dolor resuelto.** Demo: pedido con seña, transición de estados, entrega con saldo. |
| **Sprint 5** | Epic 3.2 (traspasos) | Mercadería entre sucursales sin perderse. |
| **Sprint 6** | Epic 3.3 (descuentos) | Promos y combos automáticos. |
| **Sprint 7+** | Fase 4 (dashboard, alertas, WhatsApp) | La dueña controla desde el celular. |
| **Backlog** | Fase 5 + Ops | Según feedback real del cliente. |

---

# Reglas para Mantener este Backlog

1. **No se implementa una story `blocked` sin destrabar primero el `P-XXX` correspondiente** (regla #4 de copilot-instructions).
2. **No se agregan stories "porque suena lindo".** Cada story debe responder a "¿qué dolor real elimina o qué valor mide?".
3. **Las stories deben ser pequeñas:** si una story toma más de 2-3 días, se subdivide.
4. **Cada story tiene tests definidos antes de implementarse** (TDD, regla #5).
5. **Cuando se completa una story, se marca `done`** y se actualiza el roadmap si cambió el orden.
6. **Cualquier ambigüedad nueva → al [decisiones-pendientes.md](./decisiones-pendientes.md), no se inventa la respuesta.**
