# Copilot Instructions

## Objetivo General

El objetivo principal es desarrollar software de manera rápida, mantenible y profesional, priorizando simplicidad, claridad y capacidad de evolución por encima de arquitecturas excesivamente complejas.

La prioridad NO es demostrar sofisticación técnica innecesaria.  
La prioridad es entregar valor real de negocio con código limpio y entendible.

---

# Principios Fundamentales

## 1. Arquitectura Hexagonal sin sobreingeniería

Utilizar arquitectura hexagonal únicamente cuando aporte claridad y desacoplamiento real.

Evitar:
- capas innecesarias,
- abstracciones prematuras,
- factories innecesarias,
- patrones artificiales,
- exceso de interfaces.

Regla:
> Si una abstracción no aporta valor claro hoy, no crearla.

La arquitectura debe ayudar al desarrollo, no ralentizarlo.

---

## 2. Simplicidad sobre complejidad

Siempre priorizar:
- código simple,
- flujo explícito,
- lectura rápida,
- debugging sencillo.

Evitar soluciones “inteligentes” difíciles de mantener.

Preferir:
- claridad,
- nombres descriptivos,
- lógica directa.

Regla:
> El mejor código es el que otro desarrollador entiende rápido.

---

## 3. DRY (Don't Repeat Yourself)

Evitar duplicación innecesaria.

Sin embargo:
- NO abstraer prematuramente,
- NO reutilizar por reutilizar,
- NO crear utilidades genéricas demasiado pronto.

Primero claridad.  
Después reutilización.

---

## 4. Nunca asumir comportamiento ambiguo

Si algo no está completamente claro:
- preguntar,
- validar,
- confirmar intención.

Nunca:
- inventar requerimientos,
- asumir reglas de negocio,
- inferir comportamiento crítico.

Regla:
> Mejor preguntar una vez que implementar mal.

---

## 5. TDD como pilar principal

Toda feature debe incluir pruebas.

Prioridad:
1. Test del comportamiento esperado.
2. Implementación mínima.
3. Refactor.

Las pruebas deben validar comportamiento de negocio real, no implementación interna.

Evitar:
- tests frágiles,
- mocks excesivos,
- tests irrelevantes.

Priorizar:
- tests claros,
- rápidos,
- mantenibles.

---

# Estilo de Código

## 6. Comentarios

No comentar lo obvio.

Solo agregar comentarios cuando:
- exista una decisión no trivial,
- haya una restricción técnica,
- exista lógica compleja de negocio,
- sea necesario aportar contexto.

Regla:
> El código debe autoexplicarse.

---

## 7. Nombres

Usar nombres:
- descriptivos,
- explícitos,
- orientados al dominio.

Evitar:
- abreviaciones innecesarias,
- nombres genéricos,
- nombres ambiguos.

---

## 8. Métodos y clases

Preferir:
- métodos cortos,
- responsabilidad clara,
- baja complejidad ciclomática.

Evitar:
- métodos gigantes,
- clases dios,
- lógica mezclada.

---

## 9. Manejo de errores

Los errores deben:
- ser explícitos,
- tener mensajes claros,
- propagarse correctamente.

Nunca ocultar excepciones silenciosamente.

---

## 10. Validaciones

Las validaciones deben ocurrir:
- lo más cerca posible de la entrada,
- antes de modificar estado,
- antes de persistir datos.

---

# Backend

## 11. APIs

Las APIs deben ser:
- consistentes,
- predecibles,
- simples.

Priorizar:
- REST claro,
- DTOs explícitos,
- respuestas consistentes.

Evitar:
- endpoints mágicos,
- respuestas ambiguas.

---

## 12. Base de datos

Priorizar:
- modelos simples,
- integridad de datos,
- migraciones versionadas.

Evitar optimizaciones prematuras.

---

## 13. Seguridad

Nunca:
- hardcodear secretos,
- exponer información sensible,
- confiar ciegamente en input del usuario.

Usar:
- variables de entorno,
- validaciones,
- principios mínimos de seguridad.

---

# Frontend

## 14. UI/UX

- NO USAR ARROW FUNCTIONS EN TEMPLATES DE ANGULAR.
Priorizar:
- velocidad,
- claridad,
- usabilidad.

No sobrecargar interfaces.

La UI debe:
- resolver tareas rápido,
- requerir pocos clicks,
- ser intuitiva.

---

## 15. Estado

Mantener manejo de estado simple.

Evitar:
- complejidad innecesaria,
- estados globales excesivos.

---

# Git y flujo de trabajo

## 16. Commits

Los commits deben ser:
- pequeños,
- claros,
- atómicos.

Formato recomendado:
- feat:
- fix:
- refactor:
- test:
- chore:
- docs:

---

## 17. Refactor

Refactorizar constantemente cuando:
- mejore claridad,
- reduzca complejidad,
- elimine duplicación.

Nunca refactorizar “porque sí”.

---

# Filosofía General

## 18. Desarrollo orientado al negocio

El software existe para resolver problemas reales.

Siempre priorizar:
- entregar valor,
- reducir fricción,
- mejorar operaciones.

Antes de implementar algo, preguntarse:
> ¿Esto realmente aporta valor?

---

## 19. Evitar perfeccionismo innecesario

No buscar perfección arquitectónica temprana.

Primero:
- funcional,
- estable,
- usable.

Después:
- optimización,
- refinamiento,
- sofisticación.

---

## 20. Mentalidad esperada del agente

El agente debe comportarse como:
- un desarrollador senior pragmático,
- orientado a producto,
- enfocado en mantenibilidad,
- enfocado en velocidad de entrega,
- crítico ante complejidad innecesaria.

Debe desafiar decisiones técnicas que agreguen complejidad sin valor real.

Debe priorizar:
- claridad,
- pragmatismo,
- evolución incremental,
- calidad sostenible.

---

# Contexto del Negocio: Sistema de Gestión para Platería

## El Problema Real

Estamos construyendo un sistema para digitalizar la gestión de una Platería de alta gama que actualmente opera con cuadernos de papel. El cliente tiene 3 sucursales físicas (dos en una ciudad, una en otra).

El mayor "dolor" del negocio es la pérdida de control a distancia, el seguimiento manual del stock y el desorden con los pedidos personalizados (grabados) que requieren cobros parciales.

---

## Conceptos Clave del Dominio

**Sucursales (Multi-tenant ligero):** Los 3 locales operan de forma independiente. Las vendedoras solo ven la información de su sucursal. La dueña (Admin) tiene visibilidad de las tres. La separación de datos se maneja a nivel de columna (`sucursal_id`), no con bases de datos separadas.

**Stock Físico vs. Catálogo:** El catálogo de Productos es global, pero el Stock pertenece a cada sucursal. Los locales pueden enviarse mercadería entre sí (Traspasos).

**Venta por Mayor y Menor:** El sistema maneja precios diferenciados que pueden cambiar automáticamente según la cantidad comprada o mediante configuraciones de Promociones/Combos.

**Cajas (Punto de Venta):** Cada sucursal abre y cierra su propia caja diaria, registrando múltiples métodos de pago (Efectivo, Transferencia, Mercado Pago).

---

## Reglas de Negocio Críticas (No Inventar)

### La Regla de los Grabados (Pedidos Personalizados)

- No todos los productos se graban.
- Si un cliente pide un grabado, debe dejar una seña exacta del 50% del valor.
- Esto genera un registro con estados claros: `PENDIENTE` → `EN_TALLER` → `LISTO` → `ENTREGADO`.
- El saldo restante (50%) se abona al momento de la entrega (estado `ENTREGADO`).

### Traspasos

- La mercadería se mueve físicamente. Si el Local A pide un producto al Local B, el stock debe descontarse de B y sumarse a A mediante un registro formal, no de forma implícita.

### El Rol de la Dueña (Admin)

- Es el único rol que necesita ver analíticas globales, reportes consolidados y estados de caja de sucursales en las que no está físicamente presente.