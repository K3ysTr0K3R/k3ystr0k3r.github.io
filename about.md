---
layout: default
title: About
permalink: /about/
---
<section class="page-head">
  <div class="wrap narrow">
    <p class="cmd"><span class="g">$</span> whoami</p>
    <h1>About</h1>
  </div>
</section>

<div class="wrap narrow prose about-body" markdown="1">

I'm **K3ysTr0K3R**, a cybersecurity enthusiast and ethical hacker. I build exploits for vulns, for the sake of research, of course. This site is where it all gets written down.

## what I'm into

- **Cybersecurity:** finding the weak spots before someone else does.
- **Programming:** code that solves real problems. Mostly Python.
- **Vulnerability analysis:** figuring out how a bug works, then how to fix it.
- **Exploit development:** PoCs that prove the bug is real.
- **Reconnaissance:** mapping the target before touching anything.

## toolkit

Tools that show up across the write-ups:

<span class="pill">Nmap</span>
<span class="pill">WhatWeb</span>
<span class="pill">Nikto</span>
<span class="pill">Metasploit</span>
<span class="pill">Nuclei</span>
<span class="pill">Burp Suite</span>
<span class="pill">httpx</span>
<span class="pill">Python</span>
<span class="pill">Bash</span>
<span class="pill">curl</span>

## selected research

{% assign recent = site.posts | slice: 0, 3 %}
{% for post in recent %}
- [{{ post.title }}]({{ post.url | relative_url }}) — {{ post.date | date: "%b %Y" }}
{% endfor %}

## how I write

Short and to the point. Every write-up gets the same shape: what the bug is, what it affects, how to reproduce it, how to fix it. No fluff.

## ground rules

<div class="callout" markdown="1">
**Education and authorized testing only.** Only test what you own or have permission to test. I follow responsible disclosure and I don't publish details that would put users at risk.
</div>

## get in touch

Into cybersecurity, hacking or tech? Let's connect.

- GitHub: [github.com/{{ site.github_username }}](https://github.com/{{ site.github_username }})

</div>
