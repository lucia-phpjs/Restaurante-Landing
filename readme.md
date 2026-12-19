# Fuego & Oliva — Landing Page de Restaurante

Landing page responsive diseñada para un restaurante ficticio, enfocada en la conversión directa de clientes: carta digital interactiva, carrito de pedidos con `localStorage` y sistema de reservas validado, ambos integrados directamente con WhatsApp.

> **Demo en vivo:** [https://lucia-phpjs.github.io/Restaurante-Landing/](https://lucia-phpjs.github.io/Restaurante-Landing/)

## Características principales

### 1. Carta digital filtrable
- Filtrado dinámico por categorías (`Todo`, `Promos`, `Entradas`, `Platos`, `Postres`, `Bebidas`).
- Diseño en grid responsive adaptado a escritorio, tablet y telefono.

### 2. Carrito de pedidos conectado a WhatsApp
- Botón flotante con contador en tiempo real y panel lateral desplegable (*drawer*).
- Agregar, sumar y restar unidades con cálculo automático del total en formato local (`es-AR`).
- Persistencia del pedido en `localStorage` para no perderlo al recargar la página.
- Selección de modalidad: **Retiro en el local** o **Envío a domicilio** (habilita campo de dirección).
- Generación automática de mensaje pre-armado listo para enviar por WhatsApp.

### 3. Sistema de reservas con lógica de negocio
Para proteger la operación diaria del restaurante frente a errores o mal uso, se implementaron las siguientes validaciones en el cliente:
- **Rango de fechas:** bloquea fechas pasadas y limita reservas hasta un máximo de **2 meses**.
- **Anticipación mínima:** si el cliente elige la fecha de hoy, deshabilita los horarios ya pasados o con menos de **60 minutos** de margen.
- **Días cerrados:** impide agendar en días no laborables (configurado para lunes cerrados).
- **Límite de reservas:** tope de **2 reservas** registradas por dispositivo (`localStorage`) para evitar saturación o bloqueos accidentales.
- **Control anti-spam (*cooldown*):** espera de **30 segundos** entre envíos consecutivos tanto en reservas como en pedidos.
- **Tope para el carrito:** máximo de **15 unidades** por plato y validación de longitud (`6` a `150` caracteres) en la dirección de envío.

## Nota sobre seguridad
Las validaciones implementadas en JavaScript y `localStorage` mejoran la experiencia de usuario y frenan errores comunes, pero **no reemplazan la seguridad de un backend**: cualquier restricción crítica (precios, stock o cupos reales) debe validarse del lado del servidor antes de confirmar operaciones en un entorno de producción. En otras palabras, en este flujo, el dueño conserva el control final al confirmar cada reserva o pedido por WhatsApp.

## Estructura del proyecto

```text
restaurante-landing/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── style.css
├── js/
│   └── script.js
└── img/

## Sobre la identidad visual

### Elección de imágenes
Todas las imágenes utilizadas en este proyecto son de uso gratuito, obtenidas de [Unsplash](https://unsplash.com/).

### Paleta de colores y fuentes
La paleta de colores se definió en función de la imagen de portada, seleccionando tonos que armonicen con ella (`#2d3334` oscuro, `#93211b` rojo y `#eca20c` dorado). Además, se eligieron fuentes claras y modernas para lograr una estética minimalista y legible.
