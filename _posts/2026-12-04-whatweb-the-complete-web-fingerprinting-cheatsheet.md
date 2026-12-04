---
title: "WhatWeb: The Complete Web Fingerprinting Cheatsheet"
tags: ["whatweb","web-fingerprinting","reconnaissance","penetration-testing","security-research"]
---
WhatWeb identifies the technologies exposed by a web application. It fingerprints content management systems, web servers, frameworks, programming languages, JavaScript libraries, analytics platforms, cloud services, embedded devices and other components by matching evidence in HTTP responses.

This is reconnaissance. A fingerprint is a lead, not a vulnerability finding. A server banner does not prove the server is vulnerable, a framework marker does not confirm an exact version, and a plugin match does not establish that an application is exploitable. Verify the evidence before writing up a finding.

The upstream project currently documents **more than 1,800 plugins**. The commands below target the current upstream interface documented for **WhatWeb 0.6.4**. Distribution packages can lag behind upstream, so check `whatweb --version` and `whatweb --help` on the system you are using.

> **Scope:** Run active fingerprinting and follow-up checks only against systems you own or are explicitly authorised to assess. Aggressive modes can request additional paths and create more traffic.

---

## 1. What WhatWeb fingerprints

WhatWeb looks for indicators in the HTTP transaction and the content returned by the application. Its plugin engine can match:

- Text strings and regular expressions.
- HTTP headers and server banners.
- HTML tags, metadata and page content.
- Cookies and session identifiers.
- URLs and recognisable application paths.
- Favicon or other MD5 fingerprints where a plugin defines them.
- Google Hack Database query patterns supported by a plugin.
- Custom Ruby logic for passive and aggressive checks.

A useful assessment correlates multiple indicators. For example, an application may expose a CMS generator tag, a CMS-specific cookie, a directory structure and a recognisable login page. Each indicator adds context; none should be treated as conclusive in isolation.

## 2. Installation and version checks

### Kali Linux / Debian

```bash
sudo apt update && sudo apt install whatweb -y
```

Check the installed version and available options:

```bash
whatweb --version
```

```bash
whatweb --help
```

```bash
whatweb --short-help
```

### Install from the upstream repository

```bash
git clone https://github.com/urbanadventurer/WhatWeb.git
```

```bash
cd WhatWeb
```

```bash
bundle install
```

```bash
./whatweb --version
```

Run the scanner from the repository directory with `./whatweb`.

## 3. First scan

Scan a hostname:

```bash
whatweb example.com
```

Scan an HTTP or HTTPS URL:

```bash
whatweb https://example.com
```

Scan several targets:

```bash
whatweb https://example.com https://example.org https://example.net
```

Scan a specific application path:

```bash
whatweb https://example.com/admin/
```

Scan a service on a non-standard port:

```bash
whatweb http://192.0.2.10:8080/
```

Scan an IP address:

```bash
whatweb 192.0.2.10
```

Scan an IP range in CIDR notation:

```bash
whatweb 192.0.2.0/24
```

Force HTTPS when scanning an IP range:

```bash
whatweb --url-prefix=https:// 192.0.2.0/24
```

WhatWeb accepts URLs, hostnames, IP addresses, filenames and supported IP-range formats. For a bare hostname, the current upstream documentation also describes dual-protocol checking for simple hostnames.

## 4. Target lists and URL construction

Create a target list in one command:

```bash
printf '%s\n' 'https://example.com' 'https://example.org' 'https://example.net' > targets.txt
```

Read targets from a file:

```bash
whatweb -i targets.txt
```

Read targets from standard input:

```bash
printf '%s\n' 'https://example.com' 'https://example.org' | whatweb -i /dev/stdin
```

Add a URL prefix to targets:

```bash
whatweb --url-prefix=https:// -i targets.txt
```

Add a URL suffix to targets:

```bash
whatweb --url-suffix=/robots.txt -i targets.txt
```

Insert each input target into a URL pattern. `--url-pattern` requires an input file:

```bash
whatweb -i targets.txt --url-pattern=https://%insert%/robots.txt
```

Use URL patterning to test a consistent, in-scope resource across a host list. Do not assume that a path is safe to request on every host; confirm scope and expected behaviour first.

## 5. Aggression levels

The aggression setting controls the trade-off between request volume and fingerprinting depth.

| Level | Name | Behaviour |
|---|---|---|
| `1` | Stealthy | Makes one HTTP request per target and follows redirects. |
| `2` | Unused | Reserved; it is not a separate scan mode in the current documented interface. |
| `3` | Aggressive | Runs additional plugin requests when a level-1 fingerprint matches. |
| `4` | Heavy | Runs aggressive tests from all plugins against all URLs and can generate substantial traffic. |

Run a level-1 scan:

```bash
whatweb -a 1 https://example.com
```

Run a level-3 scan:

```bash
whatweb -a 3 https://example.com
```

Run a level-4 scan:

```bash
whatweb -a 4 https://example.com
```

The useful workflow is to start with level 1, review the evidence, select the relevant plugins, then use level 3 for focused follow-up. Level 4 is not a default setting for routine reconnaissance. It can request many additional URLs, and WhatWeb does not cache aggressive plugin requests; redirects can therefore lead to repeated retrievals.

WhatWeb plugins perform fingerprinting checks. The project documentation states that the plugins do not implement intrusion- or exploit-level tests. A fingerprint match is not an exploit result.

## 6. Plugin system: how it works

Plugins are WhatWeb's fingerprint database and detection logic. The default selection loads the standard plugin set. A plugin can provide a description, author, website, match patterns, version-detection logic, passive checks, aggressive checks and Google dorks.

The engine supports several matching approaches:

| Match type | What it can identify |
|---|---|
| Text | A distinctive string in a response. |
| Regular expression | A pattern such as a version string. |
| HTTP/header patterns | Server and application disclosures. |
| HTML patterns | Generator tags, script references and application markup. |
| URL patterns | Recognisable paths and resources. |
| MD5 | Known hashes, such as a favicon fingerprint, when defined by a plugin. |
| GHDB patterns | Search patterns associated with a plugin. |
| Ruby code | Custom passive or aggressive detection logic. |

### List every plugin available in the installed build

This is the authoritative list for the version installed on the machine running the command:

```bash
whatweb --list-plugins | tee whatweb-plugins.txt
```

Export the detailed descriptions and detection information:

```bash
whatweb --info-plugins | tee whatweb-plugin-details.txt
```

Search the plugin catalogue by keyword:

```bash
whatweb --search-plugins wordpress
```

```bash
whatweb --search-plugins apache
```

```bash
whatweb --search-plugins jenkins
```

Inspect one plugin in detail:

```bash
whatweb --info-plugins wordpress
```

Inspect more than one plugin:

```bash
whatweb --info-plugins wordpress,php,apache
```

Display plugin-associated Google dorks:

```bash
whatweb --dorks wordpress
```

The full plugin catalogue changes as WhatWeb is updated and can differ between upstream source and distribution packages. The upstream README documents 1,800+ plugins; use `whatweb --list-plugins` on the actual assessment system to capture the full current inventory instead of relying on a manually copied list that may be incomplete.

### Plugin families and named examples

The plugins cover a broad range of web technologies. Examples below are names or technologies documented by the project; the local `--list-plugins` output is the definitive spelling and availability check for a particular build.

| Family | Examples / fingerprints | What to investigate |
|---|---|---|
| CMS and publishing | WordPress, Drupal, TYPO3, phpBB | Core version, extensions, themes, exposed paths and access controls. |
| Web servers | Apache, HTTPServer | Server disclosures, reverse proxies, response behaviour and supported versions. |
| Languages and runtimes | PHP, Java, Python, Ruby, Perl, ASP.NET, ColdFusion | Runtime version, framework dependencies and vendor security notices. |
| JavaScript and front-end | JQuery, Script, HTML5, X-UA-Compatible | Client-side dependencies, exposed source maps and referenced API routes. |
| Cloud and edge infrastructure | Cloudflare, Amazon CloudFront, Microsoft Azure, Amazon Elastic Load Balancer | CDN behaviour, origin separation, proxy headers and public configuration clues. |
| Enterprise and network products | F5 BIG-IP, Cisco Meraki, Plex Media Server, GoAnywhere Web Client | Product identity, management interface exposure and confirmed product version. |
| Security and response metadata | Modern-Security-Headers, Content-Security-Policy, Strict-Transport-Security | Header configuration and browser-side security controls. |
| General response fingerprints | Cookies, Title, IP, Country, Email, UncommonHeaders | Response metadata and clues requiring manual validation. |

Other names documented in the project changelog include Meta-Facebook-Infrastructure, Netflix-Platform, VKontakte-Platform, Distributed-Tracing, Baidu-Platform, Alibaba-Aliyun and Weibo-Platform. Availability and exact plugin names depend on the installed release.

### Plugin names referenced in this cheatsheet

The examples and workflows in this article refer to the following plugin names or plugin families. Confirm the exact spelling in your installed build before selecting a plugin: `Adminer`, `Amazon-CloudFront`, `Amazon-Elastic-Load-Balancer`, `Angular`, `Apache`, `ASP_NET`, `Baidu-Platform`, `Charset`, `Cisco-Meraki`, `CloudFlare`, `ColdFusion`, `Content-Security-Policy`, `Distributed-Tracing`, `Drupal`, `F5-Big-IP`, `Grep`, `GoAnywhere-Web-Client`, `HTML5`, `HTTPServer`, `JQuery`, `Java`, `Jenkins`, `Joomla`, `Meta-Facebook-Infrastructure`, `Microsoft-Azure`, `Modern-Security-Headers`, `Netflix-Platform`, `Nginx`, `PHP`, `Perl`, `phpBB`, `phpMyAdmin`, `Plex-Media-Server`, `Python`, `React`, `Ruby`, `Script`, `Shopify`, `Strict-Transport-Security`, `TYPO3`, `VKontakte-Platform`, `Weibo-Platform`, `WordPress` and `X-UA-Compatible`.

This is the list of names referenced in the article, not a replacement for WhatWeb's full 1,800+ plugin catalogue. Export the complete catalogue from the exact installation with `whatweb --list-plugins | tee whatweb-plugins.txt`.

### Select plugins

Run a single plugin:

```bash
whatweb -p wordpress https://example.com
```

Run a focused set:

```bash
whatweb -p wordpress,php,apache https://example.com
```

Add a plugin to the default selection:

```bash
whatweb -p +wordpress https://example.com
```

Exclude a plugin from the default selection:

```bash
whatweb -p -wordpress https://example.com
```

Load a plugin directory in addition to the normal selection:

```bash
whatweb -p +/opt/whatweb-plugins/ https://example.com
```

Load a specific plugin file:

```bash
whatweb -p +/opt/whatweb-plugins/custom.rb https://example.com
```

The `+` modifier adds to the default selection, `-` removes from it, and an unmodified list selects the specified plugins rather than the default full set. Check `whatweb --help` on your installed release before combining directories and plugin names.

### Disabled plugins

Some plugins are stored separately under `plugins-disabled/` and are not loaded in the normal selection. The upstream project specifically notes that the Charset plugin is disabled by default because character-set detection can impose a significant performance cost.

Enable the disabled plugin directory for an authorised test where it is needed:

```bash
whatweb -p +plugins-disabled/ https://example.com
```

Enable the Charset plugin file directly from the source repository:

```bash
whatweb -p +plugins-disabled/charset.rb https://example.com
```

The Charset plugin is required for certain optional output integrations, including the documented MongoDB workflow. Check the current README for the exact optional dependency requirements of your release.

## 7. Custom fingerprints and plugin development

A custom fingerprint is useful when an internal or proprietary application exposes a repeatable marker that the standard plugin set does not recognise.

Suppose a lab application returns this generator tag:

```html
<meta name="generator" content="ExampleCMS 2.4">
```

Define a text-based custom plugin from the command line:

```bash
whatweb --custom-plugin=":text=>'ExampleCMS 2.4'" https://lab.example.test
```

Define a version-matching pattern:

```bash
whatweb --custom-plugin=":version=>/ExampleCMS[ ]?v?([0-9.]+)/" https://lab.example.test
```

Define a custom GHDB pattern:

```bash
whatweb --custom-plugin=":ghdb=>'intitle:ExampleCMS'" https://lab.example.test
```

Define an MD5 fingerprint:

```bash
whatweb --custom-plugin=":md5=>'8666257030b94d3bdb46e05945f60b42'" https://lab.example.test
```

These command-line examples follow the custom-plugin syntax documented by WhatWeb. Use a stable, distinctive marker and test it against positive and negative examples. A generic string such as `Login` is weak evidence and can produce false positives.

### Writing Ruby plugins

For more advanced fingerprints, build a Ruby plugin using the official tutorials in the WhatWeb repository:

- [Official plugin tutorial directory](https://github.com/urbanadventurer/WhatWeb/tree/master/my-plugins)
- [WhatWeb wiki](https://github.com/urbanadventurer/WhatWeb/wiki/)
- [Plugin development documentation](https://github.com/urbanadventurer/WhatWeb/wiki/Development)

A practical development sequence:

1. Capture a known-good response from the application you control.
2. Identify a marker that is stable across normal responses.
3. Check whether the marker is unique enough to avoid matching unrelated products.
4. Add passive detection first.
5. Add version detection only where the response exposes a reliable version signal.
6. Add aggressive checks only when an extra request adds meaningful confidence.
7. Test against a positive fixture, a negative fixture and a response with the marker removed.
8. Document the evidence and known false-positive conditions.

## 8. HTTP request controls

### Change the User-Agent

```bash
whatweb -U "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36" https://example.com
```

A custom User-Agent is useful for checking whether an application serves different content to different clients. Record the value used so the test can be reproduced.

### Add an HTTP header

```bash
whatweb -H "X-Requested-With: XMLHttpRequest" https://example.com
```

Add more than one header:

```bash
whatweb -H "Accept: text/html" -H "X-Requested-With: XMLHttpRequest" https://example.com
```

Set a Host header when assessing a virtual host you are authorised to test:

```bash
whatweb -H "Host: portal.example.test" http://192.0.2.10
```

Compare the default response with the virtual-host response. A different application, title, cookie or server banner can indicate host-based routing.

### HTTP Basic Authentication

```bash
whatweb -u "testuser:testpassword" https://example.com
```

Avoid placing production credentials directly in shell history, screenshots or shared command logs. Use a dedicated test account and the credential-handling method approved for the assessment environment.

### Supply a cookie

```bash
whatweb -c "session=TEST_SESSION_VALUE" https://example.com
```

Supply multiple cookies:

```bash
whatweb -c "session=TEST_VALUE; preference=dark" https://example.com
```

Use a cookie jar:

```bash
whatweb --cookie-jar=cookies.txt https://example.com
```

Disable automatic cookie handling:

```bash
whatweb --no-cookies https://example.com
```

Cookies can change the content returned by an application. Compare unauthenticated and authenticated views when both are in scope, and do not expose real session values in published evidence.

## 9. Redirect handling

Control redirect behaviour with `--follow-redirect`.

Do not follow redirects:

```bash
whatweb --follow-redirect=never https://example.com
```

Follow HTTP redirects only:

```bash
whatweb --follow-redirect=http-only https://example.com
```

Follow meta redirects only:

```bash
whatweb --follow-redirect=meta-only https://example.com
```

Follow same-site redirects:

```bash
whatweb --follow-redirect=same-site https://example.com
```

Follow all redirects:

```bash
whatweb --follow-redirect=always https://example.com
```

Set the redirect limit:

```bash
whatweb --max-redirects=5 https://example.com
```

Redirects matter. A hostname may redirect to a CDN, identity provider, regional front end or different application. Record the original URL and the final destination; do not attribute the final server's fingerprint to the original host without noting the redirect chain.

## 10. Proxy support and Burp Suite

Send WhatWeb traffic through a local HTTP proxy:

```bash
whatweb --proxy=127.0.0.1:8080 https://example.com
```

Use proxy authentication where required:

```bash
whatweb --proxy=127.0.0.1:8080 --proxy-user="proxyuser:proxypassword" https://example.com
```

A practical Burp workflow:

1. Start Burp Suite and configure a local proxy listener.
2. Point WhatWeb at the listener with `--proxy`.
3. Run a level-1 scan against the authorised target.
4. Inspect the requests and responses in Burp's HTTP history.
5. Correlate the headers, cookies, redirects and paths with the WhatWeb plugin matches.
6. Reproduce interesting requests manually and preserve the response evidence.

For HTTPS interception, the proxy certificate must be trusted by the environment running WhatWeb. Do not disable certificate validation as a blanket workaround.

## 11. Grep: search response content

`--grep` searches response content for a supplied string or regular expression and reports matching results through the Grep plugin.

Search for a marker:

```bash
whatweb --grep "powered by ExampleCMS" https://example.com
```

Search for a regular expression:

```bash
whatweb --grep "/ExampleCMS[ ]?v?[0-9.]+/" https://example.com
```

Search for a distinctive internal banner in a lab:

```bash
whatweb --grep "Internal Management Portal" https://lab.example.test
```

Use distinctive indicators. Common words, generic login text and generic error strings are poor fingerprints on their own.

## 12. Technology-led reconnaissance

WhatWeb helps determine where to focus manual review. The following commands are starting points; confirm that the corresponding plugin exists in your build with `whatweb --search-plugins`.

### WordPress

```bash
whatweb --info-plugins wordpress
```

```bash
whatweb -a 3 -p wordpress https://example.com
```

Review evidence such as `/wp-content/`, `/wp-includes/`, `/wp-login.php`, generator metadata, WordPress-specific cookies and plugin or theme references.

Inspect public robots instructions:

```bash
curl -i https://example.com/robots.txt
```

Inspect the public readme if it is exposed:

```bash
curl -i https://example.com/readme.html
```

Research direction: establish the core version, identify confirmed plugins and themes, check their vendor advisories, and review administrative access controls. An asset URL mentioning a plugin name does not prove the component is installed or vulnerable.

### Joomla

```bash
whatweb --info-plugins joomla
```

```bash
whatweb -a 3 -p joomla https://example.com
```

Review public application resources, extension references, administrator access controls and version evidence. Do not infer an installed extension from an unverified path guess.

### Drupal

```bash
whatweb --info-plugins drupal
```

```bash
whatweb -a 3 -p drupal https://example.com
```

Review core-version evidence, module and theme references, public configuration disclosures and access controls. Validate the affected version against Drupal's security advisories.

### Apache and Nginx

```bash
whatweb --search-plugins apache
```

```bash
whatweb --search-plugins nginx
```

```bash
whatweb -p apache,nginx https://example.com
```

Review server banners, reverse-proxy indicators, error pages, redirects and response headers. The visible server may be a front-end proxy rather than the application server.

### PHP and server-side frameworks

```bash
whatweb --search-plugins php
```

```bash
whatweb -p php https://example.com
```

Review `X-Powered-By`, PHP session cookies, framework-specific cookies, error messages and application paths. Compare confirmed runtime versions with vendor support status and security advisories.

### JavaScript and front-end libraries

```bash
whatweb --search-plugins jquery
```

```bash
whatweb --search-plugins react
```

```bash
whatweb --search-plugins angular
```

Inspect script references in the returned HTML:

```bash
curl -sS https://example.com | grep -Eo '<script[^>]+src="[^"]+"'
```

Research direction: identify exposed source maps, public JavaScript bundles, API routes, dependency versions and client-side configuration. A library fingerprint is not evidence of a server-side vulnerability.

### Jenkins and CI/CD services

```bash
whatweb --search-plugins jenkins
```

```bash
whatweb -p jenkins https://example.com
```

If Jenkins is confirmed, review anonymous access, build metadata exposure, plugin versions, pipeline permissions and authentication boundaries. A Jenkins fingerprint does not prove anonymous build access.

### Database administration interfaces

```bash
whatweb --search-plugins phpmyadmin
```

```bash
whatweb --search-plugins adminer
```

```bash
whatweb -p phpmyadmin,adminer https://example.com
```

Review exposure, authentication, version evidence and vendor advisories. Do not attempt database access or modification without explicit authorisation.

## 13. HTTP headers and cookie analysis

Run a verbose scan to inspect plugin findings and response headers:

```bash
whatweb -v https://example.com
```

Inspect response headers directly:

```bash
curl -sSI https://example.com
```

Capture the response headers without printing the response body:

```bash
curl -sS -D - -o /dev/null https://example.com
```

Headers worth reviewing include:

| Header | Review point |
|---|---|
| `Strict-Transport-Security` | HTTPS enforcement and policy scope. |
| `Content-Security-Policy` | Script, style, frame and resource restrictions. |
| `X-Frame-Options` | Framing policy and legacy clickjacking protection. |
| `X-Content-Type-Options` | MIME-sniffing behaviour. |
| `Referrer-Policy` | Referrer information sent by the browser. |
| `Permissions-Policy` | Browser feature restrictions. |
| `Set-Cookie` | `Secure`, `HttpOnly`, `SameSite`, path, domain and expiry attributes. |

A missing header is not automatically a vulnerability. Assess the application's architecture, browser behaviour, threat model and applicable security requirements before making a finding.

## 14. Virtual hosts and host-based routing

One IP address can host multiple applications. If you have an authorised hostname-to-IP mapping, test the intended Host header:

```bash
whatweb -H "Host: portal.example.test" http://192.0.2.10
```

Compare it with the default response:

```bash
whatweb http://192.0.2.10
```

Look for differences in status codes, page titles, cookies, redirects, server headers and application fingerprints. A difference can reveal host-based routing; it does not by itself prove a virtual-host access-control flaw.

## 15. Output formats and evidence collection

Save brief, greppable output:

```bash
whatweb --log-brief=whatweb-brief.txt https://example.com
```

Save verbose output:

```bash
whatweb --log-verbose=whatweb-verbose.txt https://example.com
```

Save JSON:

```bash
whatweb --log-json=whatweb.json https://example.com
```

Save verbose JSON:

```bash
whatweb --log-json-verbose=whatweb-verbose.json https://example.com
```

Save XML:

```bash
whatweb --log-xml=whatweb.xml https://example.com
```

Save SQL INSERT statements:

```bash
whatweb --log-sql=whatweb.sql https://example.com
```

Generate SQL table-creation statements:

```bash
whatweb --log-sql-create=schema.sql
```

Save MagicTree XML:

```bash
whatweb --log-magictree=whatweb-magictree.xml https://example.com
```

Save Ruby object inspection output:

```bash
whatweb --log-object=whatweb-object.txt https://example.com
```

Save errors separately:

```bash
whatweb --log-errors=whatweb-errors.txt https://example.com
```

Use multiple log formats in one scan:

```bash
whatweb --log-brief=brief.txt --log-json=results.json --log-errors=errors.txt https://example.com
```

The upstream documentation also describes MongoDB and Elasticsearch logging options. These integrations require optional dependencies and configuration; consult the README for your exact release before enabling them. JSON and MongoDB workflows may require character-set detection support through the Charset plugin and `rchardet` dependency.

## 16. Performance and stability

The current upstream defaults documented in WhatWeb are 25 threads, a 15-second connection timeout and a 30-second read timeout. Check the installed version's help for the exact defaults.

Set the number of concurrent threads:

```bash
whatweb -t 5 https://example.com
```

Set the connection timeout:

```bash
whatweb --open-timeout=10 https://example.com
```

Set the response read timeout:

```bash
whatweb --read-timeout=20 https://example.com
```

Wait between connections:

```bash
whatweb --wait=2 -t 1 https://example.com
```

Disable automatic cookie handling where session continuity is not required:

```bash
whatweb --no-cookies -t 50 -i targets.txt
```

Use quiet mode:

```bash
whatweb -q https://example.com
```

Suppress error messages:

```bash
whatweb --no-errors https://example.com
```

Enable verbose output:

```bash
whatweb -v https://example.com
```

Use additional verbosity for debugging:

```bash
whatweb -vv --debug https://example.com
```

Control colour output:

```bash
whatweb --color=never https://example.com
```

Force immediate output flushing:

```bash
whatweb --output-sync -t 5 https://example.com
```

Set an output buffer size:

```bash
whatweb --output-buffer-size=10 -t 25 https://example.com
```

The current upstream release automatically adjusts output buffering based on thread count. High thread counts can increase load on the target and local machine. Choose concurrency for the assessment environment and agreed traffic limits, not to conceal scanning activity.

### Profiling

Enable profiling to standard error:

```bash
WHATWEB_PROFILE=1 ./whatweb -t 25 -i targets.txt
```

Save profiling output to a file:

```bash
WHATWEB_PROFILE=1 WHATWEB_PROFILE_FILE=profile.txt ./whatweb -t 25 -i targets.txt
```

Profiling requires the optional `ruby-prof` gem.

## 17. Chaining WhatWeb with other tools

WhatWeb identifies technologies. Other tools answer different questions. Keep the stages separate and validate the output between them.

### WhatWeb + Nmap

Identify reachable web services first:

```bash
nmap -Pn -sV -p 80,443,8080,8443 192.0.2.10
```

Fingerprint the discovered web services:

```bash
whatweb http://192.0.2.10 http://192.0.2.10:8080
```

Nmap identifies reachable ports and service information; WhatWeb fingerprints the HTTP application layer. A front-end proxy can obscure the service behind it.

### WhatWeb + HTTP probing

Probe a host list for responding web services:

```bash
httpx -l hosts.txt -silent | whatweb -i /dev/stdin
```

Save the responding URLs first if you want a repeatable target list:

```bash
httpx -l hosts.txt -silent -o web-targets.txt
```

Then run WhatWeb:

```bash
whatweb -i web-targets.txt --log-json=whatweb-results.json
```

### WhatWeb + Nuclei

Use WhatWeb fingerprints to prioritise relevant, authorised vulnerability checks. Review templates and avoid destructive or intrusive checks unless the engagement explicitly permits them.

Run informational and lower-severity templates as an initial review:

```bash
nuclei -u https://example.com -severity info,low,medium
```

Filter to a relevant technology tag after confirming that the tag and templates exist in the installed Nuclei template set:

```bash
nuclei -u https://example.com -tags wordpress -severity info,low,medium
```

A Nuclei match still requires validation. Record the template ID, request, response, affected version and reproduction conditions.

### WhatWeb + curl

Run WhatWeb:

```bash
whatweb -v https://example.com
```

Inspect the complete response:

```bash
curl -i https://example.com
```

Inspect the headers only:

```bash
curl -sSI https://example.com
```

Inspect a public resource:

```bash
curl -i https://example.com/robots.txt
```

WhatWeb gives you the fingerprint. Curl gives you a direct view of the HTTP response you need to validate it.

### WhatWeb + Burp Suite

Route WhatWeb through Burp, inspect the request and response, and reproduce any relevant behaviour manually. Use Burp to confirm what the application returned rather than treating the scanner's summary as the only evidence.

### WhatWeb + DNS reconnaissance

Collect DNS records for an in-scope hostname:

```bash
dig example.com A example.com AAAA example.com MX example.com NS example.com TXT
```

Correlate the DNS results with WhatWeb's observed IP address, server header and redirect destinations. DNS records and HTTP fingerprints describe different parts of the infrastructure; do not assume they identify the same origin server.

## 18. Practical assessment workflows

### Workflow A: Initial fingerprinting

```bash
whatweb -a 1 -v https://example.com
```

```bash
curl -sSI https://example.com
```

```bash
curl -i https://example.com/robots.txt
```

```bash
whatweb --log-json=initial-results.json https://example.com
```

Objective: identify the visible stack, preserve the initial evidence and establish which findings need further validation.

### Workflow B: Targeted CMS verification

```bash
whatweb --info-plugins wordpress
```

```bash
whatweb -a 3 -p wordpress https://example.com
```

```bash
curl -i https://example.com/robots.txt
```

Objective: confirm the CMS fingerprint and gather enough evidence to research its core, extensions and security advisories.

### Workflow C: Multi-host comparison

```bash
whatweb -i targets.txt -t 5 --log-json=host-comparison.json
```

Objective: compare technologies across authorised development, staging and production environments. Differences can reveal inconsistent patch levels or exposed services that need review.

### Workflow D: Custom application fingerprint

```bash
whatweb --custom-plugin=":text=>'ExampleCMS 2.4'" https://lab.example.test
```

```bash
whatweb --log-json=custom-fingerprint.json https://lab.example.test
```

Objective: create a repeatable identification rule for an application that is not covered by a built-in plugin.

### Workflow E: Version-led vulnerability research

```bash
whatweb -v -a 3 https://example.com
```

```bash
whatweb --info-plugins wordpress
```

Objective: establish which product and version indicators are present, then compare the confirmed version and configuration with vendor advisories. Do not report a CVE from a banner alone.

## 19. Interpreting the output

A typical result may look like this:

```text
https://example.com [200 OK] Apache[2.4] HTML5 HTTPServer[Apache/2.4] IP[192.0.2.10] PHP[8.2] Title[Example Application] X-Powered-By[PHP/8.2]
```

| Output | Meaning | Validation step |
|---|---|---|
| `200 OK` | The request received a successful HTTP response. | Confirm the response belongs to the intended application. |
| `301` / `302` | The server redirected the request. | Inspect the destination and redirect chain. |
| `Apache` | An Apache-related fingerprint matched. | Inspect the server response and determine whether a proxy is involved. |
| `HTTPServer` | A server header or server-related indicator matched. | Compare against raw response headers. |
| `PHP` | PHP-related indicators matched. | Establish whether a precise version is exposed and current. |
| `Title` | The HTML document title was identified. | Compare it with the expected application. |
| `Cookies` | Cookie names or attributes were identified. | Review cookie scope and security attributes without disclosing values. |
| `UncommonHeaders` | Non-standard response headers were observed. | Determine whether they disclose infrastructure or application behaviour. |

Treat each match as an observation. Confidence increases when independent indicators agree and the response is reproducible.

## 20. Common mistakes

| Mistake | Why it causes problems |
|---|---|
| Trusting one fingerprint | A single marker can be spoofed, removed or shared by unrelated software. |
| Treating a banner as an exact version | Banners can be customised, proxied or misleading. |
| Jumping straight to level 4 | Heavy scanning can generate unnecessary requests. |
| Ignoring redirects | The final response may come from a different hostname or service. |
| Ignoring virtual hosts | Multiple applications can share one address. |
| Publishing session cookies | Real tokens can expose authenticated access. |
| Assuming a CVE from a product name | The affected version, configuration and patch state still need confirmation. |
| Treating a scanner match as proof | Fingerprinting identifies indicators; it does not prove exploitability. |
| Failing to save the output | Findings become harder to reproduce and compare. |
| Forgetting disabled plugins | The default plugin set may not include every optional detector. |

## 21. Quick command reference

| Command | Purpose |
|---|---|
| `whatweb --version` | Show the installed version. |
| `whatweb --help` | Show complete help. |
| `whatweb --short-help` | Show short help. |
| `whatweb TARGET` | Fingerprint a target. |
| `whatweb -i targets.txt` | Read targets from a file. |
| `whatweb -a 1 TARGET` | Run level-1 fingerprinting. |
| `whatweb -a 3 TARGET` | Run targeted aggressive checks after matches. |
| `whatweb -a 4 TARGET` | Run heavy plugin checks. |
| `whatweb --list-plugins` | List registered plugins. |
| `whatweb --info-plugins` | Display plugin details. |
| `whatweb --search-plugins KEYWORD` | Search the plugin catalogue. |
| `whatweb -p wordpress TARGET` | Run selected plugins. |
| `whatweb -p +plugins-disabled/ TARGET` | Add disabled plugins. |
| `whatweb --dorks wordpress` | Show plugin-associated dorks. |
| `whatweb --grep TEXT TARGET` | Search response content. |
| `whatweb --custom-plugin=DEFINITION TARGET` | Define a command-line custom fingerprint. |
| `whatweb -U AGENT TARGET` | Set the User-Agent. |
| `whatweb -H 'Header: value' TARGET` | Add an HTTP header. |
| `whatweb -u 'user:pass' TARGET` | Use HTTP Basic Authentication. |
| `whatweb -c 'name=value' TARGET` | Set a cookie. |
| `whatweb --cookie-jar=FILE TARGET` | Use a cookie jar. |
| `whatweb --no-cookies TARGET` | Disable automatic cookie handling. |
| `whatweb --proxy=HOST:PORT TARGET` | Use an HTTP proxy. |
| `whatweb --follow-redirect=never TARGET` | Do not follow redirects. |
| `whatweb --max-redirects=5 TARGET` | Set the redirect limit. |
| `whatweb -t 5 TARGET` | Set thread count. |
| `whatweb --open-timeout=10 TARGET` | Set connection timeout. |
| `whatweb --read-timeout=20 TARGET` | Set response timeout. |
| `whatweb --wait=2 -t 1 TARGET` | Add a delay between connections. |
| `whatweb -v TARGET` | Enable verbose output. |
| `whatweb -vv --debug TARGET` | Enable deeper debugging. |
| `whatweb --log-brief=FILE TARGET` | Save brief output. |
| `whatweb --log-verbose=FILE TARGET` | Save verbose output. |
| `whatweb --log-json=FILE TARGET` | Save JSON output. |
| `whatweb --log-json-verbose=FILE TARGET` | Save verbose JSON output. |
| `whatweb --log-xml=FILE TARGET` | Save XML output. |
| `whatweb --log-sql=FILE TARGET` | Save SQL INSERT statements. |
| `whatweb --log-magictree=FILE TARGET` | Save MagicTree XML. |
| `whatweb --log-errors=FILE TARGET` | Save errors separately. |
| `whatweb --output-sync TARGET` | Flush output immediately. |
| `whatweb --output-buffer-size=10 TARGET` | Set the output buffer size. |

## 22. Final methodology

The tool is only as useful as the reasoning behind the scan. A clean workflow looks like this:

1. **Define scope.** Confirm hostnames, IP addresses, ports, paths and traffic limits.
2. **Fingerprint first.** Start at aggression level 1.
3. **Review the plugin matches.** Inspect the plugin details and identify the indicators that produced each result.
4. **Correlate evidence.** Compare headers, cookies, HTML, redirects, DNS and service-discovery results.
5. **Select relevant plugins.** Avoid sending every aggressive test when a focused plugin can answer the question.
6. **Validate the technology.** Reproduce the response with curl or inspect it through Burp.
7. **Research the product.** Check vendor documentation, security advisories, affected versions and patch status.
8. **Test the security boundary.** Perform only the checks permitted by the engagement.
9. **Preserve evidence.** Save raw responses, scanner output, timestamps and reproduction steps.
10. **Report what you proved.** Separate confirmed facts, likely indicators and unverified leads.

## Final note

WhatWeb is a fingerprinting engine, not a substitute for analysis. The plugin match tells you what to investigate; the response evidence tells you whether the match holds up.

**Fingerprint first. Investigate second. Validate everything.**

---

## References

1. [WhatWeb — official repository and README](https://github.com/urbanadventurer/WhatWeb)
2. [WhatWeb — official plugin tutorials](https://github.com/urbanadventurer/WhatWeb/tree/master/my-plugins)
3. [WhatWeb — official wiki](https://github.com/urbanadventurer/WhatWeb/wiki/)
4. [WhatWeb — changelog](https://github.com/urbanadventurer/WhatWeb/blob/master/CHANGELOG.md)
5. [Kali Linux — WhatWeb documentation](https://www.kali.org/tools/whatweb/)
6. [Ubuntu — WhatWeb manual page](https://manpages.ubuntu.com/manpages/tenacious/man1/whatweb.1.html)
7. [Nmap reference guide](https://nmap.org/book/man.html)
8. [ProjectDiscovery — Nuclei documentation](https://docs.projectdiscovery.io/tools/nuclei/overview)

**By K3ysTr0K3R**
