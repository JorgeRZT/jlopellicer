---
title: Content Requests, sin complicarlo
description: Qué cuenta como Content Request en AEM, por qué difiere de Analytics y cómo controlar el consumo con las herramientas de Adobe.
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

## Qué ocurre con las API Calls

Una API Call es una consulta que una web, una aplicación móvil u otro sistema hace a AEM para obtener contenido.

Por ejemplo, una página carga su HTML y después consulta a AEM cuáles son las últimas noticias. AEM devuelve los datos y la página los muestra.

**En términos generales, 5 API Calls de entrega de contenido contabilizan como 1 Content Request.** Esta equivalencia figura en la descripción oficial del producto y se aplica a las llamadas incluidas en la medición, después de los filtros.

Por ejemplo, 1.000 peticiones de página y 500 API Calls contabilizables equivalen a 1.100 CR: 1.000 por las páginas y 100 por las APIs.

## Revisa qué bots están entrando en tu web

Adobe mantiene y actualiza las exclusiones de bots reconocidos, incluidos rastreadores de buscadores y de IA. Aun así, con la expansión de la IA aparecen continuamente nuevos bots y agentes. Los que quedan fuera de esas exclusiones generan consumo cuando solicitan contenido contabilizable.

**Conviene auditar periódicamente ese tráfico para decidir qué bots te aportan valor y cuáles quieres limitar.**

Empieza por los logs de tu CDN: revisa qué bots se identifican, qué páginas consultan, con qué frecuencia y qué volumen de peticiones generan. Mira también el país, la red de origen (AS), las IPs, el `User-Agent` y la categoría de bot. El `User-Agent` es la identificación que envía quien hace la petición; contrástala con su origen y comportamiento, especialmente cuando llegue vacía.

Puedes enriquecer los logs con el nombre del bot y la red de origen mediante transformaciones de petición de AEM. La documentación incluye ejemplos para registrar esos datos y analizarlos en los dashboards.

Después, define en `robots.txt` qué partes del sitio permites rastrear a cada bot. Revisa esas decisiones para conservar la visibilidad que buscas en buscadores y servicios de IA.

**`robots.txt` da instrucciones a los bots que lo respetan.** Para frenar a los que las ignoran o reducir un tráfico excesivo, utiliza bloqueos o límites de peticiones en la CDN o en el WAF, el cortafuegos de aplicaciones web.

Tras analizar el tráfico, puedes aplicar [reglas de filtrado](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/security/traffic-filter-rules-including-waf) por señales como país, red o bot identificado. Para controlar ráfagas, configura límites de peticiones (*rate limits*) con criterios adecuados al patrón observado. Ajusta las reglas para mantener el acceso de usuarios y servicios legítimos.

## Cómo evitar consumo innecesario

Además de controlar los bots, hay decisiones de implementación que ayudan a aprovechar mejor tu licencia:

- **Devuelve un 404 cuando la página no exista.** Mostrar «no encontrado» con una respuesta HTTP 200 hace que esa petición pueda contar como una página correcta.
- **Usa comprobaciones de disponibilidad adecuadas.** En AEM, dirige los monitores a `/system/probes/health` o utiliza `HEAD` en lugar de descargar páginas con `GET`. En Edge Delivery Services utiliza `HEAD`: esa ruta de health check no existe allí.
- **Ajusta la frecuencia de tus propios rastreadores.** Un buscador interno que recorre toda la web constantemente también genera consumo. Busca el equilibrio entre contenido actualizado y peticiones necesarias.
- **Redirige con HTTP 301 o 302.** Así evitas cargar una página intermedia que redirige con JavaScript y puede sumar otra CR.
- **Agrupa o reduce las llamadas API.** Revisa si una misma página puede obtener el contenido con menos consultas.
- **Conserva el `User-Agent` original al pasar por la CDN o una integración headless.** Esa información ayuda a reconocer los bots a los que se aplican las exclusiones.

## Qué herramientas te ofrece Adobe

**El dashboard de licencia muestra el consumo; los dashboards de logs ayudan a entender el tráfico que lo genera.**

### License dashboard de Cloud Manager

Entra en [Cloud Manager](https://my.cloudmanager.adobe.com/), selecciona tu organización y abre **License > Sites > View usage details**. El acceso al License dashboard requiere el rol **Business Owner**.

Puedes consultar la evolución mensual del consumo de Sites por programa y año contractual, y descargar los datos en CSV con **Download report**. Si utilizas una BYO CDN, completa esa vista con sus informes: el dashboard refleja los datos registrados por la CDN de Adobe.

Además, puedes pedir a tu equipo de Adobe o a Customer Support un **top usage report** para conocer los principales factores que generan consumo. Tienes los pasos y el alcance en la [guía del License dashboard](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/license-dashboard).

### CDN Log Analysis Tooling

Adobe publica [CDN Log Analysis Tooling](https://experienceleague.adobe.com/en/docs/experience-manager-learn/cloud-service/cloud-manager/devops/cdn-log-analysis), con dashboards preparados para **Splunk** y **ELK** (Elasticsearch, Logstash y Kibana):

- **CDN Cache Hit Ratio:** qué peticiones resuelve la caché y cuáles no, con las URLs más frecuentes.
- **CDN Traffic Dashboard:** volumen de tráfico, errores, peticiones al origen y picos por IP.
- **WAF Dashboard:** peticiones analizadas, marcadas o bloqueadas, y patrones por IP, país o `User-Agent`.

Los conectas a tus logs mediante su envío a Splunk o su importación en ELK. El [repositorio oficial](https://github.com/adobe/AEMCS-CDN-Log-Analysis-Tooling) incluye los paneles y las instrucciones; también ofrece una configuración Docker para empezar con ELK en local.

Estos paneles analizan el tráfico. Para compararlo con las CR, aplica las reglas de contabilización: el número bruto de peticiones sigue siendo una métrica distinta del consumo de licencia.

## Transparencia: cómo revisar tu consumo

Puedes revisar tu consumo con estos pasos:

1. Consulta el consumo en el License dashboard y acota la revisión al mismo periodo y a los programas y dominios correspondientes.
2. Obtén los logs de la CDN correspondiente. Los de la CDN de Adobe pueden descargarse desde Cloud Manager; si usas una BYO CDN, necesitarás los de tu proveedor.
3. Aplica los filtros de Adobe y la equivalencia de API Calls de tu licencia.
4. Compara el resultado con el consumo reportado. Apóyate en los dashboards de logs para investigar bots, picos y llamadas adicionales, y comprueba que los registros cubran todo el periodo y los dominios.

Cuanto más completos sean los registros y la identificación de bots, más preciso será el cálculo. Adobe puede ayudarte a aclarar las diferencias.

**En una frase: las CR miden el contenido que entrega tu web, con filtros para excluir determinados recursos y tráficos, y una equivalencia para las API Calls.**

## Referencias

[Documentación oficial de Adobe: Content Requests en AEM as a Cloud Service](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/content-requests).

[Descripción oficial del producto: definición de Content Requests y equivalencia de API Calls](https://helpx.adobe.com/legal/product-descriptions/aem-cloud-service.html).

[License dashboard de Cloud Manager: consumo de Sites, exportación CSV y top usage report](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/license-dashboard).

[CDN Log Analysis Tooling: dashboards e integración con Splunk y ELK](https://experienceleague.adobe.com/en/docs/experience-manager-learn/cloud-service/cloud-manager/devops/cdn-log-analysis).

[Repositorio oficial de AEMCS CDN Log Analysis Tooling](https://github.com/adobe/AEMCS-CDN-Log-Analysis-Tooling).

[Reglas de filtrado de tráfico, WAF y límites de peticiones](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/security/traffic-filter-rules-including-waf).

Este resumen explica las reglas generales. Tu contrato recoge las condiciones de tu licencia.
