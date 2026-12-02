# LSM Hub
Aplicación estática mobile-first. Carga manual del XLSX, sin servidor ni servicios externos. Los datos y mediciones se guardan en el navegador. No subir archivos corporativos al repositorio.

## GitHub Pages
Subir `index.html`, `.nojekyll`, `.gitignore` y `README.md` a la raíz del repositorio. En Settings > Pages elegir Deploy from a branch > main > /(root) > Save. El sitio normalmente es público; publicar solo código autorizado, nunca el Excel.

## Cronómetros
Cada cliente tiene un cronómetro independiente. El primer toque en Inicio lo arranca y el segundo guarda una única vuelta sin detenerlo. Finalizar congela el tiempo total. Se puede finalizar sin registrar una vuelta. Nueva toma pide confirmación dentro de la app. CSV exporta vueltas y totales de filas completas. Los cronómetros de la versión anterior no se migran porque su lógica era diferente.
"# lsm-hub" 
