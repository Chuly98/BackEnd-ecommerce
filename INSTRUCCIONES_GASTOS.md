# 📊 Planilla de Gastos Personales

## ✅ Archivo Generado

Se ha creado exitosamente la planilla de Excel: **Gastos_Personales.xlsx**

## 📋 Contenido de la Planilla

La planilla incluye **4 hojas** con funcionalidad completa:

### 1️⃣ **Gastos Mensuales**
- Registro detallado de todos tus gastos
- Columnas: Fecha, Categoría, Descripción, Monto, Método de Pago, Notas
- Incluye ejemplos de gastos para guiarte
- Cálculo automático del total de gastos

### 2️⃣ **Presupuesto**
- Define tu presupuesto mensual por categoría
- Comparación automática entre presupuesto y gasto real
- Cálculo de diferencia y porcentaje usado
- 8 categorías predefinidas:
  - Alimentación
  - Transporte
  - Vivienda
  - Servicios
  - Entretenimiento
  - Salud
  - Educación
  - Otros

### 3️⃣ **Resumen Anual**
- Vista mensual de tus gastos totales
- Comparación con presupuesto mensual
- Cálculo de diferencias mes a mes
- Total anual automático

### 4️⃣ **Instrucciones**
- Guía completa de uso
- Descripción de cada categoría
- Consejos para un mejor control financiero

## 🚀 Formas de Usar la Planilla

### Opción 1: Generar archivo directamente (Ya generado)
```bash
node src/utils/generateExpensesExcel.js
```
Esto crea el archivo `Gastos_Personales.xlsx` en la raíz del proyecto.

### Opción 2: Generar con nombre personalizado
```bash
node src/utils/generateExpensesExcel.js MisGastos_2025.xlsx
```

### Opción 3: Usar la API (requiere servidor corriendo)

**Iniciar el servidor:**
```bash
npm start
```

**Descargar la planilla vía navegador:**
```
http://localhost:8080/api/expenses/download
```

**Generar archivo en el servidor:**
```
http://localhost:8080/api/expenses/generate
```

### Opción 4: Usar curl
```bash
# Descargar directamente
curl -O -J http://localhost:8080/api/expenses/download

# Generar en el servidor
curl http://localhost:8080/api/expenses/generate
```

## 📝 Cómo Usar la Planilla

1. **Abre el archivo** `Gastos_Personales.xlsx` con Excel, Google Sheets o LibreOffice

2. **Registra tus gastos** en la hoja "Gastos Mensuales":
   - Fecha en formato AAAA-MM-DD (ej: 2025-11-15)
   - Selecciona la categoría correspondiente
   - Describe el gasto
   - Ingresa el monto
   - Indica el método de pago

3. **Configura tu presupuesto** en la hoja "Presupuesto":
   - Ajusta los montos según tus ingresos
   - Los gastos reales se calculan automáticamente

4. **Revisa tu resumen** en la hoja "Resumen Anual":
   - Actualiza los totales mensuales
   - Compara con tu presupuesto

## 💡 Consejos

- ✅ Registra tus gastos diariamente
- ✅ Revisa tu presupuesto semanalmente
- ✅ Guarda copias de respaldo
- ✅ Ajusta las categorías según tus necesidades
- ✅ Usa las notas para detalles importantes

## 🔧 Integración con el Proyecto

La funcionalidad está integrada en tu aplicación Express:

- **Controlador:** `src/controllers/expenses.controller.js`
- **Router:** `src/router/expenses.router.js`
- **Utilidad:** `src/utils/generateExpensesExcel.js`
- **Endpoints:** `/api/expenses/download` y `/api/expenses/generate`

## 📦 Dependencia Instalada

- **xlsx**: Librería para generar archivos Excel (instalada automáticamente)

---

¡Tu planilla de gastos personales está lista para usar! 🎉
