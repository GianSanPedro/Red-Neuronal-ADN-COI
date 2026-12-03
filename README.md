# Red Neuronal ADN COI

> Trabajo final de Inteligencia Artificial · V14 AMD

Este proyecto **clasifica secuencias de ADN en grupos taxonómicos y especies** a partir de fragmentos de 540 bases del gen mitocondrial **COI** (citocromo c oxidasa, subunidad I). Las diferencias entre las secuencias de este gen permiten usarlo como código de barras para identificar especies animales.

El modelo combina **perfiles de referencia**, **redes convolucionales 1D (CNN)** y **capas recurrentes GRU**. Además de asignar un grupo y una especie del catálogo, puede responder «especie desconocida» dentro de un grupo conocido o «grupo desconocido».

[![Mapa de la filmina 2. La rama de grupo compara la entrada one-hot con el banco de perfiles, calcula el rechazo y elige un grupo. La rama de especie usa CNN, dos GRU y un filtro por grupo.](Presentaci%C3%B3n%20Clasificador%20COI/docs/mapa-arquitectura.png)](Presentaci%C3%B3n%20Clasificador%20COI/docs/mapa-arquitectura.png)

## Contenido

| Ruta | Qué incluye |
|---|---|
| [Notebook V14 AMD](Clasificacion_COI_V14_AMD.ipynb) | Preparación de datos, entrenamiento, validación y clasificación de secuencias. |
| [Dataset Final](Dataset%20Final/) | Secuencias de especies conocidas y catálogos de grupos y especies. |
| [Dataset Especie Desconocida](Dataset%20Especie%20Desconocida/) | Secuencias de especies nuevas de grupos conocidos. |
| [Dataset Grupos Desconocidos](Dataset%20Grupos%20Desconocidos/) | Secuencias de grupos externos al catálogo. |
| [Resultados V14 AMD](Resultados/V14_AMD/) | Modelo guardado, métricas, historiales, predicciones y gráficos de V14. |
| [Presentación Clasificador COI](Presentaci%C3%B3n%20Clasificador%20COI/) | Presentación web interactiva sobre la arquitectura y los resultados. |
| [Presentación en PDF](Presentaci%C3%B3n%20Clasificador%20COI.pdf) | Versión en PDF de la presentación. |

El notebook usa los archivos `entrenamiento.csv` de las tres carpetas de datos. Los README de cada dataset documentan su composición y procedencia. La carpeta `Fuentes` que mencionan pertenece al archivo de trabajo original.

Para que Git descargue también los CSV grandes y `checkpoint.pt` al clonar, instalá **Git LFS** antes.

## Fuentes de datos

El paquete público de BOLD de octubre de 2026 reunía **24,46 millones de secuencias**. Después de combinar y filtrar los datos de las distintas fuentes, el conjunto de entrenamiento de V14 quedó en **1.501.627 secuencias**.

| Fuente | Datos utilizados |
|---|---|
| [BOLD Systems](https://boldsystems.org/data/data-packages/) | Paquete público de octubre de 2026 y [colección de vertebrados de Zheng y Yu](https://zenodo.org/records/22054503). |
| [GenBank (NCBI)](https://www.ncbi.nlm.nih.gov/genbank/) | Registros públicos de secuencias de ADN. |
| [iBOL Europa](https://bge-barcoding.github.io/manual-curation/) | Colecciones curadas de registros BOLD por familia taxonómica. |
| [MIDORI2 GB273](https://datasetcatalog.nlm.nih.gov/dataset?q=0003302614) | Referencias de ADN mitocondrial derivadas de GenBank. |
| [BIOSCAN-5M](https://www.kaggle.com/datasets/zahragharaee/bioscan-5m) | Códigos de barras de ADN de insectos. |
| [California Insect Barcoding Initiative (CIBI)](https://datadryad.org/dataset/doi%3A10.5061/dryad.qrfj6q5zs) | Códigos de barras de ADN de insectos de California. |

## Abrir la presentación

Con Node.js instalado y disponible en `PATH`, ejecutá [Abrir Presentación Clasificador COI.cmd](Presentaci%C3%B3n%20Clasificador%20COI/Abrir%20Presentaci%C3%B3n%20Clasificador%20COI.cmd) dentro de la carpeta de la presentación. Desde una terminal, usá estos comandos.

```powershell
cd "Presentación Clasificador COI"
node server.mjs --abrir
```

El servidor usa los módulos incluidos en Node.js y abre la presentación en [localhost:8766](http://localhost:8766/).

## Usar el notebook

Abrí `Clasificacion_COI_V14_AMD.ipynb` con Jupyter o VS Code y ejecutalo desde la raíz del repositorio, para conservar las rutas relativas de los datasets y resultados.

Esta variante comprueba que PyTorch tenga soporte ROCm y detecte una GPU AMD. En Windows también requiere las cabeceras del paquete ROCm SDK Core (`_rocm_sdk_core`). El entorno de Python utiliza NumPy, pandas, Matplotlib, IPython y PyTorch. El notebook contiene la configuración específica de HIPRTC y MIOpen.

## Resultados de validación de V14

La corrida se evaluó con **69.346 secuencias de validación**. Las métricas se guardaron en [metricas_validacion.csv](Resultados/V14_AMD/metricas_validacion.csv).

| Métrica | Resultado |
|---|---:|
| Grupo correcto en especies conocidas | 99,57 % |
| Especie correcta en especies conocidas | 88,20 % |
| Grupo correcto en especies nuevas | 87,85 % |
| Grupo correcto y respuesta «especie desconocida» | 68,48 % |
| Respuesta «grupo desconocido» en grupos nuevos | 77,18 % |
| Precisión cuando devuelve un nombre de especie | 91,14 % |
| Acierto promedio de la respuesta completa en los tres casos | **77,95 %** |

### Pérdida y acierto por época

Las líneas punteadas marcan las épocas seleccionadas, **88** para grupo y **283** para especie.

[![Pérdida de entrenamiento y validación y aciertos de validación por caso en la rama de grupo](Resultados/V14_AMD/curvas_grupo.png)](Resultados/V14_AMD/curvas_grupo.png)

[![Pérdida de entrenamiento y validación y aciertos de la respuesta completa en la rama de especie](Resultados/V14_AMD/curvas_especie.png)](Resultados/V14_AMD/curvas_especie.png)

El archivo `checkpoint.pt` permite cargar los pesos de la corrida guardada para clasificar secuencias.
