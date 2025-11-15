import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

/**
 * Genera una planilla de Excel completa para el seguimiento de gastos personales
 * @param {string} outputPath - Ruta donde se guardará el archivo Excel
 * @returns {string} - Ruta del archivo generado
 */
export const generateExpensesExcel = (outputPath = './Gastos_Personales.xlsx') => {
  const workbook = XLSX.utils.book_new();

  // ============================================
  // HOJA 1: GASTOS MENSUALES
  // ============================================
  const expensesData = [
    ['PLANILLA DE GASTOS PERSONALES'],
    [],
    ['Fecha', 'Categoría', 'Descripción', 'Monto', 'Método de Pago', 'Notas'],
    // Ejemplos de gastos
    ['2025-11-01', 'Alimentación', 'Supermercado', 150.00, 'Tarjeta de Débito', ''],
    ['2025-11-02', 'Transporte', 'Combustible', 80.00, 'Efectivo', ''],
    ['2025-11-03', 'Vivienda', 'Alquiler', 800.00, 'Transferencia', ''],
    ['2025-11-05', 'Servicios', 'Internet', 50.00, 'Débito Automático', ''],
    ['2025-11-07', 'Entretenimiento', 'Cine', 25.00, 'Tarjeta de Crédito', ''],
    ['2025-11-10', 'Salud', 'Farmacia', 35.00, 'Efectivo', ''],
    ['2025-11-12', 'Educación', 'Libros', 60.00, 'Tarjeta de Crédito', ''],
    ['2025-11-15', 'Otros', 'Regalo cumpleaños', 45.00, 'Efectivo', ''],
    [],
    ['', '', 'TOTAL:', '=SUM(D4:D100)', '', ''],
  ];

  const expensesSheet = XLSX.utils.aoa_to_sheet(expensesData);

  // Configurar anchos de columna
  expensesSheet['!cols'] = [
    { wch: 12 },  // Fecha
    { wch: 18 },  // Categoría
    { wch: 30 },  // Descripción
    { wch: 12 },  // Monto
    { wch: 20 },  // Método de Pago
    { wch: 30 },  // Notas
  ];

  // Merge del título
  expensesSheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }
  ];

  XLSX.utils.book_append_sheet(workbook, expensesSheet, 'Gastos Mensuales');

  // ============================================
  // HOJA 2: CATEGORÍAS Y PRESUPUESTO
  // ============================================
  const budgetData = [
    ['PRESUPUESTO MENSUAL'],
    [],
    ['Categoría', 'Presupuesto', 'Gasto Real', 'Diferencia', '% Usado'],
    ['Alimentación', 500.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Alimentación",\'Gastos Mensuales\'!D:D)', '=B4-C4', '=IF(B4>0,C4/B4,0)'],
    ['Transporte', 300.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Transporte",\'Gastos Mensuales\'!D:D)', '=B5-C5', '=IF(B5>0,C5/B5,0)'],
    ['Vivienda', 1000.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Vivienda",\'Gastos Mensuales\'!D:D)', '=B6-C6', '=IF(B6>0,C6/B6,0)'],
    ['Servicios', 200.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Servicios",\'Gastos Mensuales\'!D:D)', '=B7-C7', '=IF(B7>0,C7/B7,0)'],
    ['Entretenimiento', 150.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Entretenimiento",\'Gastos Mensuales\'!D:D)', '=B8-C8', '=IF(B8>0,C8/B8,0)'],
    ['Salud', 200.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Salud",\'Gastos Mensuales\'!D:D)', '=B9-C9', '=IF(B9>0,C9/B9,0)'],
    ['Educación', 250.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Educación",\'Gastos Mensuales\'!D:D)', '=B10-C10', '=IF(B10>0,C10/B10,0)'],
    ['Otros', 100.00, '=SUMIF(\'Gastos Mensuales\'!B:B,"Otros",\'Gastos Mensuales\'!D:D)', '=B11-C11', '=IF(B11>0,C11/B11,0)'],
    [],
    ['TOTAL', '=SUM(B4:B11)', '=SUM(C4:C11)', '=SUM(D4:D11)', '=IF(B13>0,C13/B13,0)'],
  ];

  const budgetSheet = XLSX.utils.aoa_to_sheet(budgetData);

  budgetSheet['!cols'] = [
    { wch: 18 },  // Categoría
    { wch: 15 },  // Presupuesto
    { wch: 15 },  // Gasto Real
    { wch: 15 },  // Diferencia
    { wch: 12 },  // % Usado
  ];

  budgetSheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }
  ];

  XLSX.utils.book_append_sheet(workbook, budgetSheet, 'Presupuesto');

  // ============================================
  // HOJA 3: RESUMEN ANUAL
  // ============================================
  const summaryData = [
    ['RESUMEN ANUAL DE GASTOS'],
    [],
    ['Mes', 'Total Gastos', 'Presupuesto', 'Diferencia'],
    ['Enero', 0, 2700, '=C4-B4'],
    ['Febrero', 0, 2700, '=C5-B5'],
    ['Marzo', 0, 2700, '=C6-B6'],
    ['Abril', 0, 2700, '=C7-B7'],
    ['Mayo', 0, 2700, '=C8-B8'],
    ['Junio', 0, 2700, '=C9-B9'],
    ['Julio', 0, 2700, '=C10-B10'],
    ['Agosto', 0, 2700, '=C11-B11'],
    ['Septiembre', 0, 2700, '=C12-B12'],
    ['Octubre', 0, 2700, '=C13-B13'],
    ['Noviembre', 0, 2700, '=C14-B14'],
    ['Diciembre', 0, 2700, '=C15-B15'],
    [],
    ['TOTAL ANUAL', '=SUM(B4:B15)', '=SUM(C4:C15)', '=SUM(D4:D15)'],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);

  summarySheet['!cols'] = [
    { wch: 15 },  // Mes
    { wch: 15 },  // Total Gastos
    { wch: 15 },  // Presupuesto
    { wch: 15 },  // Diferencia
  ];

  summarySheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }
  ];

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Resumen Anual');

  // ============================================
  // HOJA 4: INSTRUCCIONES
  // ============================================
  const instructionsData = [
    ['INSTRUCCIONES DE USO'],
    [],
    ['Bienvenido a tu Planilla de Gastos Personales'],
    [],
    ['Cómo usar esta planilla:'],
    [],
    ['1. GASTOS MENSUALES:'],
    ['   - Registra cada gasto en una nueva fila'],
    ['   - Fecha: Formato AAAA-MM-DD (ej: 2025-11-15)'],
    ['   - Categoría: Elige una de las categorías predefinidas'],
    ['   - Descripción: Detalla el concepto del gasto'],
    ['   - Monto: Ingresa el valor numérico'],
    ['   - Método de Pago: Efectivo, Tarjeta, Transferencia, etc.'],
    ['   - Notas: Información adicional (opcional)'],
    [],
    ['2. PRESUPUESTO:'],
    ['   - Define tu presupuesto mensual por categoría'],
    ['   - El gasto real se calcula automáticamente'],
    ['   - Revisa la diferencia y el porcentaje usado'],
    [],
    ['3. RESUMEN ANUAL:'],
    ['   - Lleva un control de tus gastos mes a mes'],
    ['   - Actualiza manualmente el total de cada mes'],
    [],
    ['Categorías disponibles:'],
    ['• Alimentación: Supermercado, restaurantes, comida'],
    ['• Transporte: Combustible, transporte público, mantenimiento'],
    ['• Vivienda: Alquiler, hipoteca, mantenimiento del hogar'],
    ['• Servicios: Luz, agua, gas, internet, teléfono'],
    ['• Entretenimiento: Cine, streaming, hobbies, salidas'],
    ['• Salud: Médicos, medicamentos, seguros'],
    ['• Educación: Cursos, libros, materiales'],
    ['• Otros: Gastos varios que no entran en otras categorías'],
    [],
    ['Consejos:'],
    ['• Registra tus gastos diariamente para no olvidarlos'],
    ['• Revisa tu presupuesto semanalmente'],
    ['• Ajusta las categorías según tus necesidades'],
    ['• Guarda copias de respaldo regularmente'],
  ];

  const instructionsSheet = XLSX.utils.aoa_to_sheet(instructionsData);

  instructionsSheet['!cols'] = [
    { wch: 70 },
  ];

  instructionsSheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 0 } }
  ];

  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instrucciones');

  // Escribir el archivo
  XLSX.writeFile(workbook, outputPath);

  console.log(`✅ Planilla de gastos personales generada exitosamente: ${outputPath}`);
  return outputPath;
};

// Si se ejecuta directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  const outputPath = process.argv[2] || './Gastos_Personales.xlsx';
  generateExpensesExcel(outputPath);
}
