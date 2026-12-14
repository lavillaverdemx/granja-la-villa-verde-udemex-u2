
// Granja La Villa Verde
// Panel de Gestión Empresarial
// Proyecto académico UDEMEX - Unidad 2

// Datos simulados de ventas

const ventas = [
    { producto: "Huevo de libre pastoreo", cantidad: 132, precio: 5 },
    { producto: "Gallos", cantidad: 3, precio: 250 }
];

// Datos simulados de inventario

const inventario = [
    { producto: "Huevo", existencia: 30, minimo: 15, unidad: "piezas" },
    { producto: "Gallos", existencia: 6, minimo: 8, unidad: "aves" },
    { producto: "Alimento", existencia: 12, minimo: 10, unidad: "kg" },
    { producto: "Maíz", existencia: 8, minimo: 10, unidad: "kg" }
];

// Datos simulados de colaboradores

const colaboradores = [
    { nombre: "Colaborador 1", asignadas: 10, realizadas: 9 },
    { nombre: "Colaborador 2", asignadas: 10, realizadas: 10 },
    { nombre: "Colaborador 3", asignadas: 10, realizadas: 8 }
];

// Funciones generales

function formatoMoneda(cantidad) {
    return cantidad.toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
    });
}

function calcularPorcentaje(realizadas, asignadas) {
    return asignadas > 0
        ? (realizadas / asignadas) * 100
        : 0;
}

function calcularVentas(registros) {

    let total = 0;

    registros.forEach(function (venta) {
        total += venta.cantidad * venta.precio;
    });

    return total;
}

// Calcular los indicadores principales

function actualizarIndicadores() {

    const ingresos = calcularVentas(ventas);

    const disponibles = inventario.filter(function (item) {
        return item.existencia > 0;
    }).length;

    let asignadas = 0;
    let realizadas = 0;

    colaboradores.forEach(function (persona) {
        asignadas += persona.asignadas;
        realizadas += persona.realizadas;
    });

    const porcentaje = calcularPorcentaje(realizadas, asignadas);

    document.getElementById("totalVentas").textContent =
        formatoMoneda(ingresos);

    document.getElementById("totalInventario").textContent =
        disponibles;

    document.getElementById("rendimiento").textContent =
        porcentaje.toFixed(0) + "%";

}

// Generar la tabla de ventas

function mostrarVentas(registros) {

    const tabla = document.getElementById("tablaVentas");

    tabla.innerHTML = "";

    registros.forEach(function (venta) {

        const fila = tabla.insertRow();

        fila.insertCell().textContent = venta.producto;
        fila.insertCell().textContent = venta.cantidad;
        fila.insertCell().textContent = formatoMoneda(venta.precio);

        fila.insertCell().textContent =
            formatoMoneda(venta.cantidad * venta.precio);

    });

    if (registros.length === 0) {

        const celda = tabla.insertRow().insertCell();

        celda.colSpan = 4;
        celda.textContent = "No se encontraron productos.";

    }

    document.getElementById("totalFiltrado").textContent =
        "Total de la consulta: " +
        formatoMoneda(calcularVentas(registros));

}

// Crear etiquetas de estado

function crearEstado(celda, texto, clase) {

    const etiqueta = document.createElement("span");

    etiqueta.className = "estado " + clase;
    etiqueta.textContent = texto;

    celda.appendChild(etiqueta);

}

// Generar la tabla de inventario

function mostrarInventario() {

    const tabla = document.getElementById("tablaInventario");

    tabla.innerHTML = "";

    inventario.forEach(function (item) {

        const fila = tabla.insertRow();

        fila.insertCell().textContent = item.producto;
        fila.insertCell().textContent = item.existencia;
        fila.insertCell().textContent = item.unidad;
        fila.insertCell().textContent = item.minimo;

        const celda = fila.insertCell();

        if (item.existencia < item.minimo) {

            crearEstado(celda, "Existencia baja", "critico");

        } else if (item.existencia === item.minimo) {

            crearEstado(celda, "Nivel mínimo", "precaucion");

        } else {

            crearEstado(celda, "Disponible", "correcto");

        }

    });

}

// Generar alertas automáticas

function revisarInventario() {

    const productosBajos = inventario.filter(function (item) {
        return item.existencia < item.minimo;
    });

    const alerta = document.getElementById("alertaInventario");

    if (productosBajos.length > 0) {

        const nombres = productosBajos.map(function (item) {
            return item.producto;
        });

        alerta.className = "alerta critico";

        alerta.textContent =
            "Atención: " + productosBajos.length +
            " productos o insumos por debajo del mínimo: " +
            nombres.join(", ") + ".";

    } else {

        alerta.className = "alerta correcto";

        alerta.textContent =
            "Todos los productos e insumos tienen existencias suficientes.";

    }

}

// Generar tabla de colaboradores

function mostrarColaboradores() {

    const tabla = document.getElementById("tablaColaboradores");

    tabla.innerHTML = "";

    colaboradores.forEach(function (persona) {

        const porcentaje = calcularPorcentaje(
            persona.realizadas,
            persona.asignadas
        );

        const fila = tabla.insertRow();

        fila.insertCell().textContent = persona.nombre;
        fila.insertCell().textContent = persona.asignadas;
        fila.insertCell().textContent = persona.realizadas;
        fila.insertCell().textContent = porcentaje.toFixed(0) + "%";

        const celda = fila.insertCell();

        if (persona.asignadas === 0) {

            crearEstado(celda, "Sin tareas", "precaucion");

        } else if (porcentaje >= 90) {

            crearEstado(celda, "Excelente", "correcto");

        } else if (porcentaje >= 70) {

            crearEstado(celda, "Satisfactorio", "precaucion");

        } else {

            crearEstado(celda, "Requiere atención", "critico");

        }

    });

}

// Respetar la preferencia de movimiento reducido

const duracion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches ? 0 : 400;

// Generar gráfico interactivo mediante jQuery

function mostrarGrafico(registros) {

    const grafico = $("#graficoVentas");

    grafico.stop(true, true).empty();

    const totalGeneral = calcularVentas(ventas);

    const maximo = Math.max(
        1,
        ...ventas.map(function (venta) {
            return venta.cantidad * venta.precio;
        })
    );

    $("#infoGrafico").text("Pasa el cursor sobre una barra.");

    $("#detalleGrafico").text(
        "Selecciona un producto para consultar su detalle."
    );

    registros.forEach(function (venta) {

        const importe = venta.cantidad * venta.precio;

        const ancho = (importe / maximo) * 100;

        const participacion = totalGeneral > 0
            ? (importe / totalGeneral) * 100
            : 0;

        const boton = $("<button>", {
            type: "button",
            class: "barra-venta"
        });

        const etiqueta = $("<span>").addClass("etiqueta-barra");

        etiqueta.append($("<span>").text(venta.producto));
        etiqueta.append($("<span>").text(formatoMoneda(importe)));

        const pista = $("<span>").addClass("pista-barra");

        const barra = $("<span>")
            .addClass("relleno-barra")
            .css("width", ancho + "%");

        pista.append(barra);

        boton.append(etiqueta, pista);

        // Evento hover: mostrar información al pasar el cursor

        boton.hover(

            function () {

                $(this).addClass("barra-activa");

                $("#infoGrafico").text(
                    venta.producto + ": " +
                    participacion.toFixed(1) +
                    "% de los ingresos semanales."
                );

            },

            function () {

                $(this).removeClass("barra-activa");

                $("#infoGrafico").text(
                    "Pasa el cursor sobre una barra."
                );

            }

        );

        // Evento click: consultar el detalle de un producto

        boton.on("click", function () {

            $("#detalleGrafico").text(
                venta.producto + " | Cantidad vendida: " +
                venta.cantidad + " | Precio unitario: " +
                formatoMoneda(venta.precio) + " | Ingreso: " +
                formatoMoneda(importe)
            );

        });

        grafico.append(boton);

    });

    if (registros.length === 0) {

        grafico.append(
            $("<p>").text("No existen datos para graficar.")
        );

    }

    // Efecto fadeIn de jQuery

    grafico.hide().fadeIn(duracion);

}

// Filtrar ventas por nombre del producto

let filtroAnterior = null;

function filtrarVentas() {

    const busqueda = $("#buscarVenta").val().trim().toLowerCase();

    // Evitar repetir el efecto si la búsqueda no cambió

    if (busqueda === filtroAnterior) {
        return;
    }

    filtroAnterior = busqueda;

    const resultados = ventas.filter(function (venta) {

        return venta.producto.toLowerCase().includes(busqueda);

    });

    mostrarVentas(resultados);
    mostrarGrafico(resultados);

    $("#resultadoBusqueda").text(
        resultados.length + " producto(s) encontrado(s)."
    );

}

// Limpiar el filtro de búsqueda

function limpiarFiltro() {

    $("#buscarVenta").val("");

    filtrarVentas();

    $("#buscarVenta").trigger("focus");

}

// Inicializar el panel cuando el documento esté listo

$(document).ready(function () {

    actualizarIndicadores();
    mostrarInventario();
    revisarInventario();
    mostrarColaboradores();
    filtrarVentas();

    // Evento keyup: buscar al escribir
    // Input permite también pegar texto y usar teclados móviles

    $("#buscarVenta").on("keyup input", function () {
        filtrarVentas();
    });

    // Evento keydown: limpiar con Escape

    $("#buscarVenta").on("keydown", function (evento) {

        if (evento.key === "Escape") {

            evento.preventDefault();

            limpiarFiltro();

        }

    });

    // Evento click: limpiar búsqueda con botón

    $("#limpiarBusqueda").on("click", function () {
        limpiarFiltro();
    });

    // Efecto slideToggle: mostrar y ocultar inventario

    $("#alternarInventario").on("click", function () {

        const boton = $(this);

        boton.prop("disabled", true);

        $("#detalleInventario").slideToggle(duracion, function () {

            const visible = $(this).is(":visible");

            boton.text(
                visible ? "Ocultar inventario" : "Mostrar inventario"
            );

            boton.attr("aria-expanded", String(visible));
            boton.prop("disabled", false);

        });

    });

    // Confirmar la versión de jQuery en la consola

    console.log("jQuery cargado correctamente: " + $.fn.jquery);

});
