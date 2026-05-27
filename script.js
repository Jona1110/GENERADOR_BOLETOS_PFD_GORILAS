/**
 * generador.js - Formato de Talonario / Chequera Profesional con Soporte PNG por DIGITALITY
 */
async function generarLotePDF() {
    const { jsPDF } = window.jspdf;
    
    const inicio = parseInt(document.getElementById('folioInicio').value);
    const fin = parseInt(document.getElementById('folioFin').value);
    const btn = document.getElementById('btn-action');
    const logoImgElement = document.getElementById('logo-source'); // Referencia a tu Gorilas.png

    if (isNaN(inicio) || isNaN(fin) || inicio > fin) {
        alert("Por favor, introduce un rango de folios válido.");
        return;
    }

    btn.disabled = true;
    btn.innerText = "PROCESANDO TALONARIOS...";

    // 1. Inicializamos el documento PDF en formato A4 (210mm x 297mm)
    const doc = new jsPDF('p', 'mm', 'a4');
    
    // Dimensiones de maquetación (4 boletos tipo chequera por hoja A4)
    const ticketAnchoTotal = 190; 
    const ticketAlto = 55;
    const margenIzquierdo = 10;
    const margenSuperior = 15;
    const espacioEntreTickets = 12;
    
    const anchoTalon = 35; // Ancho exacto de la sección de taquilla
    const radioCurva = 4;  // Radio de curvatura exclusivo de las esquinas derechas

    let ticketsEnPagina = 0;

    for (let f = inicio; f <= fin; f++) {
        const stringFolio = String(f).padStart(3, '0');
        const tokenCompleto = `GOR-${stringFolio}`;

        if (ticketsEnPagina === 4) {
            doc.addPage();
            ticketsEnPagina = 0;
        }

        const coordenadaY = margenSuperior + (ticketsEnPagina * (ticketAlto + espacioEntreTickets));

        // ======================================================================
        // 2. MAQUETACIÓN GEOMÉTRICA EXACTA (Solapamiento limpio sin desfase)
        // ======================================================================
        
        // --- CAPA 1: FONDO DEL BOLETO DERECHO (Con esquinas redondeadas nativas) ---
        doc.setFillColor(20, 20, 20); // Gris oscuro principal
        // Lo hacemos iniciar 10mm antes del pre-corte (entra en la zona del talón) para que la unión central sea totalmente recta
        doc.roundedRect(margenIzquierdo + anchoTalon - 10, coordenadaY, ticketAnchoTotal - anchoTalon + 10, ticketAlto, radioCurva, radioCurva, 'F');
        
        // --- CAPA 2: FONDO DEL TALÓN IZQUIERDO (Cuadrado, pisa y tapa las curvas izquierdas del fondo anterior) ---
        doc.setFillColor(30, 30, 30); // Color del talón de control
        doc.rect(margenIzquierdo, coordenadaY, anchoTalon, ticketAlto, 'F');

        // --- CAPA 3: DELINEADO DE BORDES EN ORO (Pixel-Perfect) ---
        doc.setDrawColor(212, 175, 55); // Color Oro
        doc.setLineWidth(0.4);
        
        // A. Marco del Boleto Derecho (Aprovechamos el redondeado nativo de la librería para evitar desfases)
        // Dibujamos el marco redondeado desfasado hacia la izquierda ocultando sus curvas dentro del talón
        doc.roundedRect(margenIzquierdo + anchoTalon - 10, coordenadaY, ticketAnchoTotal - anchoTalon + 10, ticketAlto, radioCurva, radioCurva, 'D');
        
        // Volemos a pintar el bloque del talón izquierdo con líneas rectas precisas para que la estructura quede limpia
        doc.setFillColor(30, 30, 30);
        doc.rect(margenIzquierdo, coordenadaY, anchoTalon, ticketAlto, 'F');
        
        // B. Líneas de contorno exteriores exclusivas del Talón Izquierdo
        doc.line(margenIzquierdo, coordenadaY, margenIzquierdo + anchoTalon, coordenadaY); // Techo izquierdo
        doc.line(margenIzquierdo, coordenadaY, margenIzquierdo, coordenadaY + ticketAlto); // Lateral izquierdo para grapas
        doc.line(margenIzquierdo, coordenadaY + ticketAlto, margenIzquierdo + anchoTalon, coordenadaY + ticketAlto); // Piso izquierdo

        // ----------------------------------------------------------------------
        // SECCIÓN DE TEXTOS A: EL TALÓN DE CONTROL (Se queda el Club)
        // ----------------------------------------------------------------------
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(6.5);
        doc.setTextColor(150, 150, 150);
        doc.text("TALÓN DE TAQUILLA", margenIzquierdo + 5, coordenadaY + 12);
        
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text("Rifa Medio Tiempo", margenIzquierdo + 5, coordenadaY + 22);
        
        // Folio interno del talón
        doc.setFont("Courier", "bold");
        doc.setFontSize(11);
        doc.setTextColor(212, 175, 55);
        doc.text(tokenCompleto, margenIzquierdo + 5, coordenadaY + 45);

        // ----------------------------------------------------------------------
        // LÍNEA DE PRE-CORTE PUNTEADA (Suaje de la imprenta sobre la unión)
        // ----------------------------------------------------------------------
        doc.setDrawColor(212, 175, 55);
        doc.setLineDashPattern([1.5, 1.5], 0);
        doc.line(margenIzquierdo + anchoTalon, coordenadaY, margenIzquierdo + anchoTalon, coordenadaY + ticketAlto);
        doc.setLineDashPattern([], 0); // Restaurar línea continua de forma estricta

        // ======================================================================
        // SECCIÓN DE TEXTOS B: EL BOLETO DESPRENDIBLE (Se lleva el Aficionado)
        // ======================================================================
        
        // Inyección del Escudo Oficial usando formato estricto 'PNG'
        try {
            doc.addImage(logoImgElement, 'PNG', margenIzquierdo + 43, coordenadaY + 15, 24, 24);
        } catch (imgError) {
            console.error("Error inyectando Gorilas.png en el renderizado:", imgError);
        }

        // Textos del boleto principal del fan
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(214, 175, 55);
        doc.text("GORILAS FC  •  EDICIÓN ESPECIAL 10 AÑOS", margenIzquierdo + 71, coordenadaY + 16);

        doc.setFontSize(14);
        doc.setTextColor(255, 255, 255);
        doc.text("ACCESO DE TEMPORADA", margenIzquierdo + 71, coordenadaY + 23);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(7.2);
        doc.setTextColor(160, 160, 160);
        doc.text("• Escanea el código QR de la derecha para registrar tus datos.", margenIzquierdo + 71, coordenadaY + 32);
        doc.text("• Es obligatorio el registro digital para ingresar a la rifa.", margenIzquierdo + 71, coordenadaY + 37);
        doc.text("• Presenta este boleto físico en la entrada general del estadio.", margenIzquierdo + 71, coordenadaY + 42);

        // 4. GENERACIÓN DEL QR DINÁMICO (Extremo derecho)
        const qrX = margenIzquierdo + 153; 
        
        const qrDiv = document.getElementById("qr-buffer");
        qrDiv.innerHTML = "";
        new QRCode(qrDiv, {
            text: tokenCompleto, 
            width: 140,
            height: 140,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

        // Retraso seguro de procesamiento para renderizado de vectores
        await new Promise(resolve => setTimeout(resolve, 45));
        const qrImg = qrDiv.querySelector("img").src;

        // Tarjeta base blanca para contrastar el QR
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(qrX, coordenadaY + 8, 28, 28, 2, 2, 'F');
        doc.addImage(qrImg, 'JPEG', qrX + 1, coordenadaY + 9, 26, 26); 

        // Folio visible en el boleto del aficionado
        doc.setFont("Courier", "bold");
        doc.setFontSize(10);
        doc.setTextColor(212, 175, 55);
        doc.text(tokenCompleto, qrX + 1, coordenadaY + 45);

        ticketsEnPagina++;
    }

    // 5. SALIDA Y DESCARGA AUTOMÁTICA DEL PDF
    doc.save(`Talonarios_Chequeras_Gorilas_FC.pdf`);
    
    btn.disabled = false;
    btn.innerText = "Generar PDF con Escudo";
}