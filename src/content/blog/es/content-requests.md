---
title: Content Requests, sin complicarlo
description: Qué cuenta como Content Request en AEM, por qué difiere de Analytics y cómo revisar el consumo de APIs y bots.
date: 2026-12-16
draft: false
---

Cuando alguien entra en tu web, se genera consumo. Las Content Requests permiten medirlo. Vamos a ver qué cuenta, por qué puede diferir de Analytics y cómo revisarlo.

## Qué es una Content Request

Una Content Request (CR) es una unidad de medida del consumo de AEM Sites en AEM as a Cloud Service (AEMaaCS). Tu licencia incluye un volumen de CR y tu contrato establece las condiciones si lo superas.

La idea más sencilla es una petición al contenido de una página, normalmente su HTML. También se mide el contenido entregado mediante APIs, por ejemplo en formato JSON. Cada tipo tiene sus reglas, como veremos más abajo.

## Una página puede generar muchas peticiones, pero no todas cuentan

Cuando alguien abre una página, el navegador puede solicitar el documento HTML, imágenes, hojas de estilo CSS, archivos JavaScript y contenido adicional mediante APIs.

**No se cuenta cada archivo como una Content Request.**

Por ejemplo, abres una página que descarga un HTML, diez imágenes, dos archivos CSS y tres archivos JavaScript. Son dieciséis peticiones, pero en este ejemplo solo cuenta una Content Request: la del HTML.

**El HTML cuenta también si está en caché.** La CDN, la capa que guarda y entrega copias del contenido para acelerar tu web, puede responder sin consultar al servidor de AEM. Esa petición sigue contando.

## Por qué no coincide con los Page Views de Analytics

Un Page View de Analytics es una página vista que registra tu herramienta de analítica. Una Content Request se mide al entregar el contenido, independientemente de esa herramienta.

Por eso, una persona que no acepta las cookies o bloquea la analítica puede generar una Content Request sin que se registre un Page View.

También cuentan algunas peticiones que no son visitas de personas, como las páginas que el navegador carga por adelantado o las consultas de bots que no estén excluidos.

**Los Page Views sirven como orientación inicial; los datos de la CDN sirven para revisar el consumo.** Las sesiones y los usuarios miden cosas distintas.

## De dónde sale el cálculo

El cálculo parte de las peticiones que recibe la primera capa de caché de tu web. Sus logs, los ficheros que registran ese tráfico, permiten analizar qué se ha solicitado.

- Si utilizas únicamente la CDN de Adobe, sus logs son la base para analizar ese tráfico.
- Si tienes una CDN propia por delante (BYO CDN), utilizas sus logs o informes. Así incluyes también las peticiones que atiende directamente, sin llegar a Adobe. En este caso, proporcionas a Adobe el informe de consumo previsto en las condiciones del servicio.

Sobre esos registros se aplican los filtros de Adobe para obtener las Content Requests. **El total de peticiones del log y el total de CR son cifras diferentes.**

## Qué cuenta y qué se excluye

Estas son las reglas principales:

| Petición | Tratamiento |
| --- | --- |
| HTML de una página entregada correctamente | Cuenta, también desde caché |
| Contenido entregado mediante API, por ejemplo JSON | Cuenta según la equivalencia del apartado de API Calls |
| Imágenes, CSS y JavaScript | No cuentan como Content Requests |
| Redirecciones HTTP 3xx y respuestas de error 4xx o 5xx | Se excluyen |
| Rastreadores de buscadores y de IA reconocidos por los filtros | Se excluyen |
| Bots o agentes de IA fuera de las exclusiones | Sus peticiones de contenido cuentan |
| Tráfico DDoS que la protección detecta y bloquea | Se excluye |

Los filtros se aplican también a las peticiones de HTML y de API. El detalle completo está en la documentación enlazada al final.

Un detalle práctico: si una página muestra «no encontrado» pero responde técnicamente como una página correcta (HTTP 200), puede contar. Lo adecuado es que devuelva el código de error 404.

## Qué ocurre con las API Calls

Una API Call es una consulta que una web, una aplicación móvil u otro sistema hace a AEM para obtener contenido.

Por ejemplo, una página carga su HTML y después consulta a AEM cuáles son las últimas noticias. AEM devuelve los datos y la página los muestra.

**En términos generales, 5 API Calls de entrega de contenido contabilizan como 1 Content Request.** Esta equivalencia figura en la descripción oficial del producto y se aplica a las llamadas incluidas en la medición, después de los filtros.

Por ejemplo, 1.000 peticiones de página y 500 API Calls contabilizables equivalen a 1.100 CR: 1.000 por las páginas y 100 por las APIs.

## Revisa qué bots están entrando en tu web

Adobe mantiene y actualiza las exclusiones de bots reconocidos, incluidos rastreadores de buscadores y de IA. Aun así, con la expansión de la IA aparecen continuamente nuevos bots y agentes. Los que quedan fuera de esas exclusiones generan consumo cuando solicitan contenido contabilizable.

**Conviene auditar periódicamente ese tráfico para decidir qué bots te aportan valor y cuáles quieres limitar.**

Empieza por los logs de tu CDN: revisa qué bots se identifican, qué páginas consultan, con qué frecuencia y qué volumen de peticiones generan. El `User-Agent`, la identificación que envía quien hace la petición, es una pista útil que puedes contrastar con su origen y comportamiento.

Después, define en `robots.txt` qué partes del sitio permites rastrear a cada bot. Revisa esas decisiones para conservar la visibilidad que buscas en buscadores y servicios de IA.

**`robots.txt` da instrucciones a los bots que lo respetan.** Para frenar a los que las ignoran o reducir un tráfico excesivo, utiliza bloqueos o límites de peticiones en la CDN o en el WAF, el cortafuegos de aplicaciones web.

## Transparencia: cómo revisar tu consumo

Puedes revisar tu consumo con estos pasos:

1. Selecciona los dominios y el periodo del informe de consumo que quieres comprobar.
2. Obtén los logs de la CDN correspondiente. Los de la CDN de Adobe pueden descargarse desde Cloud Manager; si usas una BYO CDN, necesitarás los de tu proveedor.
3. Aplica los filtros de Adobe y la equivalencia de API Calls de tu licencia.
4. Compara el resultado con el consumo reportado. Si hay diferencias, revisa los bots, las llamadas adicionales y que los registros cubran todo el periodo y los dominios.

Cuanto más completos sean los registros y la identificación de bots, más preciso será el cálculo. Adobe puede ayudarte a aclarar las diferencias.

**En una frase: las CR miden el contenido que entrega tu web, con filtros para excluir determinados recursos y tráficos, y una equivalencia para las API Calls.**

## Referencias

[Documentación oficial de Adobe: Content Requests en AEM as a Cloud Service](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/content-requests).

[Descripción oficial del producto: definición de Content Requests y equivalencia de API Calls](https://helpx.adobe.com/legal/product-descriptions/aem-cloud-service.html).

Este resumen explica las reglas generales. Tu contrato recoge las condiciones de tu licencia.
