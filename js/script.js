// =========================================
// CONFIGURACIÓN GENERAL
// =========================================
const TELEFONO_WHATSAPP = "5492230000000"; // Acá se reemplaza por el número real sin "+" ni espacios

// =========================================
// FILTRO DEL MENÚ POR CATEGORÍA
// =========================================
const botonesCategoria = document.querySelectorAll(".menu-categorias .categoria");
const platos = document.querySelectorAll(".menu-platos .plato-comida");

botonesCategoria.forEach((boton) => {
  boton.addEventListener("click", () => {
    const categoriaSeleccionada = boton.dataset.categoria;

    // Actualizar clase activa en los botones
    botonesCategoria.forEach((b) => b.classList.remove("activa"));
    boton.classList.add("activa");

    // Mostrar u ocultar platos según la categoría
    platos.forEach((plato) => {
      const categoriaPlato = plato.dataset.categoria;
      const coincide =
        categoriaSeleccionada === "todos" ||
        categoriaPlato === categoriaSeleccionada;

      plato.style.display = coincide ? "" : "none";
    });
  });
});

// =========================================
// 2. VALIDACIÓN Y RESERVA POR WHATSAPP
// =========================================
const formReserva = document.getElementById("form-reserva");
const inputFecha = document.getElementById("fecha");
const selectHora = document.getElementById("hora");

const MAX_RESERVAS = 2;
const KEY_RESERVAS = "fuego_y_oliva_reservas";
const COOLDOWN_MS = 30 * 1000; // 30 segundos entre envíos
const DIAS_CERRADOS = [1]; // 0 = Domingo, 1 = Lunes, ... 6 = Sábado (ejemplo: cierra lunes)

let ultimaReservaTs = 0;

function formatearFechaISO(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Configurar fecha mínima (hoy) y máxima (+2 meses)
const hoy = new Date();
const fechaMax = new Date();
fechaMax.setMonth(fechaMax.getMonth() + 2);

if (inputFecha) {
  inputFecha.min = formatearFechaISO(hoy);
  inputFecha.max = formatearFechaISO(fechaMax);
}

// Verificar si la fecha cae en un día cerrado (usando hora local para evitar desfase UTC)
function esDiaCerrado(fechaISO) {
  if (!fechaISO) return false;
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const fechaObj = new Date(anio, mes - 1, dia);
  return DIAS_CERRADOS.includes(fechaObj.getDay());
}

// Filtrar horarios que ya pasaron si el cliente elige la fecha de hoy
function actualizarHorariosDisponibles() {
  if (!inputFecha || !selectHora) return;

  if (esDiaCerrado(inputFecha.value)) {
    alert("Los lunes permanecemos cerrados. Por favor elegí otro día.");
    inputFecha.value = "";
    return;
  }

  const esHoy = inputFecha.value === formatearFechaISO(new Date());
  const ahora = new Date();
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();

  Array.from(selectHora.options).forEach((opcion) => {
    if (!opcion.value) return;

    if (!esHoy) {
      opcion.disabled = false;
      return;
    }

    const [hh, mm] = opcion.value.split(":").map(Number);
    const minutosOpcion = hh * 60 + mm;

    // Pide al menos 60 minutos de anticipación
    opcion.disabled = minutosOpcion < minutosActuales + 60;
  });

  if (selectHora.selectedOptions[0]?.disabled) {
    selectHora.value = "";
  }
}

inputFecha?.addEventListener("change", actualizarHorariosDisponibles);

if (formReserva) {
  formReserva.addEventListener("submit", (e) => {
    e.preventDefault();

    const ahoraTs = Date.now();
    if (ahoraTs - ultimaReservaTs < COOLDOWN_MS) {
      const segundos = Math.ceil((COOLDOWN_MS - (ahoraTs - ultimaReservaTs)) / 1000);
      alert(`Por favor esperá ${segundos} segundos antes de enviar otra reserva.`);
      return;
    }

    const fecha = inputFecha.value;
    const hora = selectHora.value;
    const personas = document.getElementById("personas").value;

    if (!fecha || !hora || !personas) {
      alert("Por favor completá el día, el horario y la cantidad de personas.");
      return;
    }

    if (esDiaCerrado(fecha)) {
      alert("Los lunes permanecemos cerrados. Por favor elegí otro día.");
      return;
    }

    // Validar rango de fechas (hoy hasta +2 meses)
    const minStr = formatearFechaISO(new Date());
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 2);
    const maxStr = formatearFechaISO(maxDate);

    if (fecha < minStr || fecha > maxStr) {
      alert("Solo se aceptan reservas desde hoy hasta dentro de 2 meses.");
      return;
    }

    // Validar máximo de 2 reservas guardadas en el navegador
    const reservasPrevias = JSON.parse(localStorage.getItem(KEY_RESERVAS)) || [];
    if (reservasPrevias.length >= MAX_RESERVAS) {
      alert("Ya alcanzaste el máximo de 2 reservas realizadas desde este dispositivo. Para cambios o reservas grupales, escribinos directo por WhatsApp.");
      return;
    }

    // Registrar la reserva y activar cooldown
    reservasPrevias.push({ fecha, hora, personas, creada: ahoraTs });
    localStorage.setItem(KEY_RESERVAS, JSON.stringify(reservasPrevias));
    ultimaReservaTs = ahoraTs;

    const [anio, mes, dia] = fecha.split("-");
    const fechaFormateada = `${dia}/${mes}/${anio}`;
    const textoPersonas = personas === "1" ? "1 persona" : `${personas} personas`;

    const mensaje =
      `Hola! Quiero hacer una reserva:\n` +
      `• Día: ${fechaFormateada}\n` +
      `• Horario: ${hora} hs\n` +
      `• Cantidad: ${textoPersonas}`;

    const urlWhatsApp = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
  });
}

// =========================================
// 3. CARRITO DE PEDIDOS HACIA WHATSAPP
// =========================================
const btnAbrirCarrito = document.getElementById("btn-abrir-carrito");
const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
const carritoPanel = document.getElementById("carrito-panel");
const carritoOverlay = document.getElementById("carrito-overlay");
const carritoItemsEl = document.getElementById("carrito-items");
const carritoContador = document.getElementById("carrito-contador");
const carritoTotalPrecio = document.getElementById("carrito-total-precio");
const tipoEntrega = document.getElementById("tipo-entrega");
const campoDireccion = document.getElementById("campo-direccion");
const inputDireccion = document.getElementById("direccion-envio");
const btnEnviarPedido = document.getElementById("btn-enviar-pedido");

const MAX_UNIDADES_POR_PLATO = 15;
const MIN_DIR_LEN = 6;
const MAX_DIR_LEN = 120;
let ultimoPedidoTs = 0;

let carrito = JSON.parse(localStorage.getItem("fuego_y_oliva_carrito")) || [];

function guardarCarrito() {
  localStorage.setItem("fuego_y_oliva_carrito", JSON.stringify(carrito));
}

function formatearPrecio(valor) {
  return "$" + valor.toLocaleString("es-AR");
}

function abrirCarrito() {
  carritoPanel.classList.add("abierto");
  carritoOverlay.classList.add("abierto");
  carritoPanel.setAttribute("aria-hidden", "false");
}

function cerrarCarrito() {
  carritoPanel.classList.remove("abierto");
  carritoOverlay.classList.remove("abierto");
  carritoPanel.setAttribute("aria-hidden", "true");
}

function renderizarCarrito() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  carritoContador.textContent = totalUnidades;
  carritoTotalPrecio.textContent = formatearPrecio(totalPrecio);

  if (carrito.length === 0) {
    carritoItemsEl.innerHTML = `<p class="carrito-vacio">Todavía no agregaste platos.</p>`;
    return;
  }

  carritoItemsEl.innerHTML = carrito
    .map(
      (item, index) => `
      <div class="carrito-item">
        <div class="carrito-item-info">
          <h4>${item.nombre}</h4>
          <span>${formatearPrecio(item.precio * item.cantidad)}</span>
        </div>
        <div class="carrito-controles">
          <button type="button" data-accion="restar" data-index="${index}">-</button>
          <span>${item.cantidad}</span>
          <button type="button" data-accion="sumar" data-index="${index}">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

// Agregar plato desde las tarjetas (con tope por plato)
document.querySelectorAll(".btn-agregar").forEach((boton) => {
  boton.addEventListener("click", () => {
    const nombre = boton.dataset.nombre;
    const precio = Number(boton.dataset.precio);
    if (!nombre || !Number.isFinite(precio) || precio <= 0) return;

    const existente = carrito.find((item) => item.nombre === nombre);

    if (existente) {
      if (existente.cantidad >= MAX_UNIDADES_POR_PLATO) {
        alert(`Máximo ${MAX_UNIDADES_POR_PLATO} unidades por plato. Para pedidos grandes o eventos, consultanos por WhatsApp.`);
        return;
      }
      existente.cantidad += 1;
    } else {
      carrito.push({ nombre, precio, cantidad: 1 });
    }

    guardarCarrito();
    renderizarCarrito();
    abrirCarrito();
  });
});

// Sumar / restar cantidades dentro del drawer
carritoItemsEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-accion]");
  if (!btn) return;

  const index = Number(btn.dataset.index);
  const accion = btn.dataset.accion;

  if (accion === "sumar") {
    if (carrito[index].cantidad >= MAX_UNIDADES_POR_PLATO) {
      alert(`Máximo ${MAX_UNIDADES_POR_PLATO} unidades por plato.`);
      return;
    }
    carrito[index].cantidad += 1;
  } else if (accion === "restar") {
    carrito[index].cantidad -= 1;
    if (carrito[index].cantidad <= 0) {
      carrito.splice(index, 1);
    }
  }

  guardarCarrito();
  renderizarCarrito();
});

// Mostrar/ocultar campo de dirección según modalidad
tipoEntrega?.addEventListener("change", () => {
  campoDireccion.style.display = tipoEntrega.value === "envio" ? "flex" : "none";
});

btnAbrirCarrito?.addEventListener("click", abrirCarrito);
btnCerrarCarrito?.addEventListener("click", cerrarCarrito);
carritoOverlay?.addEventListener("click", cerrarCarrito);

// Enviar pedido por WhatsApp (con cooldown y validación de dirección)
btnEnviarPedido?.addEventListener("click", () => {
  if (carrito.length === 0) {
    alert("Agregá al menos un plato antes de enviar el pedido.");
    return;
  }

  const ahoraTs = Date.now();
  if (ahoraTs - ultimoPedidoTs < COOLDOWN_MS) {
    const segundos = Math.ceil((COOLDOWN_MS - (ahoraTs - ultimoPedidoTs)) / 1000);
    alert(`Por favor esperá ${segundos} segundos antes de reenviar el pedido.`);
    return;
  }

  const esEnvio = tipoEntrega.value === "envio";
  const direccion = inputDireccion.value.trim().replace(/\s+/g, " ");

  if (esEnvio) {
    if (direccion.length < MIN_DIR_LEN) {
      alert("Por favor ingresá una dirección de envío más completa (calle y altura).");
      inputDireccion.focus();
      return;
    }
    if (direccion.length > MAX_DIR_LEN) {
      alert(`La dirección no puede superar los ${MAX_DIR_LEN} caracteres.`);
      inputDireccion.focus();
      return;
    }
  }

  ultimoPedidoTs = ahoraTs;

  const lineas = carrito.map(
    (item) => `• ${item.cantidad}x ${item.nombre} (${formatearPrecio(item.precio * item.cantidad)})`
  );
  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  let mensaje = `Hola! Quiero hacer el siguiente pedido:\n\n${lineas.join("\n")}\n\n`;
  mensaje += `Total: ${formatearPrecio(total)}\n`;
  mensaje += esEnvio
    ? `Modalidad: Envío a domicilio\nDirección: ${direccion}`
    : `Modalidad: Retiro en el local`;

  const urlWhatsApp = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
});

renderizarCarrito();