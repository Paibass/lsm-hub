# LSM Hub

Aplicación web para el trabajo diario de los coordinadores de Marketing LSM de KFC, pensada para su uso desde el celular.

- **Horarios:** consulta de horarios personales y agenda mensual.
- **Toma de tiempos:** 10 cronómetros independientes, con vuelta, tiempo total y reinicio individual o general.
- **Calendario LSM:** campañas, aperturas y eventos.
- **Perfil:** supervisores y locales asignados a cada coordinador.

Los datos se obtienen mediante la carga del Excel y se almacenan en el navegador. El archivo original no se modifica ni se envía a un servidor.

## Uso local

Servir la carpeta con `python -m http.server 8000` y abrir `http://localhost:8000`, o usar Live Server en VS Code. No requiere instalar dependencias de JavaScript ni compilar. Los módulos ES necesitan HTTP/HTTPS, no abrir `index.html` directamente como archivo.

## GitHub Pages

Subir el contenido de esta carpeta a la raíz del repositorio y habilitar Pages desde `main` / `(root)`. No subir el Excel corporativo.
