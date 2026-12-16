---
title: Content Requests, made simple
description: What counts as a Content Request in AEM, why it differs from Analytics, and how to manage usage with Adobe's tools.
date: 2026-12-16
draft: false
---

When someone visits your website, they generate usage. Content Requests let you measure it. Let's look at what counts, why it can differ from Analytics, and how to review it.

## What is a Content Request?

A Content Request (CR) is a unit for measuring AEM Sites usage in AEM as a Cloud Service (AEMaaCS). Your license includes a volume of CRs, and your contract sets out the terms if you exceed it.

The simplest way to think of one is a request for a page's content, usually its HTML. Content delivered through APIs, for example as JSON, is also measured. Each type has its own rules, as we'll see below.

## One page can generate many requests, but not all of them count

When someone opens a page, the browser may request the HTML document, images, CSS stylesheets, JavaScript files, and additional content through APIs.

**Each file does not count as a separate Content Request.**

For example, you open a page that downloads one HTML document, ten images, two CSS files, and three JavaScript files. That makes sixteen requests, but in this example only one Content Request counts: the HTML request.

**HTML counts even when it is cached.** The CDN, the layer that stores and delivers copies of content to speed up your website, can respond without contacting the AEM server. That request still counts.

## Why it differs from Analytics Page Views

An Analytics Page View is a page view recorded by your analytics tool. A Content Request is measured when content is delivered, independently of that tool.

So someone who declines cookies or blocks analytics can generate a Content Request without a Page View being recorded.

Some requests also count without being human visits, such as pages the browser loads in advance or requests from bots that are not excluded.

**Page Views provide an initial reference; CDN data lets you review usage.** Sessions and users measure different things.

## Where the calculation comes from

The calculation starts with requests received by your website's first caching layer. Its logs, the files that record this traffic, let you analyze what was requested.

- If you use only Adobe's CDN, its logs are the basis for analyzing that traffic.
- If you put your own CDN in front of it (BYO CDN), you use that CDN's logs or reports. This also captures requests it handles directly, without reaching Adobe. In this case, you provide Adobe with the usage report required by the service terms.

Adobe's filters are applied to those records to calculate Content Requests. **The total requests in a log and the total CRs are different figures.**

## What counts and what is excluded

These are the main rules:

| Request | Treatment |
| --- | --- |
| HTML for a successfully delivered page | Counts, including when served from cache |
| Content delivered through an API, for example JSON | Counts using the conversion in the API Calls section |
| Images, CSS, and JavaScript | Do not count as Content Requests |
| HTTP 3xx redirects and 4xx or 5xx error responses | Excluded |
| Search engine and AI crawlers recognized by the filters | Excluded |
| Bots or AI agents outside the exclusions | Their content requests count |
| DDoS traffic detected and blocked by the protection | Excluded |

The filters also apply to HTML and API requests. Full details are in the documentation linked at the end.

## What about API Calls?

An API Call is a request that a website, mobile app, or other system makes to AEM to retrieve content.

For example, a page loads its HTML and then asks AEM for the latest news. AEM returns the data, and the page displays it.

**In general, 5 content-delivery API Calls count as 1 Content Request.** This conversion is set out in the official product description and applies to calls included in the measurement, after filtering.

For example, 1,000 page requests and 500 countable API Calls equal 1,100 CRs: 1,000 for the pages and 100 for the APIs.

## Review which bots are visiting your website

Adobe maintains and updates exclusions for recognized bots, including search engine and AI crawlers. Even so, the growth of AI means new bots and agents appear all the time. Those outside the exclusions generate usage when they request countable content.

**Audit this traffic regularly to decide which bots bring value and which you want to limit.**

Start with your CDN logs: check which bots identify themselves, which pages they request, how often, and how many requests they generate. Also review the country, source network (AS), IP addresses, `User-Agent`, and bot category. The `User-Agent` is the identification sent by whoever makes the request; cross-check it against the traffic's origin and behavior, especially when it is empty.

You can enrich logs with the bot name and source network using AEM request transformations. The documentation includes examples for recording this information and analyzing it in the dashboards.

Then use `robots.txt` to specify which parts of the site each bot is allowed to crawl. Review these decisions to maintain the visibility you want in search engines and AI services.

**`robots.txt` gives instructions to bots that respect it.** To stop those that ignore it or reduce excessive traffic, use blocking or request rate limits at the CDN or WAF, the web application firewall.

After analyzing traffic, you can apply [traffic filter rules](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/security/traffic-filter-rules-including-waf) using signals such as country, network, or identified bot. To control bursts, configure rate limits with criteria suited to the pattern you observe. Tune your rules to preserve access for legitimate users and services.

## How to avoid unnecessary usage

Alongside managing bots, implementation choices can help you make better use of your license:

- **Return a 404 when a page does not exist.** Displaying "not found" with an HTTP 200 response means that request can count as a successful page.
- **Use appropriate availability checks.** In AEM, point monitoring tools at `/system/probes/health` or use `HEAD` instead of downloading pages with `GET`. For Edge Delivery Services, use `HEAD`: that health check path does not exist there.
- **Tune your own crawlers' frequency.** An internal search crawler constantly scanning the entire site also generates usage. Balance content freshness with the requests needed.
- **Redirect with HTTP 301 or 302.** This avoids loading an intermediate page that redirects with JavaScript and can add another CR.
- **Combine or reduce API calls.** Check whether a page can retrieve its content with fewer requests.
- **Preserve the original `User-Agent` through your CDN or headless integration.** This information helps identify bots covered by the exclusions.

## Which tools does Adobe provide?

**The license dashboard shows usage; the log dashboards help explain the traffic behind it.**

### Cloud Manager License dashboard

Sign in to [Cloud Manager](https://my.cloudmanager.adobe.com/), select your organization, and open **License > Sites > View usage details**. Access to the License dashboard requires the **Business Owner** role.

You can review monthly Sites usage by program and contract year, and export the data as CSV using **Download report**. If you use a BYO CDN, supplement this view with its reports: the dashboard reflects data recorded by Adobe's CDN.

You can also ask your Adobe team or Customer Support for a **top usage report** to identify the main drivers of consumption. The [License dashboard guide](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/license-dashboard) explains the steps and scope.

### CDN Log Analysis Tooling

Adobe provides [CDN Log Analysis Tooling](https://experienceleague.adobe.com/en/docs/experience-manager-learn/cloud-service/cloud-manager/devops/cdn-log-analysis), with ready-made dashboards for **Splunk** and **ELK** (Elasticsearch, Logstash, and Kibana):

- **CDN Cache Hit Ratio:** which requests the cache serves and which it does not, including the most frequent URLs.
- **CDN Traffic Dashboard:** traffic volumes, errors, origin requests, and per-IP spikes.
- **WAF Dashboard:** analyzed, flagged, or blocked requests, and patterns by IP, country, or `User-Agent`.

Connect them to your logs by forwarding logs to Splunk or importing them into ELK. The [official repository](https://github.com/adobe/AEMCS-CDN-Log-Analysis-Tooling) includes the dashboards and instructions, plus a Docker setup to get started with ELK locally.

These dashboards analyze traffic. To compare it with CRs, apply the counting rules: raw request counts remain a different metric from license usage.

## Transparency: how to review your usage

You can review your usage with these steps:

1. Check usage in the License dashboard and scope your review to the same period and the relevant programs and domains.
2. Get the logs from the relevant CDN. Adobe CDN logs can be downloaded from Cloud Manager; if you use a BYO CDN, get them from your provider.
3. Apply Adobe's filters and the API Call conversion for your license.
4. Compare the result with reported usage. Use the log dashboards to investigate bots, spikes, and additional calls, and check that the logs cover the entire period and all domains.

The more complete the logs and bot identification, the more accurate the calculation. Adobe can help you clarify differences.

**In one sentence: CRs measure the content your website delivers, with filters to exclude certain resources and traffic, and a conversion for API Calls.**

## References

[Official Adobe documentation: Content Requests in AEM as a Cloud Service](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/content-requests).

[Official product description: Content Request definition and API Call conversion](https://helpx.adobe.com/legal/product-descriptions/aem-cloud-service.html).

[Cloud Manager License dashboard: Sites usage, CSV export, and top usage report](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/using-cloud-manager/license-dashboard).

[CDN Log Analysis Tooling: dashboards and Splunk/ELK integration](https://experienceleague.adobe.com/en/docs/experience-manager-learn/cloud-service/cloud-manager/devops/cdn-log-analysis).

[Official AEMCS CDN Log Analysis Tooling repository](https://github.com/adobe/AEMCS-CDN-Log-Analysis-Tooling).

[Traffic filter rules, WAF, and rate limits](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/security/traffic-filter-rules-including-waf).

This summary explains the general rules. Your contract sets out the terms of your license.
