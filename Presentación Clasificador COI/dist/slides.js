// Cada elemento es una diapositiva. B indica la cantidad de secuencias del lote.
const slides = [
  {
    "kind": "cover",
    "chapter": "portada",
    "title": "Arquitectura del clasificador COI",
    "intro": "Un fragmento de 540 bases pasa por dos ramas para elegir un grupo y decidir qué especie puede asignarse."
  },
  {
    "kind": "architecture",
    "chapter": "datos",
    "title": "Mapa general de la arquitectura",
    "intro": "Con los pesos ya entrenados, la rama de grupo se ejecuta primero y decide si se evalúa la especie.",
    "cases": ["Especie conocida", "Especie nueva", "Grupo externo"],
    "nodes": {
      "entrada": {
        "label": "Entrada one-hot",
        "shape": "4 × 540",
        "tone": "datos",
        "title": "Secuencia en one-hot",
        "detailShape": "4 canales × 540 posiciones",
        "details": [
          "El one-hot codifica cada base en uno de los cuatro canales A, C, G y T.",
          "La rama de grupo recibe esa secuencia codificada y la compara con el banco de perfiles."
        ]
      },
      "banco-perfiles": {
        "label": "Banco de perfiles",
        "shape": "Preparación previa",
        "tone": "perfiles",
        "title": "Armado del banco de perfiles",
        "detailShape": "10.875 perfiles · 540 bases por perfil",
        "details": [
          "Se prepara de antemano con las secuencias de entrenamiento de especies conocidas.",
          "Por cada especie se guarda la base más frecuente en cada posición y el grupo al que pertenece."
        ]
      },
      "perfiles": {
        "label": "Comparar perfiles",
        "shape": "10.875 perfiles → 148 grupos",
        "tone": "grupo",
        "title": "Comparación con perfiles",
        "detailShape": "10.875 perfiles → 148 puntajes",
        "details": [
          "La rama de grupo compara el one-hot con cada perfil y pondera las coincidencias por posición.",
          "Cada grupo conserva el mayor puntaje entre sus perfiles.",
          "Los dos puntajes más altos se usan para calcular el rechazo."
        ]
      },
      "red-rechazo": {
        "label": "Red densa de rechazo",
        "shape": "2 → 16 → 1",
        "tone": "grupo",
        "title": "Red densa de rechazo",
        "detailShape": "2 señales → 16 (ReLU) → 1 ajuste",
        "details": [
          "Recibe el mejor puntaje menos 85 y la diferencia entre los dos mejores.",
          "La red devuelve un ajuste que se suma al mejor puntaje. Ese valor se agrega como puntaje de «grupo desconocido»."
        ]
      },
      "grupo": {
        "label": "Elegir grupo",
        "shape": "Mayor de 149 puntajes",
        "tone": "grupo",
        "title": "Elección de grupo",
        "detailShape": "148 grupos conocidos + 1 opción de rechazo",
        "details": [
          "Se comparan los 148 puntajes del catálogo con el de «grupo desconocido». Gana el mayor."
        ]
      },
      "cnn": {
        "label": "CNN",
        "shape": "192 × 67",
        "tone": "especie",
        "title": "Tres bloques convolucionales",
        "detailShape": "4 × 540 → 192 × 67",
        "details": [
          "Si gana un grupo conocido, la CNN recibe el one-hot original de la secuencia.",
          "Cada bloque aplica dos convoluciones con BatchNorm y ReLU, seguidas de MaxPool(2).",
          "La salida se organiza en 67 pasos de 192 valores para las GRU."
        ]
      },
      "gru": {
        "label": "GRU × 2",
        "shape": "67 × 192",
        "tone": "especie",
        "title": "Dos GRU y pooling global",
        "detailShape": "67 × 192 → 384 valores",
        "details": [
          "Las dos GRU de 192 unidades recorren los 67 pasos.",
          "De cada unidad de la segunda GRU se toma el máximo y el promedio a lo largo de los pasos.",
          "Se juntan los dos vectores y sus 384 valores pasan a las densas."
        ]
      },
      "salida": {
        "label": "Densas + filtro",
        "shape": "384 → 128 → 11.024",
        "tone": "decision",
        "title": "Densas y filtro por grupo",
        "detailShape": "384 → 128 → 11.024 categorías",
        "details": [
          "Las densas reciben los 384 valores y producen 11.024 puntajes.",
          "Con el grupo elegido se conservan sus especies y su opción «especie desconocida». Gana el mayor puntaje permitido."
        ]
      },
      "respuesta": {
        "label": "Respuesta final",
        "tone": "decision",
        "title": "Respuesta final"
      }
    }
  },
  {
    "kind": "table",
    "chapter": "datos",
    "title": "Datos de entrada y particiones",
    "intro": "Las tres carpetas distinguen especies conocidas, especies nuevas de grupos del catálogo y grupos externos.",
    "illustration": "antarctic",
    "blocks": [
      {
        "title": "Secuencias por partición",
        "input": "Filas de las tres carpetas con el caso ya asignado.",
        "process": [
          "Se reúnen los datos y se cuentan las secuencias de cada caso."
        ],
        "output": "Las bases van al one-hot. Las fichas aportan etiquetas y pesos."
      }
    ],
    "table": [
      [
        "Caso",
        "Entrenamiento",
        "Validación"
      ],
      [
        "Especie conocida",
        "1.030.599",
        "53.381"
      ],
      [
        "Especie nueva",
        "316.404",
        "14.964"
      ],
      [
        "Grupo externo",
        "154.624",
        "1.001"
      ],
      [
        "Total",
        "1.501.627",
        "69.346"
      ]
    ],
    "caption": "El catálogo reúne 148 grupos y 10.875 especies conocidas. Se reservan 10 grupos externos completos para validación."
  },
  {
    "kind": "onehot",
    "chapter": "datos",
    "title": "Codificación de la secuencia",
    "intro": "Cambiá las primeras tres bases del ejemplo para ver qué canal se activa en cada posición.",
    "blocks": [
      {
        "title": "Secuencia de COI",
        "input": "El fragmento de texto de una fila del CSV.",
        "process": [
          "Se comprueba que tenga 540 letras A, C, G o T."
        ],
        "output": "Las 540 bases de cada secuencia pasan al codificador one-hot."
      },
      {
        "title": "Matriz one-hot",
        "input": "Las 540 letras de la secuencia validada.",
        "process": [
          "Activa con un 1 el canal de la base de cada posición."
        ],
        "output": "Tensor [B, 4, 540] en float32 para las dos ramas."
      }
    ],
    "caption": "B es la cantidad de secuencias del lote. El ejemplo muestra tres posiciones del tensor final."
  },
  {
    "kind": "table",
    "chapter": "datos",
    "title": "Cómo se calcula el error de una secuencia",
    "equalColumns": true,
    "bottomIllustration": "mantis",
    "intro": "La etiqueta de grupo de cada secuencia es el número guardado para ella en el vector de grupo. Para una secuencia de un grupo externo, ese número es 148 («grupo desconocido»).",
    "blocks": [
      {
        "title": "De los puntajes al error",
        "process": [
          {
            "bullets": [
              "Durante el entrenamiento, la red calcula 149 puntajes por secuencia, uno por categoría de grupo.",
              "Softmax convierte esos puntajes en probabilidades de pertenencia que suman 100 %.",
              "La entropía cruzada calcula el error con la probabilidad de pertenencia que la red le asignó al grupo *Target* de esa secuencia."
            ]
          },
          {
            "text": "Error = −ln(probabilidad del grupo esperado)",
            "formula": true
          }
        ]
      },
      {
        "title": "Una secuencia de Acrida cinerea",
        "process": [
          "Esta secuencia tiene etiqueta de grupo 1 (Acrididae). El cálculo usa la probabilidad que la red le asignó a Acrididae. Cuanto menor es esa probabilidad, mayor es el error."
        ]
      }
    ],
    "tableClass": "label-table",
    "table": [
      ["Probabilidad que la red da a Acrididae", "Error de esa secuencia"],
      ["80 %", "−ln(0,80) ≈ 0,22"],
      ["20 %", "−ln(0,20) ≈ 1,61"]
    ],
    "caption": "Esta cuenta es la entropía cruzada por secuencia. ln indica el logaritmo natural."
  },
  {
    "kind": "parallel",
    "chapter": "datos",
    "title": "Por qué un grupo grande cuenta más",
    "intro": "En el promedio simple del lote, sumamos los errores de todos los grupos y dividimos por el total de secuencias. Cada una cuenta igual.",
    "introBullets": [
      "La red ajusta sus parámetros al final de cada lote para reducir la pérdida.",
      "Una época es una pasada por todos los lotes.",
      "La pérdida de la época promedia los errores de todas las secuencias de esa pasada."
    ],
    "blocks": [
      {
        "title": "El promedio de 105 secuencias",
        "process": [
          "Las secuencias son de especies conocidas.",
          {
            "bullets": [
              "Acrididae (70 secuencias)",
              "Aphididae (35 secuencias)"
            ]
          },
          "Supongamos un error de 5 por secuencia.",
          {
            "bullets": [
              "Acrididae aporta 70 × 5 = 350",
              "Aphididae aporta 35 × 5 = 175"
            ]
          },
          {
            "text": "Promedio = (350 + 175) ÷ 105 = 5",
            "formula": true
          }
        ]
      },
      {
        "title": "Si baja el error de Acrididae",
        "process": [
          "Supongamos que el error de Acrididae baja de 5 a 4 por secuencia.",
          {
            "bullets": [
              "Acrididae aporta 70 × 4 = 280",
              "Aphididae aporta 35 × 5 = 175"
            ]
          },
          "Dividimos por el total de secuencias del lote:",
          {
            "text": "Nuevo promedio = (280 + 175) ÷ 105 ≈ 4,33",
            "formula": true
          }
        ]
      }
    ],
    "summary": "Acrididae aporta al promedio el error de 70 secuencias y Aphididae, el de 35. Por eso una misma mejora por secuencia tiene más efecto en el promedio cuando ocurre en el grupo grande."
  },
  {
    "kind": "table",
    "chapter": "datos",
    "title": "Cómo se reparten los pesos",
    "equalColumns": true,
    "intro": "En el promedio simple, los grupos con más secuencias influyen más en la pérdida. Para equilibrarlos, damos el mismo peso total a los grupos de cada caso. Fijamos los porcentajes como hiperparámetros según cuánta **importancia** le damos a cada caso.",
    "blocks": [
      {
        "title": "Del peso total a cada caso",
        "process": [
          "Si tuviésemos 400 secuencias de entrenamiento en la rama de grupo, calcularíamos los pesos antes de armar los lotes.",
          {
            "bullets": [
              { "label": "Especies conocidas (35 %)", "calculation": "400 × 0,35 = 140" },
              { "label": "Especies nuevas (25 %)", "calculation": "400 × 0,25 = 100" },
              { "label": "Grupos externos (40 %)", "calculation": "400 × 0,40 = 160" }
            ]
          },
          "Los valores calculados se reparten en partes iguales entre los grupos de su caso."
        ]
      },
      {
        "title": "Del caso a cada secuencia",
        "process": [
          "Supongamos que 105 de las 400 son de **especies conocidas**.",
          {
            "bullets": [
              "Con dos grupos, cada uno recibe 140 ÷ 2 = 70.",
              "Dividimos 70 por la cantidad de secuencias del grupo."
            ]
          }
        ]
      }
    ],
    "tableClass": "label-table",
    "table": [
      ["Grupo", "Secuencias", "Peso por secuencia", "Peso total"],
      ["Acrididae", "70", "70 ÷ 70 = 1", "70 × 1 = 70"],
      ["Aphididae", "35", "70 ÷ 35 = 2", "35 × 2 = 70"]
    ],
    "summary": [
      "El peso se calcula por secuencia antes de armar los lotes, según su caso y su grupo. Al entrenar, se suma el error de cada **secuencia** multiplicado por su **peso** y se divide una sola vez por la cantidad total de secuencias del lote."
    ]
  },
  {
    "kind": "branch",
    "chapter": "datos",
    "title": "Bifurcación de la entrada",
    "intro": "Cada rama usa sus propios *Targets* y pesos para calcular la pérdida.",
    "blocks": [
      {
        "title": "Datasets",
        "input": "Un lote de B secuencias de 540 bases cada una.",
        "output": "Tensor one-hot [B, 4, 540]\nRango 3"
      },
      {
        "title": "1. Grupo",
        "input": "Tensor one-hot y banco de perfiles de referencia.",
        "process": [
          "Compara la secuencia con los perfiles y calcula el rechazo."
        ],
        "output": "149 puntajes por secuencia para la pérdida y la decisión de grupo.\nSoftmax convierte esos puntajes en probabilidades de pertenencia.",
        "chapter": "grupo"
      },
      {
        "title": "2. Especie",
        "input": "Tensor one-hot de la secuencia.",
        "process": [
          "La CNN–GRU extrae patrones y calcula puntajes por especie."
        ],
        "output": "11.024 puntajes para la pérdida de especie y el filtro final por grupo.\nSoftmax calcula probabilidades de pertenencia tras el filtro.",
        "chapter": "especie"
      }
    ],
    "caption": "En la rama de especie se analiza el grado de pertenencia de cada secuencia a las especies del **grupo** que obtuvo mayor probabilidad en la rama de grupo. Las secuencias que la rama de grupo marca como «grupo desconocido» quedan sin evaluar en especie."
  },
  {
    "kind": "flow",
    "chapter": "grupo",
    "title": "Un perfil de referencia por especie",
    "intro": "El perfil sirve como referencia para comparar una secuencia con cada especie conocida.",
    "bottomIllustration": "otters",
    "blocks": [
      {
        "title": "Base más frecuente por posición",
        "chapter": "datos",
        "process": [
          {
            "table": [
              ["Posición", "1", "2", "3"],
              ["Secuencia 1", "A", "G", "T"],
              ["Secuencia 2", "A", "G", "C"],
              ["Secuencia 3", "C", "G", "T"],
              ["Perfil", "A", "G", "T"]
            ],
            "tableClass": "label-table profile-table",
            "caption": "Secuencias y perfil de una especie"
          },
          {
            "text": "P[s,j] = argmax sobre c de conteo(s,j,c)",
            "formula": true
          }
        ]
      },
      {
        "title": "Banco de perfiles",
        "alignLabels": true,
        "input": "Los perfiles de las 10.875 especies conocidas y el grupo al que pertenece cada especie.",
        "process": [
          "Codifica cada perfil en one-hot y junta sus 4 canales de 540 posiciones en un vector de 4 × 540 = 2.160 valores."
        ],
        "output": "El número de especie i es el índice común.\nLa fila i de la matriz [10.875, 2160] guarda su perfil.\nLa posición i del vector grupo_por_perfil guarda su número de grupo."
      }
    ]
  },
  {
    "kind": "flow",
    "chapter": "grupo",
    "title": "Parecido entre la muestra y cada perfil",
    "blocks": [
      {
        "title": "Contar las coincidencias",
        "chapter": "datos",
        "process": [
          "Cada letra igual suma **1**. Cada letra distinta suma **0**.",
          {
            "table": [
              ["Posición", "1", "2", "3", "Coincidencias"],
              ["Muestra ACT", "A", "C", "T", "—"],
              ["Perfil AGT", "A", "G", "T", "1 + 0 + 1 = 2"],
              ["Perfil ACC", "A", "C", "C", "1 + 1 + 0 = 2"]
            ],
            "caption": "Conteo de coincidencias entre ACT y los perfiles AGT y ACC"
          }
        ]
      },
      {
        "title": "Sumar el peso de cada coincidencia",
        "chapter": "datos",
        "process": [
          "Algunas posiciones ayudan más a distinguir grupos.",
          {
            "table": [
              ["Perfil", "1 (peso 2)", "2 (peso 1)", "3 (peso 3)", "Puntaje"],
              ["AGT", "2 × 1", "1 × 0", "3 × 1", "2 + 0 + 3 = 5"],
              ["ACC", "2 × 1", "1 × 1", "3 × 0", "2 + 1 + 0 = 3"]
            ],
            "caption": "Puntajes de parecido con ACT usando pesos de 2, 1 y 3 por posición"
          },
          "El producto escalar con el one-hot suma estos aportes."
        ]
      }
    ],
    "summary": [
      "**El puntaje resultante va de 0 a 540**",
      {
        "bullets": [
          "Los pesos se **aprenden durante el entrenamiento**, pueden ser **fraccionarios** y se comparten entre todas las muestras y perfiles.",
          "Los **540 pesos siempre suman 540**. Cuando unas posiciones ganan peso, otras lo pierden.",
          "Cada muestra obtiene **10.875 puntajes**, uno por perfil de especie conocida. Un lote de B muestras produce un **tensor [B, 10.875]**."
        ]
      }
    ]
  },
  {
    "kind": "parallel",
    "chapter": "grupo",
    "title": "θ y el aprendizaje de los pesos",
    "intro": "Entrenar consiste en ajustar números para reducir la pérdida. Aquí se entrena directamente el vector θ.",
    "blocks": [
      {
        "title": "Qué es θ y cuándo se usa",
        "process": [
          {
            "bullets": [
              "Tras armar los perfiles, se crea **θ con 540 parámetros entrenables**, uno por posición, inicializados en **0**.",
              "Softmax transforma θ en valores positivos que suman 1."
            ]
          },
          {
            "text": "pesos por posición (vector) = 540 × Softmax(θ)",
            "formula": true
          },
          {
            "bullets": [
              "Como θ empieza en cero en todas las posiciones, Softmax asigna 1/540 a cada una. Al aplicar la fórmula, cada peso inicial vale 1.",
              "**Antes de cada comparación**, los pesos multiplican las posiciones del one-hot de la muestra.",
              "Todas las muestras y perfiles comparten el mismo vector θ."
            ]
          }
        ]
      },
      {
        "title": "Ajuste después de cada lote",
        "process": [
          {
            "bullets": [
              "Con los pesos actuales se comparan las muestras con los perfiles y se calculan los **puntajes de grupo**.",
              "Se calcula la entropía cruzada con los *Targets* de grupo. Cada error se multiplica por su **peso por secuencia** de la filmina 7 y se promedia.",
              "**backward()** calcula el gradiente, que indica cómo cambiar θ para reducir la pérdida del lote.",
              "Con ese gradiente, **Adam** (tasa de aprendizaje **0,001**) ajusta θ. El lote siguiente utiliza los nuevos pesos."
            ]
          }
        ]
      }
    ],
    "caption": "La capa densa que aparece después aprende el rechazo de «grupo desconocido» y se ajusta con esta misma pérdida."
  },
  {
    "kind": "flow",
    "chapter": "grupo",
    "title": "Del puntaje por perfil al puntaje por grupo",
    "intro": "Se decide qué perfiles pueden competir y luego se toma el mejor de cada grupo.",
    "rightIllustration": "platypus",
    "blocks": [
      {
        "title": "Máscara del perfil propio",
        "alignLabels": true,
        "input": [
          "**Matriz [B, 10.875]**. B es la cantidad de muestras del lote. Cada fila contiene los puntajes de una muestra frente a los 10.875 perfiles.",
          "**Vector [B] con el índice del perfil propio**. Para cada muestra guarda la columna del perfil de su especie."
        ],
        "process": [
          "Se utiliza una máscara para ignorar, al buscar el máximo, el puntaje del perfil de la especie *Target* de la secuencia analizada.",
          "Al ignorarlo, el modelo aprende a reconocer su grupo **apoyándose en los perfiles de otras especies del mismo grupo**."
        ],
        "output": "Matriz [B, 10.875] con los puntajes que pasan al máximo por grupo, con la máscara aplicada."
      },
      {
        "title": "Máximo por grupo y escala",
        "alignLabels": true,
        "input": "Matriz [B, 10.875] con los puntajes por perfil que dejó la máscara.",
        "process": [
          "Se toma el máximo dentro de cada grupo y se divide por 540 × τ, con τ = 0,01.",
          {
            "text": "G[b,g] = máximo del grupo g / (540 × τ)",
            "formula": true
          },
          {
            "label": "Ejemplo",
            "text": "El mejor grupo queda en 496,8 / 5,4 = 92."
          }
        ],
        "output": "Matriz [B, 148] con un puntaje por muestra y grupo, de 0 a 100. Alimenta el cálculo del rechazo."
      }
    ]
  },
  {
    "kind": "rejection",
    "chapter": "grupo",
    "title": "La salida de grupo desconocido",
    "intro": "Los dos puntajes más altos del catálogo indican qué tan fuerte es la mejor coincidencia y cuánto supera a la segunda.",
    "blocks": [
      {
        "title": "Dos señales para el rechazo",
        "alignLabels": true,
        "input": "Matriz [B, 148] con un puntaje por muestra y grupo. Es el máximo entre los perfiles del grupo.",
        "process": [
          {
            "text": "**r** = [m − 85, m − m₂]\n  = [92 − 85, 92 − 88] = [7, 4]",
            "formula": true
          },
          {
            "bullets": [
              "**m** es el mayor puntaje de grupo y **m₂** es el segundo mayor.",
              "**m − 85** mide la distancia al valor de referencia.",
              "**m − m₂** mide el margen."
            ]
          }
        ],
        "output": "B vectores **`r`**, uno por muestra, para la red de rechazo."
      },
      {
        "title": "Red densa de rechazo",
        "alignLabels": true,
        "input": "Las dos señales de **`r`** y el máximo del catálogo `m`.",
        "process": [
          "La primera densa tiene 16 neuronas con ReLU.",
          "La segunda, de una neurona, hace una combinación ponderada y devuelve el ajuste Δ.",
          {
            "text": "z[desconocido] = z[148] = m + Δ",
            "formula": true
          }
        ],
        "output": "Matriz [B, 149] con un vector `z` por muestra, formado por 148 puntajes de grupos conocidos y uno de «grupo desconocido»."
      }
    ],
    "caption": "«Grupo desconocido» gana cuando m + Δ supera a m."
  },
  {
    "kind": "flow",
    "chapter": "grupo",
    "title": "Entrenamiento de la rama de grupo",
    "intro": "La pérdida junta los puntajes que produjo la secuencia con su *Target* y su peso.",
    "blocks": [
      {
        "title": "Pérdida ponderada",
        "alignLabels": true,
        "input": "Matriz z [B, 149] de puntajes de grupo, *Target* de grupo T[i] de la secuencia y peso w[i] del reparto.",
        "process": [
          "La entropía cruzada CE mide el error en la categoría esperada.",
          {
            "text": ["CE[i] = −log(", { "highlight": "softmax(z[i])[" }, "T[i]", { "highlight": "]" }, ")"],
            "formula": true
          },
          {
            "text": ["CE[i] = −log(", { "highlight": "probabilidad del grupo *Target*" }, ")"],
            "formula": true
          },
          {
            "text": "R = (∑ⱼ (wpos[j] − 1)²) / 540",
            "formula": true
          },
          {
            "text": "L = (∑ᵢ w[i] * CE[i]) / B + 0,10 * R",
            "formula": true
          }
        ],
        "output": "Una pérdida escalar L"
      },
      {
        "title": "Actualización con Adam",
        "process": [
          {
            "bullets": [
              "**backward()** calcula los gradientes de **L** respecto de los parámetros.",
              "**Adam** usa esos gradientes para actualizar los **540 parámetros θ de posición** y los **pesos y sesgos de las densas de rechazo**. Tasa: **0,001**.",
              "El **siguiente lote** usa esos parámetros actualizados."
            ]
          },
          "Hasta **512 secuencias por lote**, durante **200 épocas**."
        ]
      }
    ],
    "caption": [
      "**wpos[j]** es el peso aprendido de la posición j. j recorre de 0 a 539.",
      "**R** mide qué tan desigual quedó el reparto de importancia entre las posiciones del ADN.",
      "La pérdida escalar **L** suma el promedio de los errores ponderados y **0,10** veces **R**."
    ]
  },
  {
    "kind": "flow",
    "chapter": "grupo",
    "title": "Validación y congelamiento de grupo",
    "intro": "Al cerrar una época, se predice el grupo de las 69.346 secuencias de validación en lotes de hasta 2.048.",
    "rightIllustration": "peafowl",
    "blocks": [
      {
        "title": "Acierto por caso",
        "alignLabels": true,
        "input": "Los 149 puntajes por secuencia de validación y su *Target* de grupo.",
        "process": [
          "Se elige el índice de mayor puntaje. Cuenta como acierto cuando coincide con el *Target* de grupo."
        ],
        "output": {
          "text": "Tres porcentajes de acierto de grupo, uno para cada caso:",
          "bullets": [
            "Especies conocidas",
            "Especies nuevas de grupos conocidos",
            "Grupos externos"
          ],
          "after": "Se calcula el promedio de los tres porcentajes y se elige la época con el promedio más alto."
        }
      },
      {
        "title": "Selección de la mejor época",
        "alignLabels": true,
        "input": "El promedio de los tres porcentajes de acierto y la pérdida de validación de cada época.",
        "process": [
          "Se elige la época con el mayor promedio. Si hay empate, se elige la de menor pérdida de validación."
        ],
        "output": "La época elegida y sus parámetros de grupo, restaurados y congelados."
      }
    ],
    "leftCaption": [
      "En la corrida guardada se eligió la época 88.",
      "Grupo aceptó 66.824 de las 69.346 secuencias de validación."
    ]
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Convoluciones y pooling del bloque 1",
    "intro": "El primer bloque de especie busca patrones en las 540 posiciones de la secuencia.",
    "bottomIllustration": "morphos",
    "blocks": [
      {
        "title": "Dos convoluciones 1D",
        "alignLabels": true,
        "input": "El one-hot de las secuencias del lote, con forma [B, 4, 540].",
        "process": [
          "Aplica dos Conv1d, cada una seguida de BatchNorm1d y ReLU.",
          {
            "label": "Conv 1",
            "text": "4 a 64 canales, filtro de 7 posiciones, padding\u00a03."
          },
          {
            "label": "Conv 2",
            "text": "64 a 64 canales, filtro de 5 posiciones, padding\u00a02."
          },
          "Ambas usan stride 1, dilatación 1 y carecen de sesgo."
        ],
        "output": "[B, 64, 540] de activaciones para el max pooling."
      },
      {
        "title": "Max pooling local",
        "alignLabels": true,
        "input": "Las activaciones [B, 64, 540] de las convoluciones.",
        "process": [
          "Por canal toma el mayor valor de cada par. Usa ventana 2, stride 2 y padding 0.",
          {
            "text": "Longitud de salida = ⌊540 / 2⌋ = 270",
            "formula": true
          },
          {
            "label": "Ejemplo",
            "text": {
              "text": "max(2, 5) = 5",
              "formula": true
            }
          }
        ],
        "output": "[B, 64, 270] que alimenta las convoluciones del bloque 2."
      }
    ]
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Convoluciones y pooling del bloque 2",
    "intro": "El segundo bloque combina los mapas del pooling anterior para producir más canales.",
    "bottomIllustration": "crocodiles",
    "blocks": [
      {
        "title": "Dos convoluciones 1D",
        "alignLabels": true,
        "input": "Los mapas del max pooling del bloque 1, con forma [B, 64, 270].",
        "process": [
          "Aplica dos Conv1d, cada una seguida de BatchNorm1d y ReLU.",
          {
            "label": "Conv 1",
            "text": "64 a 128 canales, filtro de 5 posiciones, padding\u00a02."
          },
          {
            "label": "Conv 2",
            "text": "128 a 128 canales, filtro de 5 posiciones, padding\u00a02."
          },
          "Ambas usan stride 1, dilatación 1 y carecen de sesgo."
        ],
        "output": "[B, 128, 270] de activaciones para el max pooling."
      },
      {
        "title": "Max pooling local",
        "alignLabels": true,
        "input": "Las activaciones [B, 128, 270] de las convoluciones.",
        "process": [
          "Por canal toma el mayor valor de cada par. Usa ventana 2, stride 2 y padding 0.",
          {
            "text": "Longitud de salida = ⌊270 / 2⌋ = 135",
            "formula": true
          }
        ],
        "output": "[B, 128, 135] que alimenta las convoluciones del bloque 3."
      }
    ]
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Convoluciones y pooling del bloque 3",
    "intro": "El último bloque convolucional deja 67 posiciones que se leerán como pasos de la GRU.",
    "bottomIllustration": "hummingbirds",
    "blocks": [
      {
        "title": "Dos convoluciones 1D",
        "alignLabels": true,
        "input": "Los mapas del max pooling del bloque 2, con forma [B, 128, 135].",
        "process": [
          "Aplica dos Conv1d, cada una seguida de BatchNorm1d y ReLU.",
          {
            "label": "Conv 1",
            "text": "128 a 192 canales, filtro de 5 posiciones, padding\u00a02."
          },
          {
            "label": "Conv 2",
            "text": "192 a 192 canales, filtro de 3 posiciones, padding\u00a01."
          },
          "Ambas usan stride 1, dilatación 1 y carecen de sesgo."
        ],
        "output": "[B, 192, 135] de activaciones para el max pooling."
      },
      {
        "title": "Max pooling local",
        "alignLabels": true,
        "input": "Las activaciones [B, 192, 135] de las convoluciones.",
        "process": [
          "Por canal toma el mayor valor de cada par. Usa ventana 2, stride 2 y padding 0.",
          {
            "text": "Longitud de salida = ⌊135 / 2⌋ = 67",
            "formula": true
          }
        ],
        "output": "[B, 192, 67] que alimenta el cambio de ejes que prepara la primera GRU."
      }
    ]
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Transposición y primera GRU",
    "intro": "La CNN ordena canales antes de posiciones. Las GRU leen una secuencia de pasos, cada uno con sus características.",
    "bottomIllustration": "culpeos",
    "blocks": [
      {
        "title": "Cambio de ejes",
        "alignLabels": true,
        "input": "Los mapas [B, 192, 67] del último max pooling.",
        "process": [
          "transpose(1, 2) pone las 67 posiciones antes de los 192 canales. contiguous() deja el tensor contiguo en memoria."
        ],
        "output": "[B, 67, 192] para que la primera GRU lea 192 valores por paso."
      },
      {
        "title": "Primera GRU",
        "alignLabels": true,
        "input": "Los 67 pasos de 192 valores que dejó el cambio de ejes.",
        "process": [
          "Una capa recorre los pasos en orden. Parte de un estado de 192 ceros y lo actualiza en cada paso."
        ],
        "output": "[B, 67, 192] con un estado por paso. La segunda GRU recibe los 67 estados."
      }
    ]
  },
  {
    "kind": "parallel",
    "chapter": "especie",
    "title": "Segunda GRU y actualización del estado",
    "intro": "Cada paso de la segunda GRU toma un estado de la primera y lo combina con su propia memoria del paso anterior.",
    "blocks": [
      {
        "title": "Segunda GRU",
        "alignLabels": true,
        "input": "[B, 67, 192] de la primera GRU.",
        "process": [
          "Una capa unidireccional con 192 unidades ocultas empieza en cero. Repite el cálculo de la derecha para los 67 pasos."
        ],
        "output": "[B, 67, 192] con todos los estados. Los usan el máximo y el promedio global."
      },
      {
        "title": "Cálculo en cada paso",
        "alignLabels": true,
        "input": "Entrada x del paso actual y estado previo h de esta GRU.",
        "process": [
          "Se calculan el reinicio r, la actualización z y el estado candidato n.",
          {
            "text": "r = σ(U_r(x) + V_r(h))",
            "formula": true
          },
          {
            "text": "z = σ(U_z(x) + V_z(h))",
            "formula": true
          },
          {
            "text": "n = tanh(U_n(x) + r ⊙ V_n(h))",
            "formula": true
          },
          {
            "text": "h′ = (1 − z) ⊙ n + z ⊙ h",
            "formula": true
          }
        ],
        "output": "El estado h′ se guarda en la secuencia de salida y sirve de memoria para el siguiente paso."
      }
    ],
    "caption": "U y V son transformaciones aprendidas. ⊙ multiplica elemento a elemento. Con z cerca de 1 se conserva más de h."
  },
  {
    "kind": "merge",
    "chapter": "especie",
    "title": "Pooling global de los estados",
    "intro": "El máximo resume las activaciones más fuertes y el promedio resume el nivel a lo largo de los pasos.",
    "blocks": [
      {
        "title": "Estados de GRU 2",
        "alignLabels": true,
        "input": "[B, 67, 192] de la segunda GRU.",
        "process": [
          "Se toman los 67 estados de cada secuencia."
        ],
        "output": "El mismo tensor H para ambos poolings."
      },
      {
        "title": "Máximo global",
        "alignLabels": true,
        "input": "Los 67 pasos de H.",
        "process": [
          "Por componente c toma el mayor valor.",
          {
            "text": "M[b,c] = máximo sobre t de H[b,t,c]",
            "formula": true
          }
        ],
        "output": "[B, 192] de máximos para concatenar."
      },
      {
        "title": "Promedio global",
        "alignLabels": true,
        "input": "Los mismos 67 pasos de H.",
        "process": [
          "Por componente c toma la media.",
          {
            "text": "P[b,c] = (1/67) × ∑ₜ H[b,t,c]",
            "formula": true
          }
        ],
        "output": "[B, 192] de promedios para concatenar."
      },
      {
        "title": "Concatenación",
        "alignLabels": true,
        "input": "Máximos y promedios de cada secuencia.",
        "process": [
          "Pone los 192 máximos seguidos de los 192 promedios."
        ],
        "output": "Resumen [B, 384] para la capa densa."
      }
    ]
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Capa densa y logits de especie",
    "intro": "Las capas densas convierten el resumen de cada secuencia en un puntaje por categoría.",
    "bottomIllustration": "chameleons",
    "blocks": [
      {
        "title": "Densa con ReLU y dropout",
        "alignLabels": true,
        "input": "El resumen [B, 384] del pooling global.",
        "process": [
          "Linear(384,128) con sesgo, seguido de ReLU.",
          "En entrenamiento, dropout anula activaciones con probabilidad 0,10 y divide las restantes por 0,90."
        ],
        "output": "[B, 128] de características que lee la proyección de salida."
      },
      {
        "title": "Proyección a categorías",
        "alignLabels": true,
        "input": "Las 128 características por secuencia de la capa densa.",
        "process": [
          "Linear(128,11024) con sesgo calcula z = W·h + b.",
          "Hay 10.875 especies conocidas, 148 categorías de especie desconocida y una de grupo desconocido."
        ],
        "output": "[B, 11.024] logits en float32. Van a la pérdida en entrenamiento o al filtro por grupo al predecir."
      }
    ]
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Entrenamiento de la rama de especie",
    "intro": "La CNN–GRU procesa el one-hot de 1.347.003 secuencias de grupos del catálogo. Cada ficha aporta su etiqueta real.",
    "blocks": [
      {
        "title": "Entropía cruzada ponderada",
        "alignLabels": true,
        "input": "Logits [B, 11.024] de la CNN–GRU, etiqueta de especie y peso del reparto.",
        "process": [
          "Se calcula CE con los 11.024 puntajes y la categoría esperada. Se multiplica por el peso de la secuencia.",
          {
            "text": "L = mediaᵢ(w[i] × CE(z[i], y[i]))",
            "formula": true
          },
          "El reparto asigna 75 % a conocidas y 25 % a nuevas."
        ],
        "output": "Pérdida escalar que se retropropaga para producir los gradientes de la CNN–GRU."
      },
      {
        "title": "Actualización con Adam",
        "alignLabels": true,
        "input": "Los gradientes de la pérdida de especie.",
        "process": [
          "Actualiza la CNN, las dos GRU y las capas densas. Tasa 0,0001 y weight decay 0,0001.",
          "Hasta 2.048 secuencias por lote, durante 350 épocas."
        ],
        "output": "Pesos para el siguiente lote. Al terminar la época se evalúan con las decisiones del grupo congelado."
      }
    ],
    "caption": "Al entrenar, una especie nueva usa la etiqueta «especie desconocida» de su grupo real. Al validar, el grupo predicho decide qué candidatos compiten."
  },
  {
    "kind": "flow",
    "chapter": "especie",
    "title": "Validación y selección de pesos de especie",
    "intro": "La validación de cada época reutiliza el grupo predicho con los pesos congelados.",
    "blocks": [
      {
        "title": "Validación con grupo fijo",
        "alignLabels": true,
        "input": "Las 66.824 filas que grupo aceptó, sus bases y sus grupos predichos.",
        "process": [
          "La CNN–GRU puntúa esas secuencias. La pérdida de validación usa todos sus logits.",
          "Se aplica el filtro por grupo predicho para elegir especie. Las rechazadas quedan como «especie no evaluada»."
        ],
        "output": "Grupo y especie predichos para comparar con las fichas de validación."
      },
      {
        "title": "Mejor época de especie",
        "alignLabels": true,
        "input": "Las respuestas predichas y la ficha real de cada secuencia de validación.",
        "process": [
          "Conocida exige acertar grupo y nombre. Nueva exige acertar grupo y responder «especie desconocida».",
          "Grupo externo acierta con «grupo desconocido». El promedio de las tres tasas macro decide la mejor época. En empate gana la menor pérdida."
        ],
        "output": "Mejores pesos para clasificar. En la corrida guardada se eligió la época 283."
      }
    ],
    "caption": "El acierto para grupos externos se mantiene fijo porque procede de la rama de grupo congelada."
  },
  {
    "kind": "decision-filter",
    "chapter": "decision",
    "title": "Cómo el grupo elegido filtra las especies",
    "intro": "Con las dos ramas ya entrenadas, seguimos una secuencia para la que la rama de grupo eligió **Apidae**, la familia de las abejas y los abejorros.",
    "illustration": "bees",
    "example": {
      "group": "Apidae",
      "scope": "Catálogo reducido a 4 categorías, con puntajes ilustrativos.",
      "candidates": [
        { "name": "Apis mellifera", "group": "Apidae", "score": 4, "latin": true },
        { "name": "Bombus terrestris", "group": "Apidae", "score": 3, "latin": true },
        { "name": "Especie desconocida", "group": "Apidae", "score": 2, "latin": false },
        { "name": "Especie de otro grupo", "group": "Otro grupo", "score": 6, "latin": false }
      ]
    },
    "caption": "Si gana «grupo desconocido», se devuelve «especie no evaluada» y `puntajes_especie = None`."
  },
  {
    "kind": "decision-answer",
    "chapter": "decision",
    "title": "De los puntajes filtrados a la respuesta",
    "intro": "Continuamos con el catálogo reducido de la filmina anterior y su vector filtrado: `[4, 3, 2, −∞]`.",
    "caption": "Si gana «especie desconocida», se conserva el grupo elegido y se devuelve esa respuesta como especie."
  },
  {
    "kind": "results",
    "chapter": "decision",
    "title": "¿Qué tan bien decide la red?",
    "intro": "Las tasas por caso muestran cuánto acierta la rama de grupo y qué pasa al exigir la respuesta completa.",
    "rates": [
      {
        "title": "Especie conocida",
        "group": 0.9956794734059788,
        "response": 0.8820343132205003,
        "label": "Grupo y especie correctos"
      },
      {
        "title": "Especie nueva",
        "group": 0.8785465145724092,
        "response": 0.6848329675229943,
        "label": "Grupo correcto y rechazo de especie"
      },
      {
        "title": "Grupo nuevo",
        "group": null,
        "response": 0.7717543147119449,
        "label": "Rechazo de grupo"
      }
    ],
    "metrics": [
      {
        "value": 0.7795405318184798,
        "label": "Promedio de las tres respuestas completas"
      }
    ]
  },
  {
    "kind": "decision-matrix",
    "chapter": "decision",
    "title": "¿Cuándo asigna un nombre o se abstiene?",
    "intro": "La matriz cruza el caso real con el tipo de respuesta, en secuencias y porcentajes de cada fila.",
    "columns": ["Dio un nombre", "Especie desconocida", "Grupo desconocido"],
    "rows": [
      { "label": "Especie conocida", "counts": [49459, 3772, 150] },
      { "label": "Especie nueva", "counts": [3121, 10251, 1592] },
      { "label": "Grupo nuevo", "counts": [118, 103, 780] }
    ]
  },
  {
    "kind": "training-curves",
    "chapter": "decision",
    "title": "Curvas de la rama de grupo",
    "chart": "../../Resultados/V14_AMD/curvas_grupo.png",
    "chartAlt": "Pérdida de entrenamiento y validación a la izquierda, y aciertos de validación por caso a la derecha. La línea punteada marca la época 88."
  },
  {
    "kind": "training-curves",
    "chapter": "decision",
    "title": "Curvas de la rama de especie",
    "chart": "../../Resultados/V14_AMD/curvas_especie.png",
    "chartAlt": "Pérdida de entrenamiento y validación a la izquierda, y aciertos de validación de la respuesta completa a la derecha. La línea punteada marca la época 283."
  }
];
