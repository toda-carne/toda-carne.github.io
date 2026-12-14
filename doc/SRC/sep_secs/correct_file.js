
import * as filesys from "node:fs/promises";
import path from 'node:path';

const OLLAMA_MODEL = "llama3";
const OLLAMA_URL = "http://localhost:11434/api/generate";

const PROMPT_SISTEMA = `Eres un corrector experto de escritura. Tu única tarea es corregir la ortografía y deletreo del texto entregado.
Reglas estrictas:
1. MANTÉN la estructura y sintaxis de Markdown (encabezados, listas, negritas, enlaces, etc.) exactamente igual.
2. NO cambies el contenido de las lineas de texto UNICAMENTE agrega los cambios entre {} para identificarlos facilmente.
3. NO agregues introducciones, explicaciones, notas al pie ni comentarios de lo que cambiaste.

async function corregirArchivo(rutaArchivo) {
  try {
    console.log(`rutaArchivo=${rutaArchivo}`);
    const contenido = await filesys.readFile(rutaArchivo, 'utf-8');
    console.log(`⏳ Procesando: ${rutaArchivo}...`);

    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: `${PROMPT_SISTEMA}\n\nTexto a corregir:\n${contenido}`,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Error HTTP en Ollama: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Limpieza de posibles residuos ANSI mediante Expresión Regular por seguridad
    const textoCorregido = data.response
      .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '')
      .trim();

    const nombreSalida = path.join(
      path.dirname(rutaArchivo),
      `corregido_${path.basename(rutaArchivo)}`
    );

    await filesys.writeFile(nombreSalida, textoCorregido, 'utf-8');
    console.log(`✅ Guardado: ${nombreSalida}`);
  } catch (error) {
    console.error(`❌ Error al procesar ${rutaArchivo}:`, error.message);
  }
}

async function main_corrections() {
  const exe_nm = process.argv[1];
  const archivos = process.argv.slice(2);

  if (archivos.length === 0) {
    console.log(`Uso: node ${exe_nm} xx*.md`);
    process.exit(1);
  }

  for (const archivo of archivos) {
    await corregirArchivo(archivo);
  }

  console.log('✨ Proceso finalizado.');
}

main_corrections();

