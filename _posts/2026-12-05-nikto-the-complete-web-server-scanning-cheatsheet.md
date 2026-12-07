---
title: "Nikto: The Complete Web Server Scanning Cheatsheet"
tags: ["nikto","web-scanning","enumeration","web-security","penetration-testing","cheatsheet"]
---
Nikto is an open-source web server scanner built around identifying outdated software, dangerous files, exposed resources, insecure configurations and known server-side issues. It is a useful reconnaissance tool when scanning a web server, especially when you need to find what is exposed before moving into manual testing. However, knowing how to execute Nikto is not the same as knowing how to use it. This cheatsheet covers installation, scanning, virtual hosts, HTTPS, authentication, scan tuning, plugins, reporting, proxies, debugging and practical usage techniques. It also includes the available plugin inventory and the options worth knowing. The examples use authorised lab environments and systems you have permission to test on.

## 1. Installation

### Kali Linux / Debian

```bash
sudo apt update && sudo apt install nikto
```

Verify the installation:

```bash
nikto -Version
```

Display the available command-line options:

```bash
nikto -Help
```

Check the installed plugin and database versions:

```bash
nikto -Version
```

### Install from the upstream repository

```bash
git clone https://github.com/sullo/nikto.git
```

```bash
cd nikto/program
```

Run Nikto directly through Perl:

```bash
perl nikto.pl -h https://example.test
```

### Docker

```bash
docker pull ghcr.io/sullo/nikto:latest
```

Run a scan:

```bash
docker run --rm ghcr.io/sullo/nikto:latest -h https://example.test
```

## 2. Basic Scanning

The `-h` argument specifies the target host.

Basic HTTP scan:

```bash
nikto -h http://example.test
```

HTTPS scan:

```bash
nikto -h https://example.test
```

Scan an IP address:

```bash
nikto -h 192.0.2.10
```

Scan a specific port:

```bash
nikto -h example.test -port 8080
```

Scan multiple ports:

```bash
nikto -h example.test -port 80,443,8080,8443
```

Scan a port range:

```bash
nikto -h example.test -port 8000-8100
```

Scan a list of targets:

```bash
nikto -h targets.txt
```

Nikto accepts hostnames, IP addresses and files containing targets. It can also process Nmap greppable output.

### Useful scanning combinations

Set a maximum scan duration:

```bash
nikto -h https://example.test -maxtime 30m
```

Increase the request timeout:

```bash
nikto -h https://example.test -timeout 20
```

Add a delay between tests:

```bash
nikto -h https://example.test -Pause 1
```

Combine time limits and request delays:

```bash
nikto -h https://example.test -maxtime 30m -timeout 20 -Pause 0.5
```

Disable interactive features:

```bash
nikto -h https://example.test -nointeractive
```

Skip the startup update check:

```bash
nikto -h https://example.test -nocheck
```

The last option is useful in controlled offline environments. Keep the scanner and its databases updated outside those environments.

## 3. HTTPS and TLS

Nikto supports SSL/TLS scanning.

Scan an HTTPS URL:

```bash
nikto -h https://example.test
```

Force SSL on a specified port:

```bash
nikto -h example.test -port 8443 -ssl
```

Disable SSL:

```bash
nikto -h example.test -nossl
```

Disable TLS connection reuse:

```bash
nikto -h https://example.test -nosslkeepalive
```

The last option is useful when a server behaves incorrectly with reused TLS connections.

Nikto 2.6.1 enables TLS keep-alives by default, improving scan performance through connection reuse.

### TLS certificate information

The `ssl` plugin checks SSL certificates and related configuration.

```bash
nikto -h https://example.test -Plugins ssl
```

For a client certificate:

```bash
nikto -h https://example.test -RSAcert client.crt -key client.key
```

Certificate-based authentication requires the appropriate certificate and private key.

## 4. Virtual Hosts

An IP address can host multiple websites. Scanning the IP without supplying the intended hostname may return the wrong virtual host.

Use `-vhost` to specify the Host header.

```bash
nikto -h 192.0.2.10 -vhost app.example.test
```

Another example:

```bash
nikto -h 192.0.2.10 -port 443 -ssl -vhost portal.example.test
```

This is particularly useful when testing:

- Virtual hosting configurations.
- Reverse proxies.
- Load balancers.
- Multiple applications sharing an IP address.
- Applications that rely on hostname-based routing.

A scan against the wrong virtual host can produce misleading results.

## 5. Application Paths and Web Roots

Use `-root` when the application is hosted under a specific directory.

```bash
nikto -h https://example.test -root /portal
```

Example:

```bash
nikto -h https://example.test -root /wordpress
```

Remove a trailing slash from the URL:

```bash
nikto -h https://example.test/admin/ -noslash
```

Follow HTTP redirects:

```bash
nikto -h https://example.test -followredirects
```

### CGI directories

Nikto can scan specific CGI directories.

Scan all configured CGI directories:

```bash
nikto -h https://example.test -Cgidirs all
```

Disable CGI directory scanning:

```bash
nikto -h https://example.test -Cgidirs none
```

Specify directories:

```bash
nikto -h https://example.test -Cgidirs "/cgi/ /cgi-bin/ /scripts/"
```

The `cgi` plugin is responsible for CGI-related enumeration.

## 6. Authentication and Custom Headers

Some applications require authentication before their resources become accessible.

### HTTP Basic Authentication

```bash
nikto -h https://example.test -id 'username:password'
```

Specify an authentication realm:

```bash
nikto -h https://example.test -id 'username:password:Restricted Area'
```

### Custom HTTP Headers

Use `-Add-header` to supply additional HTTP headers.

Bearer token:

```bash
nikto -h https://example.test -Add-header "Authorization: Bearer TOKEN"
```

Custom cookie:

```bash
nikto -h https://example.test -Add-header "Cookie: sessionid=SESSION_VALUE"
```

Custom application header:

```bash
nikto -h https://example.test -Add-header "X-Custom-Header: research"
```

Multiple headers:

```bash
nikto -h https://example.test -Add-header "Authorization: Bearer TOKEN" -Add-header "X-Custom-Header: research"
```

**Research note:** Credentials supplied directly through command-line arguments can appear in shell history and process listings. Protect them accordingly.

## 7. Scan Tuning

Scan tuning controls which categories of tests Nikto executes.

The `-Tuning` argument accepts individual identifiers that determine which tests are included or excluded.

| Identifier | Test category |
|---|---|
| `0` | File Upload |
| `1` | Interesting Files / Seen in Logs |
| `2` | Misconfiguration / Default Files |
| `3` | Information Disclosure |
| `4` | Injection (XSS / Script / HTML) |
| `5` | Remote File Retrieval – Inside Web Root |
| `6` | Denial of Service |
| `7` | Remote File Retrieval – Server Wide |
| `8` | Command Execution / Remote Shell |
| `9` | SQL Injection |
| `a` | Authentication Bypass |
| `b` | Software Identification |
| `c` | Remote Source Inclusion |
| `d` | WebService |
| `e` | Administrative Console |
| `f` | XML Injection |
| `x` | Reverse Tuning / Exclusion |

### Examples

Test for SQL injection:

```bash
nikto -h https://example.test -Tuning 9
```

Test for XSS-related injection:

```bash
nikto -h https://example.test -Tuning 4
```

Test for information disclosure and configuration problems:

```bash
nikto -h https://example.test -Tuning 23
```

Test for software identification:

```bash
nikto -h https://example.test -Tuning b
```

Test for web services:

```bash
nikto -h https://example.test -Tuning d
```

Test multiple categories:

```bash
nikto -h https://example.test -Tuning 1234
```

Exclude denial-of-service tests:

```bash
nikto -h https://example.test -Tuning x6
```

Exclude DoS and software identification:

```bash
nikto -h https://example.test -Tuning x6b
```

**Important:** Tuning is a filter for test categories, not a guarantee that a scan is non-intrusive. Review the selected plugins and individual checks as well.

## 8. Nikto Plugins

Plugins extend Nikto's functionality.

They handle different parts of the assessment, including server identification, configuration checks, application-specific tests, reconnaissance and report generation.

To display the plugins available in your installation:

```bash
nikto -list-plugins
```

This is the authoritative command for checking the inventory of the installed build.

### Plugin selection

Run a specific plugin:

```bash
nikto -h https://example.test -Plugins headers
```

Run multiple plugins:

```bash
nikto -h https://example.test -Plugins "headers;robots;ssl"
```

Exclude a plugin from all available plugins:

```bash
nikto -h https://example.test -Plugins "@@ALL;-robots"
```

Use the default plugin selection:

```bash
nikto -h https://example.test -Plugins "@@DEFAULT"
```

Some useful plugin macros include:

| Macro | Description |
|---|---|
| `@@ALL` | All loaded plugins |
| `@@DEFAULT` | Default plugin selection |
| `@@NONE` | No plugins |

Macro definitions can depend on the configuration file.

### Plugin parameters

Plugins can accept parameters.

For example:

```bash
nikto -h https://example.test -Plugins "tests(report:500)"
```

This reports progress after the specified number of tests.

Enable verbose debugging for an individual plugin:

```bash
nikto -h https://example.test -Plugins "apache_expect_xss(verbose,debug)"
```

The plugin name and its supported parameters can be inspected using `-list-plugins`.

### Full documented plugin inventory

The following inventory is based on the upstream project's plugin documentation, with the obsolete dictionary attack entry excluded in accordance with the 2.6.1 release notes.

#### Assessment and reconnaissance plugins

| Plugin | Description |
|---|---|
| `apacheusers` | Checks whether Apache usernames can be enumerated. |
| `apache_expect_xss` | Checks for XSS through Apache's Expect HTTP header handling. |
| `auth` | Checks authentication realms. |
| `cgi` | Enumerates potential CGI directories. |
| `content_search` | Searches response content for interesting strings. |
| `cookies` | Looks for internal IP addresses disclosed in HTTP cookies. |
| `favicon` | Compares favicon fingerprints against known values. |
| `headers` | Performs checks against returned HTTP headers. |
| `httpoptions` | Examines HTTP options and supported methods. |
| `ms10_070` | Checks for the MS10-070 vulnerability. |
| `msgs` | Checks server versions against known issues. |
| `multiple_index` | Checks for multiple index files. |
| `negotiate` | Checks Apache mod_negotiation MultiViews. |
| `optionsbleed` | Checks for the OPTIONSBLEED vulnerability, CVE-2017-9798. |
| `outdated` | Checks whether server software is outdated. |
| `parked` | Detects parked hosts. |
| `paths` | Examines link paths and populates scan variables. |
| `put_del_test` | Tests HTTP PUT and DELETE functionality through upload and deletion attempts. |
| `robots` | Examines robots.txt and identifies additional paths. |
| `shellshock` | Checks for the Bash Shellshock vulnerability. |
| `siebel` | Performs application-specific Siebel checks. |
| `sitefiles` | Searches for interesting files based on site information. |
| `springboot` | Checks for exposed Spring Boot Actuator endpoints and information disclosure. |
| `ssl` | Performs SSL/TLS and certificate checks. |
| `tests` | Runs the standard Nikto test database. |

#### Reporting and output plugins

| Plugin | Description |
|---|---|
| `fileops` | Saves results to text files. |
| `report_csv` | Generates CSV reports. |
| `report_html` | Generates HTML reports. |
| `report_json` | Generates JSON reports. |
| `report_sqlg` | Generates SQL INSERT statements for a database. |
| `report_sqld` | Inserts findings directly into MySQL or PostgreSQL using DBI. |
| `report_text` | Generates text reports. |
| `report_xml` | Generates XML reports. |

**Plugin version warning:** The upstream wiki's plugin inventory still contains `dictionary_attack`, while the Nikto 2.6.1 release notes explicitly state that the dictionary attack plugin was removed. Older plugin-selection documentation also contains references to dictionary-based mutation. Do not assume those older entries are available in your installation. Always check `nikto -list-plugins`.

## 9. Important Plugins in Practice

Knowing the plugin names is useful. Knowing where they fit into an assessment is more useful.

### robots

Examines robots.txt and identifies paths that may reveal additional attack surface.

```bash
nikto -h https://example.test -Plugins robots
```

### headers

Examines HTTP response headers.

```bash
nikto -h https://example.test -Plugins headers
```

### httpoptions

Checks HTTP options and supported methods.

```bash
nikto -h https://example.test -Plugins httpoptions
```

### favicon

Uses favicon fingerprinting to help identify software.

```bash
nikto -h https://example.test -Plugins favicon
```

### outdated

Checks for outdated server components.

```bash
nikto -h https://example.test -Plugins outdated
```

### apacheusers

Checks whether usernames can be enumerated through Apache functionality.

```bash
nikto -h https://example.test -Plugins "apacheusers(enumerate,home)"
```

### springboot

Looks for exposed Spring Boot Actuator endpoints.

```bash
nikto -h https://example.test -Plugins springboot
```

### ssl

Checks TLS and certificate-related configuration.

```bash
nikto -h https://example.test -Plugins ssl
```

### put_del_test

Tests whether the server accepts HTTP PUT and DELETE operations.

```bash
nikto -h https://example.test -Plugins put_del_test
```

This plugin deserves particular attention in a production environment. It attempts upload and deletion operations, so establish the expected application behaviour and obtain approval before running it.

## 10. Output and Reporting

Scanning without preserving the results is poor research practice.

Nikto supports multiple reporting formats.

| Format | Description |
|---|---|
| `csv` | Comma-separated values |
| `htm` | HTML report |
| `json` | JSON report |
| `sql` | SQL INSERT statements |
| `sqld` | Direct database insertion |
| `txt` | Plain text report |
| `xml` | XML report |

### Save a text report

```bash
nikto -h https://example.test -output nikto-report.txt
```

### Save a JSON report

```bash
nikto -h https://example.test -output nikto-report.json
```

### Save an HTML report

```bash
nikto -h https://example.test -output nikto-report.html -Format htm
```

### Generate multiple formats in one scan

```bash
nikto -h https://example.test -output nikto-report -Format csv,htm,json,sql,txt,xml
```

Each file-based format generates its own report.

### SQL Direct

Nikto also supports direct reporting to MySQL and PostgreSQL.

```bash
nikto -h https://example.test -Format sqld
```

This requires database configuration in nikto.conf and the `NIKTO_DB_USER` and `NIKTO_DB_PASS` environment variables.

The distinction matters:

- `sql` generates SQL statements for later import.
- `sqld` connects to the configured database and inserts results during the scan.

## 11. Saving Requests and Responses

One of the more useful features for actual security research is the ability to preserve positive responses.

Use `-Save`:

```bash
nikto -h https://example.test -Save .
```

Nikto creates a directory with a name based on the host, port and date.

Individual findings are saved as text files containing information such as:

- Test ID.
- Finding description.
- HTTP response.
- Original HTTP request in JSON representation.
- Response in JSON representation.
- Reason the test matched.

This is valuable when you need to investigate why a test triggered.

A scanner finding without supporting evidence is an incomplete result.

### Replaying saved requests

Nikto includes `replay.pl`.

A saved request can be replayed against the original target:

```bash
perl utils/replay.pl -file savedir_HOST_PORT_DATE_TESTID.txt
```

Route the replay through Burp Suite:

```bash
perl utils/replay.pl -file savedir_HOST_PORT_DATE_TESTID.txt -proxy 127.0.0.1:8080
```

This allows you to inspect the original request and response in more detail and independently investigate the behaviour that triggered the finding.

It is particularly useful when validating whether an issue still exists after remediation.

## 12. Proxy Integration

Nikto can send its traffic through an HTTP proxy.

Use an existing proxy configuration:

```bash
nikto -h https://example.test -useproxy
```

Specify a proxy directly:

```bash
nikto -h https://example.test -useproxy http://127.0.0.1:8080
```

Example with Burp Suite:

```bash
nikto -h https://example.test -useproxy http://127.0.0.1:8080 -output nikto.json
```

This is useful for inspecting requests, examining responses and investigating individual findings.

For HTTPS interception, make sure the proxy and TLS certificate configuration are compatible.

## 13. Debugging and Verbose Output

Nikto provides several display options.

| Option | Description |
|---|---|
| `1` | Show redirects |
| `2` | Show received cookies |
| `3` | Show all HTTP 200 responses |
| `4` | Show URLs requiring authentication |
| `D` | Debug output |
| `E` | Display HTTP errors |
| `P` | Print progress |
| `S` | Scrub IP addresses and hostnames from displayed output |
| `V` | Verbose output |

### Verbose scanning

```bash
nikto -h https://example.test -Display V
```

### Display redirects

```bash
nikto -h https://example.test -Display 1
```

### Display HTTP errors

```bash
nikto -h https://example.test -Display E
```

### Display HTTP 200 responses

```bash
nikto -h https://example.test -Display 3
```

### Debugging

```bash
nikto -h https://example.test -Display D
```

### Display progress

```bash
nikto -h https://example.test -Display P
```

Verbose and debug output are useful when investigating unexpected scan behaviour or understanding why a test produced a result.

## 14. Request Encoding and IDS Testing

Nikto supports request encoding techniques through `-evasion`.

These techniques can be used to examine how a web server, reverse proxy, WAF or IDS handles different HTTP request representations.

| Identifier | Technique |
|---|---|
| `1` | Random URI encoding |
| `2` | Directory self-reference |
| `3` | Premature URL ending |
| `4` | Prepend a long random string |
| `5` | Fake parameter |
| `6` | TAB as request spacer |
| `7` | Change URL case |
| `8` | Windows directory separator |
| `A` | Carriage return as request spacer |
| `B` | Binary value 0x0b as request spacer |
| `R` | Random User-Agent from the database per request |

Examples:

```bash
nikto -h https://example.test -evasion 1
```

```bash
nikto -h https://example.test -evasion 2
```

```bash
nikto -h https://example.test -evasion R
```

Combine techniques where supported:

```bash
nikto -h https://example.test -evasion 127
```

These are request-transformation techniques, not a guarantee of bypassing security controls.

Nikto is not a stealth scanner. Its normal scanning behaviour is designed to test quickly and can generate obvious entries in web server logs and IDS/IPS alerts.

### User-Agent handling in Nikto 2.6.1

Nikto 2.6.1 uses a static Chrome User-Agent by default rather than rotating User-Agents on every request.

Specify a custom User-Agent:

```bash
nikto -h https://example.test -useragent "Mozilla/5.0 CustomResearchAgent"
```

Enable per-request random User-Agents:

```bash
nikto -h https://example.test -evasion R
```

The suggested-headers check retains the static User-Agent behaviour even when `-evasion R` is used.

## 15. Handling Custom 404 Responses

Some web servers return HTTP 200 responses for nonexistent pages. Others return custom error codes or response bodies.

This can produce misleading scanner results.

Nikto provides two useful options:

`-404code` specifies HTTP status codes to treat as negative responses.

`-404string` specifies a response-body string or regular expression to treat as a negative response.

Example:

```bash
nikto -h https://example.test -404code 302,301
```

Example with a response string:

```bash
nikto -h https://example.test -404string "Page not found"
```

These options are particularly useful when the application has custom routing or non-standard error handling.

Do not exclude codes or response patterns without first understanding the application's actual behaviour.

## 16. Useful Command-Line Options Reference

The following table consolidates the important command-line options documented by the project.

| Option | Purpose |
|---|---|
| `-Add-header` | Add custom HTTP headers. Can be repeated. |
| `-ask` | Control update submission prompts: yes, no or auto. |
| `-check6` | Check IPv6 connectivity. |
| `-Cgidirs` | Specify CGI directories to scan. |
| `-config` | Specify a configuration file. |
| `-Display` | Control progress, verbose and debug output. |
| `-dbcheck` | Check database and key files for syntax errors. |
| `-evasion` | Select request-encoding techniques. |
| `-followredirects` | Follow HTTP redirects. |
| `-Format` | Specify report formats. |
| `-Help` | Display help information. |
| `-h` / `-host` | Specify the target. |
| `-id` | Supply Basic authentication credentials. |
| `-ipv4` | Use IPv4 only. |
| `-ipv6` | Use IPv6 only. |
| `-key` | Specify a client certificate private key. |
| `-list-plugins` | Display available plugins without scanning. |
| `-maxtime` | Set maximum scan duration per host. |
| `-mutate` | Legacy mutation options. |
| `-mutate-options` | Supply mutation information. |
| `-nocheck` | Disable startup update checking. |
| `-nocookies` | Disable cookies from responses in subsequent requests. |
| `-nointeractive` | Disable interactive features. |
| `-nolookup` | Disable hostname lookups on IP addresses. |
| `-nossl` | Disable SSL/TLS. |
| `-nosslkeepalive` | Disable TLS connection reuse. |
| `-noslash` | Remove trailing slashes from URLs. |
| `-Option` | Override configuration values. |
| `-output` | Specify the output file. |
| `-Pause` | Set a delay between tests. |
| `-Platform` | Select nix, win or all. |
| `-Plugins` | Specify plugins to execute. |
| `-port` | Specify target ports or port ranges. |
| `-RSAcert` | Specify a client certificate. |
| `-root` | Set the application root path. |
| `-Save` | Save positive responses and supporting evidence. |
| `-ssl` | Force SSL on selected ports. |
| `-Tuning` | Select or exclude test categories. |
| `-timeout` | Set HTTP request timeout. |
| `-Userdbs` | Load user databases instead of standard databases. |
| `-useragent` | Set a custom User-Agent. |
| `-url` | Specify the target URL. |
| `-useproxy` | Use a configured or specified HTTP proxy. |
| `-Version` | Display plugin and database versions. |
| `-vhost` | Specify the virtual host. |
| `-404code` | Define HTTP codes treated as negative responses. |
| `-404string` | Define response-body text treated as negative responses. |

### Notes on legacy options

Plugin-based mutation is preferred over the older `-mutate` interface. Older mutation modes included checking additional files, password-file names and Apache username enumeration. Some legacy mutation techniques have been removed or replaced.

For plugin-specific functionality, inspect the parameters reported by `-list-plugins`.

## 17. Practical Tips and Tricks

A few things worth remembering when using Nikto in an actual assessment.

**1. Identify the virtual host first.**

A server can host multiple applications. Supply the intended hostname with `-vhost` when scanning an IP address.

**2. Do not blindly trust HTTP 200 responses.**

A server can return the same response for nonexistent resources. Investigate the baseline response before treating a finding as valid.

**3. Preserve positive responses.**

Use `-Save .` when investigating findings. The saved requests and responses make subsequent validation easier.

**4. Use scan tuning.**

You do not need every category for every assessment. Narrow the checks to the scope of your investigation.

**5. Send traffic through a proxy.**

Use Burp to inspect requests, verify the parameters Nikto sends and investigate unexpected responses.

**6. Check the plugin inventory.**

Nikto has undergone several releases and changes. Older cheatsheets contain plugin names that may no longer exist.

**7. Investigate the server's software fingerprint.**

A reported version is a starting point. Confirm it through headers, application behaviour and additional evidence before associating it with a vulnerability.

**8. Separate information disclosure from exploitable vulnerabilities.**

An exposed file, an outdated component and a confirmed vulnerability are three different findings.

**9. Account for state-changing checks.**

The `put_del_test` plugin attempts to upload and delete files. Review its behaviour and obtain permission before running it against production services.

**10. Verify every interesting result manually.**

Nikto is an automated scanner. Its results require investigation. Check the original request, status code, headers, response body and application behaviour.

## 18. Common Troubleshooting

### Nikto cannot connect to the target

Check connectivity:

```bash
curl -I https://example.test
```

Check whether the target port is reachable:

```bash
nc -vz example.test 443
```

### HTTPS requests time out

Try forcing SSL on the selected port:

```bash
nikto -h example.test -port 443 -ssl
```

### Scan takes too long

Limit scan duration:

```bash
nikto -h https://example.test -maxtime 15m
```

### Unexpected TLS connection behaviour

Disable TLS keep-alives:

```bash
nikto -h https://example.test -nosslkeepalive
```

### Plugin does not exist

Check the installed plugin inventory:

```bash
nikto -list-plugins
```

Check the local version:

```bash
nikto -Version
```

Update your source installation where applicable.

```bash
git pull
```

### Database or configuration errors

Run the database integrity check:

```bash
nikto -dbcheck
```

You can also specify an alternative configuration file:

```bash
nikto -h https://example.test -config /path/to/nikto.conf
```

## 19. Recommended Research Workflow

A more useful way to approach Nikto is to treat it as one component of a broader web assessment.

A practical workflow:

**Stage 1 — Identify the service**

Establish the target hostname, IP address, HTTP/HTTPS configuration and application path.

**Stage 2 — Initial scan**

Run a standard scan and collect the initial findings.

**Stage 3 — Identify interesting responses**

Investigate exposed files, server headers, application fingerprints, robots.txt and administrative interfaces.

**Stage 4 — Narrow the investigation**

Use scan tuning and relevant plugins to focus on the technologies and behaviours identified during reconnaissance.

**Stage 5 — Preserve evidence**

Use `-Save` and export reports in JSON, HTML or another suitable format.

**Stage 6 — Validate**

Replay interesting requests and manually verify the server responses. Distinguish confirmed vulnerabilities from informational findings.

**Stage 7 — Document**

Record the affected endpoint, HTTP method, response behaviour, supporting evidence, impact and remediation recommendations.

Nikto can tell you where to start looking. It cannot replace understanding what the server is actually doing.

## 20. Final Notes

Nikto remains a useful tool for web server reconnaissance and security assessments.

Its strength is the breadth of checks available across server configurations, known files, exposed resources, software fingerprints and application-specific functionality.

The important part is not how many requests you can throw at a server. It is knowing what those requests are testing, understanding the responses and validating the results.

A scanner finding is a lead. Research starts when you investigate it.

---

### References

- [Nikto Official Repository](https://github.com/sullo/nikto)
- [Official Nikto Documentation](https://github.com/sullo/nikto/wiki)
- [Annotated Command-Line Options](https://github.com/sullo/nikto/wiki/Annotated-Option-List)
- [Plugin List](https://github.com/sullo/nikto/wiki/Plugin-list)
- [Selecting Plugins](https://github.com/sullo/nikto/wiki/Selecting-Plugins)
- [Scan Tuning](https://github.com/sullo/nikto/wiki/Scan-Tuning)
- [Export Formats](https://github.com/sullo/nikto/wiki/Export-Formats)
- [Saving Requests, Responses and Replaying](https://github.com/sullo/nikto/wiki/Saving-Requests-Responses-%26-Replaying)
- [Nikto 2.6.1 Release Notes](https://github.com/sullo/nikto/releases)

**By K3ysTr0K3R**
