
import fs from 'node:fs/promises';
import path from 'node:path';

// Configuración
const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODELO = 'llama3'; // Cambia por el modelo que tengas instalado (ej: mistral, llama3.2, etc.)

const PROMPT_SISTEMA = `Eres un corrector de estilo experto. Tu única tarea es corregir la ortografía, sintaxis y gramática del texto entregado.
Reglas estrictas:
1. MANTÉN la estructura y sintaxis de Markdown (encabezados, listas, negritas, enlaces, etc.) exactamente igual.
2. NO agregues introducciones, explicaciones, notas al pie ni comentarios de lo que cambiaste.
3. Responde ÚNICAMENTE con el contenido corregido.`;

async function corregirArchivo(rutaArchivo) {
  try {
    const contenido = await fs.readFile(rutaArchivo, 'utf-8');
    console.log(`⏳ Procesando: ${rutaArchivo}...`);

    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODELO,
        prompt: `${PROMPT_SISTEMA}\n\nTexto a corregir:\n${contenido}`,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Error en Ollama HTTP: ${response.status}`);
    }

    const data = await response.json();
    const textoCorregido = data.response.trim();

    // Guardar el resultado (puedes sobreescribir cambiando la ruta a rutaArchivo)
    const nombreSalida = path.join(
      path.dirname(rutaArchivo),
      `corregido_${path.basename(rutaArchivo)}`
    );

    await fs.writeFile(nombreSalida, textoCorregido, 'utf-8');
    console.log(`✅ Guardado: ${nombreSalida}`);
  } catch (error) {
    console.error(`❌ Error al procesar ${rutaArchivo}:`, error.message);
  }
}

async function ejecutar() {
  // Capturar argumentos de la terminal
  const archivos = process.argv.slice(2);

  if (archivos.length === 0) {
    console.log('Uso: node corregir.js xx*.md');
    process.exit(1);
  }

  for (const archivo of archivos) {
    await corregirArchivo(archivo);
  }

  console.log('✨ Proceso finalizado.');
}

ejecutar();

