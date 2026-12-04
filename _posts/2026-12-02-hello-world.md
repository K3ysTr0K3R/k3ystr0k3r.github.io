---
title: "Hello, world: how I write things up"
tags: [meta, welcome]
---
This is the blog. Exploits, recon notes and write-ups land here. This post is a sample, so edit it or delete it.

Every write-up follows the same shape so you can skim it fast.

## Summary

One or two lines. What the bug is and why it matters.

| Field    | Value                         |
|----------|-------------------------------|
| CVE      | CVE-XXXX-XXXXX                |
| Product  | Name and affected versions    |
| Type     | Unauthenticated RCE, SQLi...  |
| Status   | Reported / Patched / Public   |

## Reproduce

Commands go in code blocks:

```bash
nmap -sC -sV -oN scan.txt 10.10.10.10
```

```python
import socket

def banner(host, port):
    s = socket.create_connection((host, port), timeout=3)
    return s.recv(1024).decode(errors="ignore")
```

## Fix

How to patch it or mitigate it.

> Only test systems you own or have permission to test.

## Images

Drop screenshots in `assets/img/` and link them with `![alt](/assets/img/shot.png)`.
