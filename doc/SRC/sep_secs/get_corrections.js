
import { execFileSync } from 'node:child_process';

//import * as filesys from "node:fs";
import * as filesys from "node:fs/promises";
import * as readline from "node:readline";
import path from 'node:path';

const OLLAMA_MODEL="llama3"

const PROMPT_SISTEMA = `Eres un corrector de estilo experto. Tu única tarea es corregir la ortografía, sintaxis y gramática del texto entregado.
Reglas estrictas:
1. MANTÉN la estructura y sintaxis de Markdown (encabezados, listas, negritas, enlaces, etc.) exactamente igual.
2. NO agregues introducciones, explicaciones, notas al pie ni comentarios de lo que cambiaste.
3. Responde ÚNICAMENTE con el contenido corregido.`;


async function corregirArchivo(rutaArchivo) {
	try {
		console.log(`rutaArchivo=${rutaArchivo}`);
		const contenido = await filesys.readFile(rutaArchivo, 'utf-8');
		console.log(`⏳ Procesando: ${rutaArchivo}...`);

		const modelo = OLLAMA_MODEL;
		const prompt = `${PROMPT_SISTEMA}\n\nTexto a corregir:\n${contenido}`;

		const stdout = await execFileSync('ollama', ['run', modelo, prompt], {
		encoding: 'utf-8',
		stdio: ['ignore', 'pipe', 'pipe']
		});

		const textoCorregido = stdout.trim();

		// Guardar el resultado (puedes sobreescribir cambiando la ruta a rutaArchivo)
		const nombreSalida = path.join(
		path.dirname(rutaArchivo),
		`corrected_${path.basename(rutaArchivo)}`
		);

		await filesys.writeFile(nombreSalida, textoCorregido, 'utf-8');
		console.log(`✅ Guardado: ${nombreSalida}`);
	} catch (error) {
		console.error(`❌ Error al procesar ${rutaArchivo}:`, error.message);
	}
}

async function main_corrections(){

	const exe_nm = process.argv[1];
	const archivos = process.argv.slice(2);

	if(archivos.length === 0) {
		console.log(`Uso: node ${exe_nm} xx*.md`);
		process.exit(1);
	}

	for (const archivo of archivos) {
		await corregirArchivo(archivo);
	}

	console.log('✨ Proceso finalizado.');

}

main_corrections();


