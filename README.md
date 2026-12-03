# Red Neuronal ADN COI

> Trabajo final de Inteligencia Artificial · V14 AMD

Este proyecto **clasifica secuencias de ADN en grupos taxonómicos y especies** a partir de fragmentos de 540 bases del gen mitocondrial **COI** (citocromo c oxidasa, subunidad I). Las diferencias entre las secuencias de este gen permiten usarlo como código de barras para identificar especies animales. [Referencia de GenBank](https://www.ncbi.nlm.nih.gov/genbank/barcode/)

El modelo combina **perfiles de referencia**, **redes convolucionales 1D (CNN)** y **capas recurrentes GRU**. Además de asignar un grupo y una especie del catálogo, puede responder «especie desconocida» dentro de un grupo conocido o «grupo desconocido».

## Cómo funciona

```mermaid
flowchart TD
    ADN["Fragmento COI · 540 bases"] --> G["Rama de grupo · comparación con perfiles"]
    G -->|Grupo conocido| E["Rama de especie · CNN + GRU"]
    G -->|Grupo desconocido| R["Especie sin evaluar"]
    E --> F["Filtro de candidatas del grupo"]
    F --> S["Nombre de especie o especie desconocida"]
```

1. **Rama de grupo.** Cada perfil se construye con la base más frecuente en cada posición entre las secuencias de entrenamiento de una especie. El modelo compara la secuencia de entrada con esos perfiles, pondera cada posición con pesos aprendidos y toma la mejor coincidencia de cada grupo. Una red densa usa el mejor puntaje y su distancia al segundo para calcular el puntaje de «grupo desconocido».
2. **Rama de especie.** Tres bloques convolucionales detectan patrones locales y dos GRU analizan cómo se organizan a lo largo del fragmento. La red resume los estados de la segunda GRU mediante máximos y promedios, y usa ese resumen para puntuar especies. El grupo predicho determina qué especies compiten, junto con la opción «especie desconocida» de ese grupo.

## Contenido

| Ruta | Qué incluye |
|---|---|
| [Notebook V14 AMD](Clasificacion_COI_V14_AMD.ipynb) | Preparación de datos, entrenamiento, validación y clasificación de secuencias. |
| [Dataset Final](Dataset%20Final/) | Secuencias de especies conocidas y catálogos de grupos y especies. |
| [Dataset Especie Desconocida](Dataset%20Especie%20Desconocida/) | Secuencias de especies nuevas de grupos conocidos. |
| [Dataset Grupos Desconocidos](Dataset%20Grupos%20Desconocidos/) | Secuencias de grupos externos al catálogo. |
| [Resultados V14 AMD](Resultados/V14_AMD/) | Modelo guardado, métricas, historiales, predicciones y gráficos de V14. |
| [Presentación Clasificador COI](Presentaci%C3%B3n%20Clasificador%20COI/) | Presentación web interactiva sobre la arquitectura y los resultados. |

El notebook usa los archivos `entrenamiento.csv` de las tres carpetas de datos. Los README de cada dataset documentan su composición y procedencia. La carpeta `Fuentes` que mencionan pertenece al archivo de trabajo original.

Para que Git descargue también los CSV grandes y `checkpoint.pt` al clonar, instalá **Git LFS** antes.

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

Las épocas seleccionadas fueron la **88** para grupo y la **283** para especie. Podés verlas en las [curvas de la rama de grupo](Resultados/V14_AMD/curvas_grupo.png) y en las [curvas de la rama de especie](Resultados/V14_AMD/curvas_especie.png).

El archivo `checkpoint.pt` permite cargar los pesos de la corrida guardada para clasificar secuencias.
