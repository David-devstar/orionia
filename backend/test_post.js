const fs = require('fs');
const path = require('path');

async function testPost() {
    try {
        const formData = new FormData();
        formData.append('tipo_solicitud', 'Prueba Script');
        formData.append('nombre_solicitante', 'Usuario de Prueba');
        
        const response = await fetch('http://localhost:8001/api/servicio-cliente', {
            method: 'POST',
            body: formData
        });
        
        const text = await response.text();
        console.log("STATUS:", response.status);
        console.log("RESPONSE:", text);
    } catch (e) {
        console.error("ERROR:", e);
    }
}
testPost();
