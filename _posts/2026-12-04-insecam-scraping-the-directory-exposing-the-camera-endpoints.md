---
title: "Insecam: Scraping the Directory, Exposing the Camera Endpoints"
tags: ["iot","iot-security","scraping","web-scraping"]
---
Insecam presents itself as a directory of internet-connected surveillance cameras. Its pages contain more than thumbnails and descriptions: the HTML delivered to the browser can include absolute URLs pointing directly at camera hosts.

I pulled the page source and wrote a small Python parser to identify those URLs. In the test output supplied for this research, the parser found **six distinct camera-stream URL entries** and wrote the extracted metadata to `cameras.json`.

That is the finding: **camera endpoint addresses are present in client-side page markup and can be extracted without manually opening each camera listing.**

This is not a claim that Insecam compromised the devices, that it owns the cameras, or that every extracted endpoint was live and unauthenticated at the time of collection. Those are separate claims and require separate evidence.

## Why this matters

An exposed camera and a directory that indexes it are two different parts of the problem.

1. **Device exposure:** a camera or NVR is reachable from the public internet and its stream is available without effective authentication, or is protected by weak/default credentials.
2. **Directory exposure:** a third-party listing publishes enough information to locate the stream, including a direct host reference and a stream resource path.
3. **Redistribution:** anyone reading the page source can collect those references in bulk instead of discovering each device independently.

The directory does not need to proxy the video for the privacy impact to exist. Publishing a direct reference to an exposed camera can make the feed easier to find, catalogue and redistribute.

Insecam's current homepage describes the service as a directory of online surveillance cameras and says the listed cameras are available without a password. It also says that only filtered cameras are shown and offers removal after a complaint or after the owner sets a camera password. Its FAQ states that listed cameras are not hacked and have no password protection, and warns that removing a camera from Insecam does not make it private while the feed remains reachable elsewhere on the internet. Those are the site's own statements, not an independent verification of every listing. [Insecam homepage](https://www.insecam.org/en/) · [Insecam FAQ](https://www.insecam.org/en/faq/)

The distinction matters. The core device-side issue may be an exposed stream configuration; the directory-side issue is the aggregation and publication of references to those streams.

## Collection methodology

The collection was intentionally limited to the directory page.

The initial request used `curl` with a browser-like User-Agent and piped the returned HTML through `grep` to identify lines containing HTTP URLs. The interesting entries were image elements whose `src` attributes contained an IPv4 address, a port and a camera resource path.

The Python parser then:

- Fetches the directory page, or accepts HTML from a local file or standard input.
- Looks for image `src` attributes containing an absolute HTTP or HTTPS URL with an IPv4 host and explicit port.
- HTML-decodes the attribute value, including escaped query-string characters.
- Parses the URL into host, port, path and query components.
- Removes duplicate URLs from the result set.
- Writes the extracted entries to JSON.

**The parser does not request the camera URLs.** It reads the directory page and extracts references already present in the HTML. This distinction is important when describing what the test proves.

### The initial command

The original collection command was:

```bash
curl -sk http://insecam.org -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36" | grep http
```

`-A` sets the User-Agent. `-s` suppresses progress output and `-k` disables TLS certificate verification; since the supplied URL uses plain HTTP, `-k` has no TLS certificate check to disable in this request.

The `grep http` stage is deliberately broad. It also catches unrelated script, analytics and social-media URLs. The Python parser narrows the result to image sources matching the IPv4-and-port pattern.

### Raw collection output

The following transcript preserves the command and the output supplied for this research. The final octet of each camera host has been replaced with `xxx`; the rest of the response lines are retained so the evidence and extraction behaviour remain visible without publishing directly usable camera addresses.

```console
┌──(k3ystr0k3r㉿k3ystr0k3r)-[~/Desktop/Research]
└─$ curl -sk http://insecam.org -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36" | grep http
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
      <script src="https://oss.maxcdn.com/html5shiv/3.7.3/html5shiv.min.js" async></script>
      <script src="https://oss.maxcdn.com/respond/1.4.2/respond.min.js" async></script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9957749747306345" crossorigin="anonymous"></script>
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/1.12.4/jquery.min.js"></script>
<div id="fb-root"></div><script async defer crossorigin="anonymous" src="https://connect.facebook.net/en_EN/sdk.js#xfbml=1&version=v18.0&appId=351673164979930&autoLogAppEvents=1" nonce="snjdpw6A"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-F7ZM4QYVCB"></script>
    gcse.src = 'https://cse.google.com/cse.js?cx=' + cx;
  <div class="fb-follow" data-href="https://www.facebook.com/insecamproject" data-width="336" data-height="280" data-layout="standard" data-show-faces="true"></div>
                    <img id="image439140" class="thumbnail-item__img img-responsive" src="http://201.174.12.xxx:1024/mjpg/video.mjpg"
                    <img id="image764128" class="thumbnail-item__img img-responsive" src="http://198.71.120.xxx:8080/cam_1.cgi"
                    <img id="image869998" class="thumbnail-item__img img-responsive" src="http://190.208.32.xxx:90/videostream.cgi?user=admin&amp;pwd="
                    <img id="image1010229" class="thumbnail-item__img img-responsive" src="http://2.55.88.xxx:1025/jpgmulreq/1/image.jpg?key=1516975535684&amp;lq=1&amp;COUNTER"
                    <img id="image371870" class="thumbnail-item__img img-responsive" src="http://213.144.145.xxx:8090/cam_1.cgi"
                    <img id="image368532" class="thumbnail-item__img img-responsive" src="http://217.63.79.xxx:8081/cgi-bin/faststream.jpg?stream=half&amp;fps=15&amp;rand=COUNTER"
<div class="fb-page" data-href="https://www.facebook.com/insecam" data-tabs="timeline" data-width="900" data-height="135" data-small-header="false" data-adapt-container-width="true" data-hide-cover="false" data-show-facepile="true"><blockquote cite="https://www.facebook.com/insecam" class="fb-xfbml-parse-ignore"><a href="https://www.facebook.com/insecam">Insecam - live cameras directory</a></blockquote></div>
var http_countriesrequest = new XMLHttpRequest();
http_countriesrequest.onreadystatechange = jsoncountries;
http_countriesrequest.open( "GET", "/en/jsoncountries/", true );
http_countriesrequest.send(null);
var http_tagsrequest = new XMLHttpRequest();
http_tagsrequest.onreadystatechange = jsontags;
http_tagsrequest.open( "GET", "/en/jsontags/", true );
http_tagsrequest.send(null);
  <small>©<a href="http://www.insecam.org/"> http://www.insecam.org</a> </small>
  <!--LiveInternet counter--><a href="https://www.liveinternet.ru/click"
  "https://counter.yadro.ru/hit?t45.6;r"+escape(d.referrer)+
        s.src = "https://mc.yandex.ru/metrika/watch.js";
<noscript><div><img src="https://mc.yandex.ru/watch/41237994" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
```

The `grep http` output contains more than camera references. It also returns scripts, analytics, social integrations and other URLs. The six `<img>` elements are the entries matched by the Python parser's narrower expression.

### Raw parser run

This is the supplied terminal output from running the extractor. The final octet is masked in each host and URL; the record count, ports and resource paths are otherwise retained from the supplied output.

```console
┌──(k3ystr0k3r㉿k3ystr0k3r)-[~/Desktop/Research]
└─$ python3 cameras.py
Found 6 camera stream(s):

  IP:   201.174.12.xxx
  Port: 1024
  Path: /mjpg/video.mjpg
  URL:  http://201.174.12.xxx:1024/mjpg/video.mjpg
------------------------------------------------------------
  IP:   198.71.120.xxx
  Port: 8080
  Path: /cam_1.cgi
  URL:  http://198.71.120.xxx:8080/cam_1.cgi
------------------------------------------------------------
  IP:   190.208.32.xxx
  Port: 90
  Path:  /videostream.cgi?user=admin&pwd=
  URL:  http://190.208.32.xxx:90/videostream.cgi?user=admin&pwd=
------------------------------------------------------------
  IP:   2.55.88.xxx
  Port: 1025
  Path: /jpgmulreq/1/image.jpg?key=1516975535684&lq=1&COUNTER
  URL:  http://2.55.88.xxx:1025/jpgmulreq/1/image.jpg?key=1516975535684&lq=1&COUNTER
------------------------------------------------------------
  IP:   213.144.145.xxx
  Port: 8090
  Path: /cam_1.cgi
  URL:  http://213.144.145.xxx:8090/cam_1.cgi
------------------------------------------------------------
  IP:   217.63.79.xxx
  Port: 8081
  Path: /cgi-bin/faststream.jpg?stream=half&fps=15&rand=COUNTER
  URL:  http://217.63.79.xxx:8081/cgi-bin/faststream.jpg?stream=half&fps=15&rand=COUNTER
------------------------------------------------------------

Saved 6 entries to cameras.json
```

The output establishes that the parser extracted six distinct URL strings from the fetched page. It does **not** establish that the six camera hosts were independently contacted, that the feeds were live at collection time, or that access controls were tested.

### Original parser source supplied for this research

The following is the Python source as supplied, with no functional changes. It reads the directory page (or supplied HTML), extracts matching `<img src>` values, prints the parsed metadata and writes `cameras.json`. The IP addresses are not hard-coded in this script; the host redaction above is applied to the published evidence, not to the original collection code.

```python
#!/usr/bin/env python3

import re
import json
import sys
import html as html_lib
from urllib.parse import urlparse
from urllib.request import Request, urlopen

img_src_re = re.compile(r'<img[^>]*?src="(https?://\d{1,3}(?:\.\d{1,3}){3}:\d+/[^"]+)"', re.IGNORECASE)
insecam_url = "http://insecam.org"
user_agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36"

def fetch(url):
    req = Request(url, headers={"User-Agent": user_agent})
    with urlopen(req, timeout=15) as resp: return resp.read().decode("utf-8", errors="ignore")

def extract_cameras(page):
    cameras = []
    seen = set()
    for match in img_src_re.finditer(page):
        url = html_lib.unescape(match.group(1))
        if url in seen: continue
        seen.add(url)
        parsed = urlparse(url)
        cameras.append({"url": url, "ip": parsed.hostname, "port": parsed.port, "path": parsed.path + (("?" + parsed.query) if parsed.query else "")})
    return cameras

def main():
    if len(sys.argv) > 1:
        with open(sys.argv[1], "r", encoding="utf-8", errors="ignore") as f: page = f.read()
    elif sys.stdin.isatty(): page = fetch(insecam_url)
    else: page = sys.stdin.read()
    cameras = extract_cameras(page)
    if not cameras:
        print("No camera URLs found.", file=sys.stderr)
        return

    print(f"Found {len(cameras)} camera stream(s):\n")
    for cam in cameras:
        print(f"  IP:   {cam['ip']}")
        print(f"  Port: {cam['port']}")
        print(f"  Path: {cam['path']}")
        print(f"  URL:  {cam['url']}")
        print("-" * 60)

    with open("cameras.json", "w") as f: json.dump(cameras, f, indent=2)
    print(f"\nSaved {len(cameras)} entries to cameras.json")

if __name__ == "__main__":
    main()
```

The script is included as source evidence; the `cameras.json` file itself was not supplied, so this article does not invent its contents.

### What the parser found

The six records covered several endpoint formats, including MJPEG-style streams, CGI-style video resources and JPEG snapshot/refresh resources.

| Record | Host shown in the collection output | Port | Resource type |
|---|---|---:|---|
| 1 | `201.174.12.xxx` | 1024 | MJPEG-style stream |
| 2 | `198.71.120.xxx` | 8080 | CGI-style camera resource |
| 3 | `190.208.32.xxx` | 90 | CGI-style video resource |
| 4 | `2.55.88.xxx` | 1025 | JPEG snapshot/refresh resource |
| 5 | `213.144.145.xxx` | 8090 | CGI-style camera resource |
| 6 | `217.63.79.xxx` | 8081 | JPEG/fast-stream resource |

These are observations from one page response, not a census of Insecam or a claim that all six cameras were independently tested. The final octet of each host is masked so the article does not become a usable list of camera locations.

## Parser review

The original script is short and does what its regex is designed to do. Its main detection pattern is:

```python
img_src_re = re.compile(r'<img[^>]*?src="(https?://\d{1,3}(?:\.\d{1,3}){3}:\d+/[^"]+)"', re.IGNORECASE)
```

It looks for an `<img>` tag with a double-quoted `src` attribute containing an HTTP(S) URL, an IPv4-looking host, a numeric port and a path.

The script then calls `html.unescape()` before parsing the URL. That matters for values such as `&amp;` in query strings. `urlparse()` separates the URL components, and the `seen` set prevents identical URL strings from being added more than once.

There are limitations:

- It only examines `<img>` tags and double-quoted `src` attributes.
- It does not cover `srcset`, lazy-loaded attributes such as `data-src`, `<video>` or `<source>` elements, CSS, JavaScript variables, embedded JSON, IPv6 literals or hostname-based endpoints.
- Its IPv4 regex checks the shape of an address, not whether every octet is in the valid range.
- It does not verify that a URL responds, that the response is a camera stream, or that access is unauthenticated.
- It does not establish who owns or operates the camera host.

The six matches are therefore a lower-bound result for the specific markup pattern, not a complete inventory of all camera references on the site.

## A publication-safe parser

For a public research write-up, there is no reason to publish the raw endpoints. The following variant extracts matching image URLs from a **saved HTML file**, records only redacted host metadata, and never contacts the camera hosts.

```python
#!/usr/bin/env python3

import html
import ipaddress
import json
import sys
from html.parser import HTMLParser
from urllib.parse import urlsplit

class ImageSourceParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sources = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() != "img":
            return
        for name, value in attrs:
            if name.lower() == "src" and value:
                self.sources.append(html.unescape(value))

def redact_ipv4(host):
    address = ipaddress.ip_address(host)
    if address.version != 4:
        return None
    octets = str(address).split(".")
    return ".".join(octets[:3] + ["xxx"])

def extract_entries(page):
    parser = ImageSourceParser()
    parser.feed(page)
    entries = []
    seen = set()

    for source in parser.sources:
        parsed = urlsplit(source)
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            continue
        try:
            masked_host = redact_ipv4(parsed.hostname)
            port = parsed.port
        except ValueError:
            continue
        if masked_host is None or port is None:
            continue
        key = (parsed.scheme, parsed.hostname, port, parsed.path, parsed.query)
        if key in seen:
            continue
        seen.add(key)
        entries.append({"scheme": parsed.scheme, "host": masked_host, "port": port, "resource": "[redacted]"})

    return entries

def main():
    if len(sys.argv) != 2:
        print(f"Usage: {sys.argv[0]} saved-page.html", file=sys.stderr)
        raise SystemExit(2)
    with open(sys.argv[1], "r", encoding="utf-8", errors="replace") as handle:
        page = handle.read()
    entries = extract_entries(page)
    print(json.dumps({"count": len(entries), "entries": entries}, indent=2))

if __name__ == "__main__":
    main()
```

Save the HTML separately, then run the parser against that local file:

```bash
python3 redact_cameras.py insecam.html
```

The parser is for evidence handling and publication. It deliberately does not follow, probe or retrieve any extracted camera URL.

## What this proves — and what it does not

### Supported by this collection

- The fetched Insecam page response contained image-source references matching the parser's IPv4-and-port pattern.
- Six distinct URL strings matched that pattern in the supplied run.
- Those references could be extracted programmatically from the page HTML.
- The extracted references included different camera-oriented resource formats.

### Not established by this collection

- That all six camera endpoints were online when the article was written.
- That each endpoint returned video or a still image.
- That each endpoint was accessible without authentication.
- That the listed devices were compromised or hacked.
- That Insecam owns, manages or controls the camera devices.
- That the camera owners consented to publication.
- That the directory's filtering process reliably excludes private or sensitive scenes.

To establish endpoint status, authentication requirements or device ownership, additional checks would be needed. Those checks should only be performed with permission from the device owner or operator. The article does not need those checks to make the directory-markup finding.

## The privacy and security implications

A camera feed is not an ordinary web asset. It can expose people, workplaces, homes, access points, operating routines and other sensitive details. Even where a camera is pointed at a public street, continuous video can reveal patterns that a casual passer-by would not collect.

Indexing changes the discovery cost. A stream that might otherwise require device-specific knowledge can become one entry in a searchable directory. Publishing the direct host and resource reference also makes the entry portable: it can be copied, stored or redistributed outside the original directory.

This is why removing a listing and securing the device are not equivalent actions. Insecam's FAQ itself warns that removing a camera from its directory does not make the feed private while it remains available to other internet users or camera-search services. [Insecam FAQ](https://www.insecam.org/en/faq/)

The Office of the Privacy Commissioner of Canada raised concerns in 2015 about internet-connected cameras exposed through default-password configurations and the privacy impact of a directory that made feeds discoverable. That is historical context, not proof of the status of any camera in this test. [Office of the Privacy Commissioner of Canada](https://www.priv.gc.ca/en/opc-news/news-and-announcements/2015/let_150212/)

## Defensive recommendations

Camera owners and network operators should treat public reachability as a configuration decision, not a default.

- Change factory credentials and use unique, strong passwords.
- Disable anonymous viewing and unauthenticated streaming features.
- Require authentication for web, snapshot, MJPEG and RTSP access where supported.
- Remove unnecessary internet-facing port forwards and disable UPnP mappings that are not required.
- Restrict remote access through a VPN, allowlist or managed access gateway.
- Keep camera firmware current and retire unsupported devices.
- Place cameras on a segmented network with no unnecessary route to sensitive systems.
- Review logs and firewall rules for unexpected external access.

VIVOTEK's guidance for cameras appearing on Insecam recommends setting a strong password, disabling anonymous viewing and configuring RTSP authentication. The exact configuration names vary by manufacturer and firmware. [VIVOTEK Support](https://vivotek.zendesk.com/hc/en-001/articles/900006717543--All-cameras-What-can-be-done-if-the-camera-s-live-streaming-was-exposed-on-Insecam-website)

## Responsible research and disclosure

This research is limited to public page markup and URL extraction. It does not require opening camera streams, collecting footage, identifying people, testing credentials or probing camera hosts.

For future work:

1. Preserve the directory page response, collection timestamp and script version.
2. Store raw URLs privately with restricted access only when they are necessary for verification or disclosure.
3. Publish redacted host identifiers and omit stream paths, query strings, credentials and screenshots containing personal information.
4. Do not replay or redistribute video frames.
5. Notify affected device owners or manufacturers through an appropriate security contact when their identity can be established lawfully.
6. Give the directory operator a concise report describing the exposed markup and privacy risk, without attaching a public list of live endpoints.

A public directory does not turn a camera feed into fair game for collection or republication. Keep the research focused on the exposure mechanism and minimise the data collected.

## Conclusion

The interesting part of this result is not the camera brands or the number of thumbnails on a page. It is the fact that direct camera references are present in the HTML delivered to visitors.

One request. One page response. A small parser. Six distinct endpoint references extracted from the supplied run.

That is enough to demonstrate how easily a directory's client-side markup can be turned into structured endpoint metadata. It is not enough to claim six verified vulnerable devices, and it does not establish that Insecam compromised them.

**The devices expose the streams. The directory makes those streams easier to discover. The page source makes the references easy to collect.**

---

## References

- [Insecam — main directory](https://www.insecam.org/en/) — the site's description of the directory and its stated privacy/removal measures.
- [Insecam — FAQ](https://www.insecam.org/en/faq/) — the site's statements about camera access, passwords and removal.
- [Insecam — submit a camera](https://www.insecam.org/en/add/) — the site's stated submission conditions.
- [Office of the Privacy Commissioner of Canada — Letter to webcam manufacturers, 12 February 2015](https://www.priv.gc.ca/en/opc-news/news-and-announcements/2015/let_150212/) — historical privacy concerns regarding internet-exposed cameras and directory publication.
- [VIVOTEK Support — What can be done if a camera's live streaming was exposed on Insecam?](https://vivotek.zendesk.com/hc/en-001/articles/900006717543--All-cameras-What-can-be-done-if-the-camera-s-live-streaming-was-exposed-on-Insecam-website) — manufacturer guidance on passwords, anonymous viewing and RTSP authentication.
- [Australian Cyber Security Centre — Tips to Secure Your Internet of Things Device](https://www.cyber.gov.au/sites/default/files/2023-09/Tips%20to%20Secure%20Your%20Internet%20of%20Things%20Device.pdf) - general IoT hardening recommendations.

**By K3ysTr0K3R**
