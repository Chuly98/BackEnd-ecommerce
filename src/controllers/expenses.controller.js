import { generateExpensesExcel } from '../utils/generateExpensesExcel.js';
import path from 'path';
import fs from 'fs';

/**
 * Controlador para generar y descargar la planilla de gastos personales
 */
export const downloadExpensesExcel = async (req, res) => {
  try {
    const fileName = `Gastos_Personales_${new Date().toISOString().split('T')[0]}.xlsx`;
    const tempPath = path.join(process.cwd(), 'temp', fileName);

    // Crear directorio temporal si no existe
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Generar el archivo Excel
    generateExpensesExcel(tempPath);

    // Configurar headers para descarga
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    // Enviar el archivo
    res.sendFile(tempPath, (err) => {
      if (err) {
        console.error('Error al enviar el archivo:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Error al descargar el archivo' });
        }
      }

      // Eliminar el archivo temporal después de enviarlo
      setTimeout(() => {
        if (fs.existsSync(tempPath)) {
          fs.unlinkSync(tempPath);
        }
      }, 1000);
    });

  } catch (error) {
    console.error('Error al generar la planilla:', error);
    res.status(500).json({ 
      error: 'Error al generar la planilla de gastos',
      message: error.message 
    });
  }
};

/**
 * Controlador para generar la planilla y guardarla en el servidor
 */
export const generateExpensesFile = async (req, res) => {
  try {
    const fileName = `Gastos_Personales_${new Date().toISOString().split('T')[0]}.xlsx`;
    const outputPath = path.join(process.cwd(), fileName);

    generateExpensesExcel(outputPath);

    res.json({
      success: true,
      message: 'Planilla generada exitosamente',
      file: fileName,
      path: outputPath
    });

  } catch (error) {
    console.error('Error al generar la planilla:', error);
    res.status(500).json({ 
      error: 'Error al generar la planilla de gastos',
      message: error.message 
    });
  }
};
