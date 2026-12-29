# Práctica - Visualización de datos

**Menos accidentes, más colisiones** — Luis López Esteso · Máster de Ciencia de Datos, UOC

[Consultar la visualización interactiva](https://uoc-luislopezesteso.github.io/Practica-Visualizacion-de-datos/)

Análisis de la seguridad ferroviaria de 27 países europeos entre 2015 y 2025, a partir de los [Common Safety Indicators de ERA](https://www.era.europa.eu/domains/accident-incident/common-safety-indicators-csis). El reportaje examina la evolución de la tasa de accidentes y de colisiones, el caso español y los colectivos afectados.

## Proyecto

- [01_ETL.ipynb](notebooks/01_ETL.ipynb): preparación, validación y exportación de los datos.
- [02_EDA.ipynb](notebooks/02_EDA.ipynb): análisis exploratorio y exportación de las series para D3.js.
- `notebooks/`: además del código, contiene el [Excel original de ERA](notebooks/era-csi-data-2006-2025.xlsx) y el [dataset de referencia de la PRA 1](notebooks/era-csi-clean.csv).
- CSV en la raíz: cinco tablas procesadas utilizadas en el análisis y la visualización.
- [docs/](docs/): reportaje en HTML, CSS y JavaScript, publicado mediante GitHub Pages.

## Reproducción

1. Instalar las dependencias con `python -m pip install -r requirements.txt`.
2. Ejecutar el notebook 01. Los archivos de entrada ya están incluidos en `notebooks/`; el ETL exporta los CSV a la raíz.
3. Ejecutar el notebook 02 (también puede ejecutarse directamente con los CSV incluidos). Su última celda actualiza `docs/js/datos.js`.
4. Abrir `docs/index.html` en el navegador.

Los notebooks recogen los controles de calidad y limitaciones. El ETL genera también el [diccionario de variables](notebooks/diccionario_variables.csv), con las definiciones, unidades, procedencia y reglas de agregación. Los créditos, fuentes y el uso de IA figuran en el [reportaje](https://uoc-luislopezesteso.github.io/Practica-Visualizacion-de-datos/#fuentes).

Código de la web: [MIT](docs/LICENSE). D3.js: [ISC](docs/js/d3-LICENSE). Los datos originales de ERA se reproducen con atribución según su [aviso de derechos de autor](https://www.era.europa.eu/content/disclaimer-and-copyright-notice). Las fotografías y logotipos conservan sus propias condiciones.
