---
title: Predecir no es ganar, lo que aprendí investigando pump.fun
description: Un mes recogiendo datos, probando reglas y entrenando modelos sobre tokens de pump.fun. Algunos modelos distinguían comportamientos, pero no encontré una forma estable de ganar.
date: 2026-12-30
draft: false
---

En pump.fun aparecen tokens nuevos continuamente. Quise saber si sus primeros segundos dicen algo sobre lo que pasará después, y si eso basta para ganar dinero.

Mi respuesta corta: **algunas cosas se pueden anticipar, pero no encontré una forma estable de ganar con ellas**. El 30 de diciembre de 2026 detuve el proyecto. Esto es lo que probé y lo que aprendí.

No es una recomendación de inversión ni una invitación a operar.

## La pregunta: ¿hay señal en los primeros segundos de un token?

La investigación tenía dos preguntas distintas:

1. ¿Se puede saber, mirando el arranque de un token, cómo se va a comportar?
2. ¿Se puede comprar y vender a partir de eso y ganar después de todos los costes?

Al principio parecen la misma. No lo son, y esa diferencia resume el proyecto.

## Qué es pump.fun, sin complicarlo

pump.fun es una plataforma de Solana donde cualquiera puede lanzar un token en poco tiempo. Al principio se compra y se vende contra una **curva de precio**: cada compra sube el precio y cada venta lo baja, según una fórmula.

Si un token atrae suficientes compras, **se gradúa** y pasa a negociarse en un mercado convencional de tokens. La mayoría no llega.

Que sea fácil crear un token tiene consecuencias: hay nombres repetidos, creadores que venden pronto y muchos bots comprando en los primeros instantes.

## Cómo se recogieron los datos

Construí un programa que anotaba cada token nuevo y sus primeras operaciones: hora, compra o venta, cantidad, cartera y precio. Fuente principal: el canal de datos de PumpPortal, con comprobaciones puntuales en la propia cadena.

El proyecto pasó por varias versiones entre finales de noviembre y el 30 de diciembre. Cambiaron la duración de la grabación, los filtros y el muestreo. **Por eso las cifras de distintos apartados no son comparables entre sí**: cada una indica sobre qué datos se calculó.

No todo fue programar un modelo. Buena parte del trabajo consistió en comprobar que los datos decían lo que yo creía que decían.

## La mayoría de los tokens muere enseguida

En 11.521 tokens creados entre el 8 y el 10 de diciembre, seguidos durante una hora, **el 70,1 % no llegó a 15 operaciones**.

Una regla muy sencilla ya detectaba buena parte de ellos: si a los 10 segundos no había ninguna operación y el creador había comprado poco, el token acababa casi siempre inactivo.

| Regla a los 10 segundos | Resultado |
| --- | --- |
| Tokens descartados | 39,4 % |
| Descartes que acababan inactivos | 99,16 % |
| Tokens activos descartados por error | 1,1 % de los activos |

Saber qué no mirar era relativamente fácil. Saber qué comprar, no.

## Reglas y estrategias: qué se probó

Probé muchas ideas de entrada y salida. Estas son algunas:

| Idea | Qué pasó |
| --- | --- |
| Comprar tras velas verdes consecutivas | Perdía de media |
| Fijarse en que hubiera más compras que ventas | No anticipaba una subida |
| Copiar carteras que habían ganado antes | No se sostenía con datos nuevos |
| Buscar señales en grandes subidas | La actividad anticipaba movimiento, no dirección |
| Probar 142 reglas de salida | Ninguna mejoraba claramente a mantener la posición |

Una búsqueda exhaustiva sobre 2.747 tokens evaluó unos 1.255 millones de combinaciones. La finalista dio un **−7,9 % de media** en los datos reservados para el examen final.

Aquí está una de las lecciones principales. Si pruebas suficientes combinaciones, alguna parecerá buena por casualidad. **Una regla solo empieza a ser interesante cuando se fija antes y se prueba con datos que no han participado en elegirla.**

## Modelos: distinguir tokens sí, ganar no

La versión final de los modelos miraba 78 datos de los primeros 30 segundos e intentaba anticipar comportamientos entre el segundo 30 y el minuto 5. No intentaba predecir el precio.

Para medirlos usé el **AUC**: 0,5 equivale a ordenar al azar y 1 a ordenar perfectamente. No es un porcentaje de aciertos ni una medida de beneficio.

Resultados en los días de prueba, sobre tokens que seguían activos:

| Qué intentaba anticipar | Modelo frente a la mejor regla simple |
| --- | --- |
| Que el creador venda | 0,81 frente a 0,59 |
| Que la mayoría retenga | 0,88 frente a 0,71 |
| Que haya un abandono masivo | 0,81 frente a 0,65 |
| Que la demanda sea diversa | 0,89 frente a 0,82 |
| Que aparezcan compradores pasados 2 minutos | 0,83 frente a 0,82 |

Los primeros resultados eran prometedores. El último enseña por qué hace falta comparar: el modelo apenas mejoraba a mirar el tamaño de mercado del token a los 30 segundos.

Además:

- La estimación de retención estaba mal calibrada: sus probabilidades no eran lo bastante fiables.
- La retención podía señalar tokens quietos. Que nadie venda no significa que alguien quiera comprar.
- En otras pruebas, los modelos que buscaban subidas fallaban menos de lo que acertaban, pero las pérdidas de los fallos se comían las ganancias.
- Probar redes convolucionales y un Transformer pequeño no mejoró al modelo más sencillo de árboles.

**Predecir un comportamiento no significa poder cobrarlo.**

## De la simulación al dinero real

Probé una estrategia con cantidades pequeñas de dinero real. En el registro completo hay 131 operaciones cerradas:

| Medida | Media por operación |
| --- | --- |
| Movimiento del precio entre entrada y salida | −0,6 % |
| Resultado real sobre el SOL gastado | −6,5 % |

Solo alrededor del 6 % terminó en positivo. El resultado medio tiene bastante incertidumbre, con un intervalo aproximado del 95 % de ±9,5 puntos. No sirve para medir con precisión cuánto pierde la estrategia, pero tampoco aporta evidencia de que gane.

La distancia entre las dos filas importa. Comisiones, costes de red y otros costes de ejecución convierten un precio casi plano en una pérdida apreciable.

## Los datos también engañan

Encontré varios problemas que cambiaban la lectura de los resultados:

- **Precios erróneos.** En los tokens de un modo especial llamado Mayhem, el canal daba precios incorrectos. Eran el 34,5 % de los grabados y obligaron a revisar estudios anteriores.
- **Operaciones que faltaban.** Entre los segundos 0 y 30, faltaba como mínimo una mediana del 48 % del volumen en SOL de cada token, según una comprobación con las reservas de la curva.
- **Creadores que parecían no tener tokens.** En aproximadamente la mitad de los casos sin compra inicial declarada, el creador sí había llegado a tenerlos.
- **Información del futuro.** La auditoría de un primer modelo encontró datos que no estarían disponibles en el momento de decidir.

Un resultado muy bonito puede venir de un error muy sencillo. Antes de cambiar de modelo, conviene revisar los datos.

## Por qué detuve el proyecto

Detuve el proyecto **por falta de evidencia de que fuera una forma estable de generar ingresos**. Se apagaron los procesos de grabación y no queda nada operando.

Quedó una validación pendiente: estaba previsto evaluar los modelos congelados con los días del 28 al 31 de diciembre. No llegué a completar esa prueba. Los resultados anteriores describen los días analizados, no garantizan que se repitan.

Tampoco significa que sea imposible ganar en pump.fun. Significa que, con mis datos, mi ejecución y las ideas que probé, **no encontré una ventaja suficientemente sólida**.

## Lecciones para investigar mejor

Me llevo estas reglas para otro proyecto, incluso fuera de las criptomonedas:

1. Define qué contará como éxito antes de mirar el resultado.
2. Separa los datos para buscar ideas de los datos para juzgarlas.
3. Compara cualquier modelo con una regla sencilla.
4. Resta todos los costes y comprueba la ejecución real.
5. Revisa qué datos faltan y cuáles solo conocerías después.
6. No confundas una métrica predictiva con una ventaja económica.
7. Decide cuándo parar. Seguir probando hasta que algo salga bien no es validar.

## Límites y aviso

Es una investigación personal, en un periodo corto y sobre un mercado que cambia rápido. Hay muestras pequeñas, grabaciones incompletas y varias decisiones técnicas distintas a lo largo del proyecto.

No se ha medido bien la manipulación del mercado. Tampoco se pueden extender los resultados de los tokens con redes sociales a todos los tokens.

**Esto no es asesoramiento financiero.** Los tokens de pump.fun pueden perder prácticamente todo su valor. Para mí, el resultado útil de este trabajo no fue un bot rentable, sino saber cuándo no tenía pruebas para seguir.
