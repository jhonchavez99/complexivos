# Plantilla Estándar — Registro Diario (Modo Respaldo / IA)

Usa esta plantilla para registrar asistencia, conducta y calificaciones menores a 7 desde cualquier editor o pidiéndole a una IA (ChatGPT, Gemini, Claude) que formatee tus notas rápidas. Luego copia el resultado y pégalo (o sube el archivo `.md`) en el botón **`Importar Markdown`** dentro de **Teacher → Registro Diario**.

---

## Plantilla exacta (copiar y llenar)

```markdown
# Registro Diario — [Curso]
**Actividad:** [Nombre de la actividad]
**Fecha de envío:** DD/MM/AAAA
**Fecha de calificación:** DD/MM/AAAA
**Descripción de la tarea:** [Explicación de qué debía hacer y cómo completarlo]

## Faltas
- **[Nombre del estudiante]** | [Falta justificada / Falta injustificada] | [Comentario]

## Mala conducta
- **[Nombre del estudiante]** | [Detalle del reporte]

## Calificaciones menores a 7
- **[Nombre del estudiante]** | [Nota]/10 | [Comentario, por defecto: No llevó tarea]
```

---

## Ejemplo real listo para importar

```markdown
# Registro Diario — 5to A
**Actividad:** Tarea: Vocabulary Unit 3
**Fecha de envío:** 22/12/2026
**Fecha de calificación:** 29/12/2026
**Descripción de la tarea:** Completar las páginas 18 y 19 del workbook escribiendo una oración con cada palabra de la Unidad 3 y pegar el dibujo en el cuaderno.

## Faltas
- **Diaz Lasso, Mathias José** | Falta justificada | Cita médica confirmada por padres

## Mala conducta
- Sin novedades

## Calificaciones menores a 7
- **Espin Yanez, Kahlen Emilia** | 5/10 | No llevó tarea
```

---

## Reglas automáticas del importador (parser)

1. **Cursos válidos:** `5to A`, `6to A`, `6to B`, `7mo A`, `7mo B`.
2. **Asistencia por defecto:** todos los estudiantes del curso que **no** aparezcan en `## Faltas` se marcan automáticamente como **`Presente`**.
3. **Conducta por defecto:** todos los estudiantes que **no** aparezcan en `## Mala conducta` quedan en **`Normal`**.
4. **Calificaciones menores a 7:** si un estudiante aparece con una nota `< 7` y no se incluye comentario, el sistema asigna automáticamente **`No llevó tarea`**.
5. **Secciones vacías:** escribe `- Sin novedades` si no hubo casos en esa sección (el parser lo ignora automáticamente).
6. **Nombres flexibles:** reconoce tildes y ambos órdenes (`"Alarcón Almeida, Liam Jeremy"` o `"Liam Alarcón"`).
7. **Fechas:** formato estándar `DD/MM/AAAA` (también acepta `AAAA-MM-DD`).
8. **Compatibilidad bidireccional:** el archivo descargado con **`Exportar Markdown (.md)`** usa exactamente esta estructura y puede volver a importarse sin errores.

---

## Prompt listo para usar con cualquier IA

Copia este prompt, pega tus notas desordenadas al final y el resultado podrás importarlo directamente en la plataforma:

```text
Convierte mis notas de clase al siguiente formato Markdown ESTRICTO para importarlo en mi plataforma de Registro Diario.

Reglas:
- Devuelve únicamente el bloque Markdown, sin explicaciones adicionales.
- Curso válido: 5to A, 6to A, 6to B, 7mo A o 7mo B.
- Fechas en formato DD/MM/AAAA.
- Si una sección no tiene casos, escribe: - Sin novedades
- En "Faltas", usa exactamente "Falta justificada" o "Falta injustificada".
- En "Calificaciones menores a 7", si no menciono motivo, escribe: No llevó tarea.

Plantilla:
# Registro Diario — [Curso]
**Actividad:** [Nombre de la actividad]
**Fecha de envío:** DD/MM/AAAA
**Fecha de calificación:** DD/MM/AAAA
**Descripción de la tarea:** [Explicación de qué debía hacer y cómo completarlo]

## Faltas
- **[Nombre del estudiante]** | [Falta justificada / Falta injustificada] | [Comentario]

## Mala conducta
- **[Nombre del estudiante]** | [Detalle del reporte]

## Calificaciones menores a 7
- **[Nombre del estudiante]** | [Nota]/10 | [Comentario]

Mis notas:
[PEGA AQUÍ TUS NOTAS RÁPIDAS]
```
