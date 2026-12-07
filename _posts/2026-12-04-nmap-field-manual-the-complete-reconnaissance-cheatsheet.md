---
title: "Nmap Field Manual: The Complete Reconnaissance Cheatsheet"
tags: ["nmap","network-scanning","reconnaissance","enumeration","cybersecurity","pentesting"]
---
Nmap is one of the first tools I reach for when investigating a network. It gives you visibility into live hosts, exposed ports, running services, operating systems and potential weaknesses in a target's attack surface.

But knowing a few commands isn't the same as understanding Nmap.

This cheatsheet covers everything from basic host discovery to advanced port scanning, service enumeration, OS fingerprinting, NSE scripts, timing optimisation and practical reconnaissance workflows.

The goal is simple: understand what you're scanning, understand what Nmap is sending, and know how to interpret what comes back.

No guessing. No blindly throwing flags at a target.

> Only scan systems you own or have explicit permission to test. Some scanning techniques and NSE scripts can be intrusive, trigger security alerts or affect production services.

---

## Quick Reference

These are the commands I would keep close when working through a network assessment.

| Objective | Command |
|---|---|
| Basic scan | `nmap TARGET` |
| Detect services | `nmap -sV TARGET` |
| Default scripts | `nmap -sC TARGET` |
| SYN scan | `nmap -sS TARGET` |
| TCP connect scan | `nmap -sT TARGET` |
| UDP scan | `nmap -sU TARGET` |
| Scan all TCP ports | `nmap -p- TARGET` |
| Scan top 100 ports | `nmap -F TARGET` |
| Scan top 1000 ports | `nmap --top-ports 1000 TARGET` |
| OS detection | `nmap -O TARGET` |
| Aggressive detection | `nmap -A TARGET` |
| Discover live hosts | `nmap -sn TARGET` |
| Skip host discovery | `nmap -Pn TARGET` |
| Display open ports | `nmap --open TARGET` |
| Show detection reasons | `nmap --reason TARGET` |
| Save all output formats | `nmap -oA scan TARGET` |
| Scan a specific port | `nmap -p 443 TARGET` |
| Scan a port range | `nmap -p 1-1000 TARGET` |
| Scan TCP and UDP | `nmap -sS -sU TARGET` |

Replace `TARGET` with an authorised IP address, hostname or network range.

---

# 1. Understanding Nmap

Nmap stands for Network Mapper.

It is an open-source network discovery and security auditing tool. It sends probes to target systems and interprets their responses to determine which hosts are reachable, which ports are accessible and what services may be running.

Its main capabilities include:

- Host discovery.
- TCP and UDP port scanning.
- Service and version detection.
- Operating system fingerprinting.
- Network topology discovery.
- Firewall behaviour analysis.
- NSE-based enumeration and vulnerability checks.
- Structured scan output for further analysis.

### Basic syntax

```bash
nmap [SCAN TYPE] [OPTIONS] [TARGET]
```

Example:

```bash
nmap -sC -sV 192.168.1.10
```

This performs a default NSE script scan and service/version detection against the target.

### Check your installation

```bash
nmap --version
```

Display the help page:

```bash
nmap --help
```

Open the manual:

```bash
man nmap
```

On Kali or Debian:

```bash
sudo apt update
```

```bash
sudo apt install nmap
```

---

# 2. Target Specification

Before scanning anything, understand how to specify your targets.

Nmap supports individual hosts, hostnames, IP ranges, CIDR notation and target lists.

### Individual targets

```bash
nmap 192.168.1.10
```

```bash
nmap example.com
```

### Multiple targets

```bash
nmap 192.168.1.10 192.168.1.20 192.168.1.30
```

### Scan an entire subnet

```bash
nmap 192.168.1.0/24
```

A `/24` network contains 256 IPv4 addresses.

### Scan an IP range

```bash
nmap 192.168.1.1-50
```

### Scan a range within an octet

```bash
nmap 192.168.1.1-254
```

### Scan multiple networks

```bash
nmap 192.168.1.0/24 10.0.0.0/24
```

### Read targets from a file

```bash
nmap -iL targets.txt
```

Example `targets.txt`:

```text
192.168.1.10
192.168.1.20
192.168.1.0/24
10.10.10.5
```

### Exclude a host

```bash
nmap 192.168.1.0/24 --exclude 192.168.1.10
```

### Exclude multiple hosts

```bash
nmap 192.168.1.0/24 --exclude 192.168.1.10,192.168.1.20
```

### Exclude an entire subnet

```bash
nmap 192.168.0.0/16 --exclude 192.168.10.0/24
```

### Load exclusions from a file

```bash
nmap 192.168.1.0/24 --excludefile excluded.txt
```

**Tip:** Exclude infrastructure that is outside the assessment scope or that must not receive scanning traffic.

---

# 3. Host Discovery

Host discovery is where reconnaissance begins.

Before examining ports and services, you need to establish which systems appear to be online.

Nmap uses different probes depending on the target network, scanning privileges and the options supplied.

### Discover live hosts

```bash
nmap -sn 192.168.1.0/24
```

`-sn` performs host discovery without conducting a port scan.

### Skip host discovery

```bash
nmap -Pn 192.168.1.10
```

This tells Nmap to treat the target as online and proceed without the normal host discovery stage.

Useful when a firewall blocks discovery probes but the target may still have accessible services.

Be careful with large networks: Nmap will attempt to scan every specified address.

### List targets without scanning them

```bash
nmap -sL 192.168.1.0/24
```

Lists the target addresses without sending normal scanning probes to those hosts. Reverse DNS lookups may still occur.

### ICMP Echo discovery

```bash
nmap -PE 192.168.1.0/24
```

Uses ICMP Echo Request probes.

### ICMP Timestamp discovery

```bash
nmap -PP 192.168.1.0/24
```

Uses ICMP Timestamp Request probes.

### ICMP Address Mask discovery

```bash
nmap -PM 192.168.1.0/24
```

Uses ICMP Address Mask Request probes.

### TCP SYN discovery

```bash
nmap -PS80,443 192.168.1.0/24
```

Sends TCP SYN discovery probes to the specified ports.

### TCP ACK discovery

```bash
nmap -PA80,443 192.168.1.0/24
```

Sends TCP ACK discovery probes.

### UDP discovery

```bash
nmap -PU53,161 192.168.1.0/24
```

Sends UDP probes to the specified ports.

### ARP discovery

```bash
sudo nmap -PR 192.168.1.0/24
```

Performs ARP discovery on a local Ethernet network.

ARP is particularly useful for local network inventory. Nmap normally uses ARP discovery for local Ethernet targets when appropriate, even when other discovery options are supplied.

### Combine discovery techniques

```bash
sudo nmap -sn -PE -PS22,80,443 -PA80,443 192.168.1.0/24
```

Combines several discovery probe types.

### Useful host discovery options

| Option | Description |
|---|---|
| `-sn` | Host discovery only |
| `-Pn` | Skip host discovery |
| `-sL` | List targets |
| `-PE` | ICMP Echo |
| `-PP` | ICMP Timestamp |
| `-PM` | ICMP Address Mask |
| `-PS` | TCP SYN discovery |
| `-PA` | TCP ACK discovery |
| `-PU` | UDP discovery |
| `-PR` | ARP discovery |
| `-n` | Disable DNS resolution |
| `-R` | Always perform DNS resolution |

**Important:** No response does not automatically mean a host is offline. Firewalls, ACLs, routing and filtering can prevent discovery probes from reaching a host or their responses from returning.

---

# 4. Port Scanning

Port scanning is one of Nmap's most important functions.

A port is a communication endpoint associated with a transport protocol. Services listen on ports to accept connections or other network traffic.

When scanning a system, you want to establish which ports are open, which are closed and which are being filtered.

### Basic scan

```bash
nmap 192.168.1.10
```

By default, Nmap scans the 1,000 most common TCP ports.

### Scan one port

```bash
nmap -p 22 192.168.1.10
```

### Scan multiple ports

```bash
nmap -p 22,80,443 192.168.1.10
```

### Scan a port range

```bash
nmap -p 1-1000 192.168.1.10
```

### Scan all TCP ports

```bash
nmap -p- 192.168.1.10
```

Scans TCP ports 1 through 65535.

### Scan the first 1024 ports

```bash
nmap -p 1-1024 192.168.1.10
```

### Fast scan

```bash
nmap -F 192.168.1.10
```

Scans a smaller list of commonly used ports, rather than the default 1,000.

### Scan the top 100 ports

```bash
nmap --top-ports 100 192.168.1.10
```

### Scan the top 1000 ports

```bash
nmap --top-ports 1000 192.168.1.10
```

### Scan ports by protocol

```bash
nmap -p T:22,80,443 192.168.1.10
```

TCP ports:

```bash
nmap -p T:1-65535 192.168.1.10
```

UDP ports:

```bash
nmap -p U:53,67,68,123,161 192.168.1.10
```

### Scan TCP and UDP port selections together

```bash
sudo nmap -sS -sU -p T:22,80,443,U:53,123,161 192.168.1.10
```

### Exclude a port

```bash
nmap -p 1-1000 --exclude-ports 445 192.168.1.10
```

### Scan ports in numerical order

```bash
nmap -r -p 1-1000 192.168.1.10
```

Nmap randomises port scan order by default. `-r` disables that behaviour.

### Port selection reference

| Option | Description |
|---|---|
| `-p 80` | One port |
| `-p 22,80,443` | Multiple ports |
| `-p 1-1000` | Port range |
| `-p-` | All TCP ports |
| `-F` | Fast scan |
| `--top-ports 100` | Top 100 ports |
| `--top-ports 1000` | Top 1000 ports |
| `--port-ratio 0.01` | Select ports by frequency ratio |
| `--exclude-ports 80` | Exclude specified ports |
| `-r` | Scan ports sequentially |

---

# 5. TCP Scan Techniques

Nmap supports several TCP scanning methods. They do not all interpret responses in the same way.

Understanding the difference is important when analysing firewall behaviour and network responses.

## SYN Scan

```bash
sudo nmap -sS 192.168.1.10
```

The TCP SYN scan is one of Nmap's most commonly used scan types.

It initiates the TCP handshake with a SYN probe but normally does not complete the connection.

Typical responses:

- SYN/ACK: open.
- RST: closed.
- No response or certain ICMP errors: filtered.

This is often called a half-open scan.

## TCP Connect Scan

```bash
nmap -sT 192.168.1.10
```

Uses the operating system's `connect()` system call to establish a complete TCP connection.

Useful when raw packet privileges are unavailable.

It is generally more visible to services than a SYN scan, since the TCP handshake is completed.

## ACK Scan

```bash
sudo nmap -sA 192.168.1.10
```

Sends TCP ACK probes.

This scan is useful for investigating firewall rules and determining whether ports are filtered.

It does not directly establish whether a port is open or closed.

## Window Scan

```bash
sudo nmap -sW 192.168.1.10
```

Uses TCP window field responses to distinguish certain port states.

Its results depend on the target's TCP implementation and are not universally reliable.

## FIN Scan

```bash
sudo nmap -sF 192.168.1.10
```

Sends TCP packets with the FIN flag set.

## NULL Scan

```bash
sudo nmap -sN 192.168.1.10
```

Sends TCP packets without TCP flags set.

## Xmas Scan

```bash
sudo nmap -sX 192.168.1.10
```

Sets the FIN, PSH and URG flags.

The name comes from the packet having multiple flags switched on, like a Christmas tree.

FIN, NULL and Xmas scans rely on TCP stack behaviour. Some operating systems and network devices do not follow the expected response patterns, so results can be ambiguous.

## Maimon Scan

```bash
sudo nmap -sM 192.168.1.10
```

Uses a FIN/ACK probe.

Its usefulness depends on how the target TCP stack handles these packets.

## TCP Scan Reference

| Scan | Option | Purpose |
|---|---|---|
| SYN | `-sS` | Half-open TCP scanning |
| Connect | `-sT` | Complete TCP connection |
| ACK | `-sA` | Firewall filtering analysis |
| Window | `-sW` | TCP window response analysis |
| FIN | `-sF` | FIN probe scanning |
| NULL | `-sN` | No TCP flags |
| Xmas | `-sX` | FIN, PSH and URG |
| Maimon | `-sM` | FIN/ACK probe |

---

# 6. UDP Scanning

TCP isn't the whole network.

UDP is another major transport protocol. It is connectionless and does not establish a TCP-style handshake.

Services such as DNS, DHCP, NTP and SNMP commonly use UDP.

### Basic UDP scan

```bash
sudo nmap -sU 192.168.1.10
```

### Scan common UDP ports

```bash
sudo nmap -sU --top-ports 100 192.168.1.10
```

### Scan specific UDP ports

```bash
sudo nmap -sU -p 53,67,68,123,161 192.168.1.10
```

### Scan all UDP ports

```bash
sudo nmap -sU -p U:1-65535 192.168.1.10
```

This can take considerably longer than a typical TCP scan.

### Combine TCP and UDP

```bash
sudo nmap -sS -sU -p T:1-1000,U:1-1000 192.168.1.10
```

### Why UDP scanning matters

UDP services can expose functionality that a TCP-only assessment will miss.

Examples:

| Port | Service | Protocol |
|---|---|---|
| 53 | DNS | UDP/TCP |
| 67 | DHCP Server | UDP |
| 68 | DHCP Client | UDP |
| 69 | TFTP | UDP |
| 123 | NTP | UDP |
| 137 | NetBIOS Name Service | UDP |
| 161 | SNMP | UDP |
| 500 | IKE | UDP |
| 514 | Syslog | UDP |
| 1900 | SSDP | UDP |

**Remember:** UDP ports that do not respond may be classified as `open|filtered`. That does not prove the service is open. The service may be silently dropping probes, or a firewall may be filtering traffic.

---

# 7. Understanding Port States

Nmap does not simply label everything open or closed.

It uses several states to describe what its probes reveal.

| State | Meaning |
|---|---|
| `open` | An application is accepting connections or packets on the port |
| `closed` | The port is reachable, but no application is listening |
| `filtered` | Filtering prevents Nmap from determining whether it is open |
| `unfiltered` | The port is reachable, but its open/closed state is unknown from that scan |
| `open|filtered` | Nmap cannot distinguish an open port from a filtered one |
| `closed|filtered` | Nmap cannot distinguish a closed port from a filtered one |

### Display the reason for a port state

```bash
nmap --reason 192.168.1.10
```

### Only display relevant open results

```bash
nmap --open 192.168.1.10
```

### Example output

```text
PORT      STATE     SERVICE
22/tcp    open      ssh
80/tcp    open      http
443/tcp   open      https
3306/tcp  filtered  mysql
8080/tcp  closed    http-proxy
```

An open port is an entry point into further investigation, not proof of a vulnerability.

---

# 8. Service and Version Detection

Finding an open port is only the beginning.

You also need to understand which service is listening and, where possible, identify its version.

Nmap uses protocol probes and response matching to identify services.

### Basic version detection

```bash
nmap -sV 192.168.1.10
```

### Combine SYN scanning and version detection

```bash
sudo nmap -sS -sV 192.168.1.10
```

### Increase version detection intensity

```bash
nmap -sV --version-intensity 9 192.168.1.10
```

The intensity range is 0–9. Higher intensity attempts more probes and can take longer.

### Lightweight version detection

```bash
nmap -sV --version-light 192.168.1.10
```

Uses a lower version detection intensity.

### Try every version probe

```bash
nmap -sV --version-all 192.168.1.10
```

### Version detection with debugging information

```bash
nmap -sV --version-trace 192.168.1.10
```

### Version detection on specific ports

```bash
nmap -sV -p 22,80,443 192.168.1.10
```

### Scan all TCP ports and identify services

```bash
sudo nmap -sS -sV -p- 192.168.1.10
```

### Include ports normally excluded from version detection

```bash
nmap -sV --allports 192.168.1.10
```

Use this carefully. Nmap normally excludes TCP port 9100 from version probes to avoid sending probe data to printers that might print it.

### Why version detection matters

Consider this result:

```text
PORT    STATE SERVICE VERSION
22/tcp  open  ssh     OpenSSH 9.x
80/tcp  open  http    Apache httpd
443/tcp open  ssl     Apache httpd
```

You now have information to investigate:

- SSH implementation and configuration.
- HTTP server software.
- TLS configuration.
- Exposed application endpoints.
- Potentially outdated components.
- Known vulnerabilities affecting the identified versions.

Do not automatically classify a service as vulnerable based on its banner. Vendors backport patches, banners can be misleading and version matching needs verification.

---

# 9. Operating System Detection

Nmap can attempt to fingerprint the operating system of a remote host by analysing its TCP/IP stack responses.

### Basic OS detection

```bash
sudo nmap -O 192.168.1.10
```

### Combine OS and service detection

```bash
sudo nmap -O -sV 192.168.1.10
```

### Aggressive OS guessing

```bash
sudo nmap -O --osscan-guess 192.168.1.10
```

### Limit OS detection to suitable hosts

```bash
sudo nmap -O --osscan-limit 192.168.1.0/24
```

### Control the maximum OS detection attempts

```bash
sudo nmap -O --max-os-tries 2 192.168.1.10
```

### Why OS detection matters

OS fingerprinting helps build a picture of the target environment.

You may be able to identify:

- Operating system family.
- Possible OS generation.
- Device type.
- Network stack characteristics.
- Approximate uptime information.

OS detection is an estimate, not an infallible identification mechanism. Firewalls, virtualisation, NAT and modified TCP stacks can affect the results.

---

# 10. Aggressive Scanning

One of the most recognised Nmap options is `-A`.

```bash
sudo nmap -A 192.168.1.10
```

Aggressive scanning enables several features:

- OS detection.
- Version detection.
- Default NSE script scanning.
- Traceroute.

It is useful during an authorised, focused assessment when you want a broader picture of a host.

### Aggressive scan with all TCP ports

```bash
sudo nmap -A -p- 192.168.1.10
```

### Aggressive scan with output

```bash
sudo nmap -A -oA aggressive-scan 192.168.1.10
```

### Important

`-A` is not a synonym for a full security assessment.

It does not automatically scan every port, and its NSE scripts are not a substitute for a complete vulnerability assessment.

Use it with an appropriate target scope and scanning window.

---

# 11. Nmap Scripting Engine (NSE)

This is where Nmap becomes considerably more powerful.

The Nmap Scripting Engine allows Lua scripts to perform additional discovery, enumeration and security checks against targets.

Scripts can inspect protocols, gather information and test for specific conditions.

### Run the default scripts

```bash
nmap -sC 192.168.1.10
```

Equivalent to:

```bash
nmap --script default 192.168.1.10
```

### Run safe-category scripts

```bash
nmap -sV --script safe 192.168.1.10
```

### Run vulnerability-category scripts

```bash
nmap -sV --script vuln 192.168.1.10
```

Use this only within an approved assessment. Vulnerability scripts vary in behaviour and some checks can be intrusive.

### Run a specific script

```bash
nmap --script http-title 192.168.1.10
```

### Run multiple scripts

```bash
nmap --script http-title,http-headers 192.168.1.10
```

### Run scripts by category

```bash
nmap --script discovery 192.168.1.10
```

### Combine categories

```bash
nmap --script "default and safe" 192.168.1.10
```

### Exclude intrusive scripts

```bash
nmap --script "default and not intrusive" 192.168.1.10
```

This filters scripts by category membership; it is not a guarantee that every remaining script is harmless.

### Find information about a script

```bash
nmap --script-help http-title
```

### Search script descriptions

```bash
nmap --script-help "http-*"
```

### Update the script database

```bash
sudo nmap --script-updatedb
```

### Trace script traffic

```bash
nmap --script-trace --script http-title 192.168.1.10
```

### Pass arguments to scripts

```bash
nmap --script SCRIPT_NAME --script-args 'option=value' TARGET
```

Use the specific script documentation to find valid argument names and values.

### Read script arguments from a file

```bash
nmap --script SCRIPT_NAME --script-args-file script-args.txt TARGET
```

### Set a script timeout

```bash
nmap --script-timeout 30s --script default TARGET
```

### NSE categories

| Category | Purpose |
|---|---|
| `auth` | Authentication-related checks |
| `broadcast` | Network broadcast discovery |
| `brute` | Authentication brute-force checks |
| `default` | Common default scripts |
| `discovery` | Information discovery |
| `dos` | Denial-of-service testing |
| `exploit` | Exploit-related checks |
| `external` | External information services |
| `fuzzer` | Protocol fuzzing |
| `info` | General information retrieval |
| `intrusive` | Intrusive checks |
| `malware` | Malware-related detection |
| `safe` | Scripts classified as safe |
| `version` | Extended service detection |
| `vuln` | Vulnerability-related checks |

**A warning worth remembering:** NSE scripts are not executed in a sandbox. Do not run random third-party scripts or use broad categories without understanding what the selected scripts do.

Avoid `--script all` against production systems. That selection can include exploits, brute-force checks and denial-of-service scripts.

---

# 12. Useful NSE Scripts

These are useful starting points for authorised service enumeration.

## HTTP

Identify page titles:

```bash
nmap -p 80,443 --script http-title TARGET
```

Retrieve HTTP headers:

```bash
nmap -p 80,443 --script http-headers TARGET
```

Enumerate supported HTTP methods:

```bash
nmap -p 80,443 --script http-methods TARGET
```

Check HTTP server information:

```bash
nmap -sV -p 80,443 TARGET
```

## HTTPS and TLS

Retrieve SSL/TLS certificate details:

```bash
nmap -p 443 --script ssl-cert TARGET
```

Check supported SSL/TLS protocols and ciphers:

```bash
nmap -p 443 --script ssl-enum-ciphers TARGET
```

## SSH

Retrieve SSH host key information:

```bash
nmap -p 22 --script ssh-hostkey TARGET
```

Enumerate SSH algorithms:

```bash
nmap -p 22 --script ssh2-enum-algos TARGET
```

## SMB

Retrieve SMB operating system information:

```bash
nmap -p 445 --script smb-os-discovery TARGET
```

Enumerate SMB protocols:

```bash
nmap -p 445 --script smb-protocols TARGET
```

## DNS

Retrieve DNS server information:

```bash
nmap -p 53 --script dns-nsid TARGET
```

Check DNS recursion behaviour:

```bash
nmap -p 53 --script dns-recursion TARGET
```

## FTP

Check whether anonymous FTP access is available:

```bash
nmap -p 21 --script ftp-anon TARGET
```

## Database services

Identify database services:

```bash
nmap -sV -p 1433,1521,3306,5432,6379,27017 TARGET
```

These ports are commonly associated with:

| Port | Common service |
|---|---|
| 1433 | Microsoft SQL Server |
| 1521 | Oracle Database |
| 3306 | MySQL |
| 5432 | PostgreSQL |
| 6379 | Redis |
| 27017 | MongoDB |

Port numbers are conventions, not guarantees. Always verify the actual service.

---

# 13. Timing and Performance Optimisation

A scan can be accurate and still be inefficient.

Nmap provides several timing options that control how aggressively it sends probes and handles responses.

### Timing templates

| Option | Name | Behaviour |
|---|---|---|
| `-T0` | Paranoid | Extremely slow |
| `-T1` | Sneaky | Very slow |
| `-T2` | Polite | Reduced traffic |
| `-T3` | Normal | Default behaviour |
| `-T4` | Aggressive | Faster scanning |
| `-T5` | Insane | Very aggressive |

### Normal scan

```bash
nmap -T3 TARGET
```

### Faster scan

```bash
nmap -T4 TARGET
```

### Slower scan

```bash
nmap -T2 TARGET
```

### Set a minimum sending rate

```bash
nmap --min-rate 100 TARGET
```

### Set a maximum sending rate

```bash
nmap --max-rate 100 TARGET
```

### Limit retransmissions

```bash
nmap --max-retries 3 TARGET
```

### Set a scan delay

```bash
nmap --scan-delay 100ms TARGET
```

### Set a maximum scan delay

```bash
nmap --max-scan-delay 500ms TARGET
```

### Set an initial RTT timeout

```bash
nmap --initial-rtt-timeout 500ms TARGET
```

### Set a maximum RTT timeout

```bash
nmap --max-rtt-timeout 2s TARGET
```

### Set a host timeout

```bash
nmap --host-timeout 5m TARGET
```

### Adjust parallelism

```bash
nmap --min-parallelism 10 TARGET
```

```bash
nmap --max-parallelism 50 TARGET
```

### Limit the number of hosts scanned together

```bash
nmap --min-hostgroup 10 --max-hostgroup 50 192.168.1.0/24
```

### Performance tips

- Use a focused port list when you do not need every port.
- Avoid unnecessarily aggressive timing settings.
- Account for latency and packet loss.
- Watch for rate limiting.
- Use `--max-rate` when you need to constrain traffic.
- Do not assume a faster scan produces a better result.
- Allow UDP scans enough time to receive meaningful responses.

Aggressive settings can increase dropped probes and reduce accuracy. Nmap's adaptive timing algorithms exist for a reason.

---

# 14. Firewall and Packet Behaviour Analysis

Nmap can help investigate how network devices respond to different packet types.

These options are useful for controlled firewall and IDS testing. They are not anonymity tools.

### ACK scan

```bash
sudo nmap -sA TARGET
```

Useful for investigating filtering behaviour.

### Fragmentation

```bash
sudo nmap -f TARGET
```

Requests fragmented IP packets for supported scan probes.

### Specify a fragmentation MTU

```bash
sudo nmap --mtu 16 TARGET
```

The supplied MTU value must follow Nmap's fragmentation requirements.

### Use a specified source port

```bash
sudo nmap --source-port 53 TARGET
```

### Specify a source port using the shorter option

```bash
sudo nmap -g 53 TARGET
```

### Specify a network interface

```bash
sudo nmap -e eth0 TARGET
```

### Specify a source IP address

```bash
sudo nmap -S 192.168.1.5 TARGET
```

This is relevant to controlled packet-source testing. Spoofing an address does not make the traffic anonymous, and replies may not return to the scanner.

### Add additional packet data

```bash
sudo nmap --data-length 25 TARGET
```

### Send packets with deliberately invalid checksums

```bash
sudo nmap --badsum TARGET
```

Can be useful when assessing whether network devices validate packet checksums.

### Use decoy addresses

```bash
sudo nmap -D RND:5 TARGET
```

Adds randomly generated decoy addresses to supported probes.

These techniques alter packet characteristics and complicate interpretation. Use them only in a lab or an explicitly authorised firewall/IDS assessment. They may be blocked, logged or handled differently by network infrastructure.

---

# 15. Network Interface and DNS Options

Knowing which interface Nmap uses can be important when working across multiple network connections.

### Display network interfaces and routes

```bash
nmap --iflist
```

### Specify an interface

```bash
nmap -e eth0 TARGET
```

### Disable DNS resolution

```bash
nmap -n TARGET
```

This can reduce unnecessary DNS traffic and improve performance.

### Force reverse DNS resolution

```bash
nmap -R TARGET
```

### Use specified DNS servers

```bash
nmap --dns-servers 1.1.1.1,8.8.8.8 TARGET
```

### Use the operating system's DNS resolver

```bash
nmap --system-dns TARGET
```

### Resolve all available addresses for a hostname

```bash
nmap --resolve-all example.com
```

DNS information can help you understand the systems associated with a target, but DNS resolution is not proof that every returned address belongs to the same infrastructure or assessment scope.

---

# 16. IPv6 Scanning

Nmap supports IPv6 scanning.

Use `-6` to enable IPv6 mode.

### Basic IPv6 scan

```bash
nmap -6 2001:db8::10
```

### IPv6 service detection

```bash
nmap -6 -sV 2001:db8::10
```

### IPv6 port scan

```bash
nmap -6 -p 22,80,443 2001:db8::10
```

### IPv6 OS detection

```bash
sudo nmap -6 -O 2001:db8::10
```

### IPv6 host discovery

```bash
nmap -6 -sn 2001:db8::/64
```

IPv6 introduces different discovery and addressing behaviour. Make sure the address range is within your authorised scope before scanning it.

---

# 17. Output and Reporting

A scan is only useful when you can save, review and compare its results.

Nmap supports several output formats.

### Normal output

```bash
nmap -oN scan.txt TARGET
```

### XML output

```bash
nmap -oX scan.xml TARGET
```

XML is particularly useful when processing Nmap results programmatically.

### Grepable output

```bash
nmap -oG scan.gnmap TARGET
```

Useful for quick command-line filtering. It is a legacy format; XML is the better choice for substantial automated processing.

### Save all major formats

```bash
nmap -oA scan TARGET
```

Creates:

```text
scan.nmap
scan.xml
scan.gnmap
```

### Increase verbosity

```bash
nmap -v TARGET
```

### Increase verbosity further

```bash
nmap -vv TARGET
```

### Enable debugging

```bash
nmap -d TARGET
```

### Display packet reasons

```bash
nmap --reason TARGET
```

### Display packet activity

```bash
nmap --packet-trace TARGET
```

### Display scan progress periodically

```bash
nmap --stats-every 10s TARGET
```

### Append to existing output

```bash
nmap --append-output -oN scan.txt TARGET
```

### Resume an interrupted scan

```bash
nmap --resume scan.nmap
```

Nmap needs a suitable saved output file to resume the interrupted scan.

---

# 18. Practical Reconnaissance Workflows

Knowing individual commands is useful. Knowing how to combine them is where the real work begins.

These examples provide repeatable starting points for authorised assessments.

## Workflow 1: Discover the network

Identify hosts that respond to discovery probes.

```bash
sudo nmap -sn 192.168.1.0/24 -oA discovery
```

Review the resulting list and identify systems that require further investigation.

## Workflow 2: Quick service inventory

```bash
sudo nmap -sS -sV --top-ports 1000 -T3 -oA services 192.168.1.10
```

Identifies common TCP services and attempts to determine their versions.

## Workflow 3: Full TCP port assessment

```bash
sudo nmap -sS -p- -T3 --open -oA full-tcp 192.168.1.10
```

Finds open TCP ports across the full port range.

Follow up with service detection:

```bash
sudo nmap -sV -sC -p 22,80,443,8080 -oA service-enum 192.168.1.10
```

Replace the example ports with the ones found during the first scan.

## Workflow 4: UDP service assessment

```bash
sudo nmap -sU --top-ports 100 -sV -oA udp-scan 192.168.1.10
```

Investigates commonly used UDP services.

## Workflow 5: Operating system and service identification

```bash
sudo nmap -O -sV --osscan-guess -oA fingerprint 192.168.1.10
```

Attempts OS fingerprinting and service identification.

## Workflow 6: Web service enumeration

```bash
nmap -sV -p 80,443,8000,8080,8443 --script http-title,http-headers -oA web-enum 192.168.1.10
```

Useful when investigating web servers running on common and alternative HTTP ports.

## Workflow 7: TLS certificate investigation

```bash
nmap -sV -p 443,8443 --script ssl-cert -oA tls-enum 192.168.1.10
```

Collects certificate information from the selected TLS services.

## Workflow 8: SSH enumeration

```bash
nmap -sV -p 22 --script ssh-hostkey,ssh2-enum-algos -oA ssh-enum 192.168.1.10
```

Collects SSH host key and supported algorithm information.

## Workflow 9: SMB enumeration

```bash
nmap -sV -p 445 --script smb-os-discovery,smb-protocols -oA smb-enum 192.168.1.10
```

Investigates SMB-related information.

## Workflow 10: Controlled vulnerability checks

```bash
nmap -sV -p 1-1000 --script vuln -oA vuln-check 192.168.1.10
```

Runs scripts in the vulnerability category against the selected ports.

Review the scripts and their behaviour before running them. Some checks are intrusive and may affect services.

## Workflow 11: Scan targets from a file

```bash
sudo nmap -sS -sV -iL targets.txt -oA network-inventory
```

Useful when an assessment contains multiple approved targets.

## Workflow 12: Scan while restricting traffic

```bash
sudo nmap -sS -sV --max-rate 50 -T3 -oA controlled-scan 192.168.1.10
```

Limits the requested maximum probe rate.

---

# 19. Common Services and Ports

This is a useful reference when analysing Nmap output.

| Port | Service | Protocol |
|---|---|---|
| 20 | FTP Data | TCP |
| 21 | FTP Control | TCP |
| 22 | SSH | TCP |
| 23 | Telnet | TCP |
| 25 | SMTP | TCP |
| 53 | DNS | TCP/UDP |
| 67 | DHCP Server | UDP |
| 68 | DHCP Client | UDP |
| 69 | TFTP | UDP |
| 80 | HTTP | TCP |
| 110 | POP3 | TCP |
| 111 | RPCbind | TCP/UDP |
| 123 | NTP | UDP |
| 135 | MS RPC | TCP |
| 137 | NetBIOS Name Service | UDP |
| 138 | NetBIOS Datagram | UDP |
| 139 | NetBIOS Session | TCP |
| 143 | IMAP | TCP |
| 161 | SNMP | UDP |
| 162 | SNMP Trap | UDP |
| 179 | BGP | TCP |
| 389 | LDAP | TCP/UDP |
| 443 | HTTPS | TCP |
| 445 | SMB | TCP |
| 465 | SMTPS | TCP |
| 500 | IKE | UDP |
| 514 | Syslog | UDP |
| 587 | SMTP Submission | TCP |
| 636 | LDAPS | TCP |
| 993 | IMAPS | TCP |
| 995 | POP3S | TCP |
| 1433 | Microsoft SQL Server | TCP |
| 1521 | Oracle Database | TCP |
| 2049 | NFS | TCP/UDP |
| 3306 | MySQL | TCP |
| 3389 | RDP | TCP |
| 5432 | PostgreSQL | TCP |
| 5900 | VNC | TCP |
| 5985 | WinRM HTTP | TCP |
| 5986 | WinRM HTTPS | TCP |
| 6379 | Redis | TCP |
| 8080 | HTTP Alternative | TCP |
| 8443 | HTTPS Alternative | TCP |
| 9200 | Elasticsearch HTTP | TCP |
| 27017 | MongoDB | TCP |

A familiar port number does not prove which application is listening. Always confirm with service detection.

---

# 20. Troubleshooting Nmap

Not every scan will produce the results you expect.

Here are some common issues and what to investigate.

### Problem: Nmap reports that the target is down

Try a controlled scan that skips host discovery:

```bash
nmap -Pn TARGET
```

This does not mean the target is necessarily online. It means Nmap will proceed without relying on its normal host discovery stage.

### Problem: SYN scan requires privileges

Run Nmap with elevated privileges:

```bash
sudo nmap -sS TARGET
```

Alternatively, use a TCP connect scan:

```bash
nmap -sT TARGET
```

### Problem: The scan takes too long

Consider scanning selected ports:

```bash
nmap -p 22,80,443 TARGET
```

Use a smaller port selection:

```bash
nmap -F TARGET
```

Or adjust timing carefully:

```bash
nmap -T4 TARGET
```

### Problem: Version detection does not identify a service

Increase version intensity:

```bash
nmap -sV --version-intensity 9 TARGET
```

You can also inspect version detection activity:

```bash
nmap -sV --version-trace TARGET
```

### Problem: UDP results are ambiguous

UDP services may not respond to probes that do not match their expected application protocol.

Try a targeted scan with service detection:

```bash
sudo nmap -sU -sV -p 53,123,161 TARGET
```

### Problem: You cannot tell why a port is filtered

Use:

```bash
nmap --reason TARGET
```

Then investigate the route and firewall behaviour.

### Problem: You need to know which interface Nmap is using

```bash
nmap --iflist
```

Specify the desired interface:

```bash
nmap -e eth0 TARGET
```

### Problem: A scan was interrupted

Resume it from a saved output file:

```bash
nmap --resume scan.nmap
```

---

# 21. Advanced Options Reference

A few more options worth keeping in your toolkit.

| Option | Description |
|---|---|
| `-6` | Enable IPv6 scanning |
| `-A` | Enable aggressive detection features |
| `-D` | Use decoy addresses |
| `-e` | Specify network interface |
| `-f` | Fragment packets |
| `-g` | Specify source port |
| `-iL` | Read targets from file |
| `-n` | Disable DNS resolution |
| `-oA` | Save all major output formats |
| `-oN` | Normal output |
| `-oX` | XML output |
| `-oG` | Grepable output |
| `-O` | OS detection |
| `-p` | Specify ports |
| `-Pn` | Skip host discovery |
| `-r` | Scan ports sequentially |
| `-R` | Force DNS resolution |
| `-sC` | Run default NSE scripts |
| `-sI` | Idle scan |
| `-sL` | List scan |
| `-sO` | IP protocol scan |
| `-sS` | TCP SYN scan |
| `-sT` | TCP connect scan |
| `-sU` | UDP scan |
| `-sV` | Version detection |
| `-v` | Increase verbosity |
| `-d` | Enable debugging |
| `--allports` | Include normally excluded ports in version detection |
| `--append-output` | Append to existing output |
| `--exclude` | Exclude selected targets |
| `--excludefile` | Read excluded targets from a file |
| `--host-timeout` | Set the maximum host scan time |
| `--max-rate` | Set a maximum probe sending rate |
| `--max-retries` | Limit retransmissions |
| `--open` | Show open or otherwise interesting port states |
| `--packet-trace` | Show packets sent and received |
| `--reason` | Explain port-state decisions |
| `--resume` | Resume an interrupted scan |
| `--scan-delay` | Set a delay between probes |
| `--script` | Select NSE scripts |
| `--script-help` | Display NSE script information |
| `--script-args` | Pass NSE script arguments |
| `--script-timeout` | Set an NSE execution timeout |
| `--top-ports` | Select ports by frequency |
| `--traceroute` | Trace network paths |
| `--version-all` | Use all version detection probes |
| `--version-light` | Use lightweight version detection |

---

# 22. Nmap Beyond Port Scanning

Nmap is more than a port scanner. Its surrounding toolset offers additional ways to investigate and validate network behaviour.

### Ndiff

Ndiff compares Nmap XML scan results.

Example:

```bash
ndiff old-scan.xml new-scan.xml
```

Useful for identifying changes between assessments.

For example:

- Newly opened ports.
- Closed ports.
- Changes in service versions.
- Changes in host availability.
- Changes in detected operating systems.

### Nping

Nping is a packet generation and network response analysis utility included in the Nmap project.

Display its help:

```bash
nping --help
```

Send a basic ICMP probe:

```bash
nping --icmp TARGET
```

Send TCP SYN probes:

```bash
sudo nping --tcp -p 443 --flags syn TARGET
```

Send a specified number of probes:

```bash
nping --icmp -c 5 TARGET
```

Nping is useful when you want more direct control over network probes and their responses.

### Ncat

Ncat is another utility in the Nmap project. It is a network connection and data transfer utility.

Display its help:

```bash
ncat --help
```

Test a TCP connection:

```bash
ncat -vz TARGET 443
```

Connect to a TCP service:

```bash
ncat TARGET 80
```

These tools complement Nmap when you need to inspect network behaviour beyond the initial scan.

---

# 23. My Recommended Reconnaissance Process

You do not need to throw every Nmap option at every target.

A structured approach produces cleaner results and makes investigation easier.

My usual workflow follows this logic:

**1. Establish the target scope.**

Identify the IP addresses, ranges and systems you are authorised to investigate.

**2. Discover live hosts.**

```bash
sudo nmap -sn -oA discovery 192.168.1.0/24
```

**3. Identify exposed TCP ports.**

```bash
sudo nmap -sS -p- --open -oA tcp-ports 192.168.1.10
```

**4. Identify services and versions.**

```bash
sudo nmap -sV -p 22,80,443,8080 -oA service-detection 192.168.1.10
```

**5. Investigate UDP services.**

```bash
sudo nmap -sU --top-ports 100 -oA udp-ports 192.168.1.10
```

**6. Fingerprint the operating system.**

```bash
sudo nmap -O -oA os-detection 192.168.1.10
```

**7. Perform targeted enumeration.**

Select NSE scripts that are relevant to the services discovered.

**8. Save and compare your evidence.**

Keep normal output for quick review and XML output for automation and future comparisons.

This is the difference between collecting a list of open ports and conducting a proper reconnaissance exercise.

---

# 24. Things People Get Wrong With Nmap

A few mistakes can make otherwise useful scan results misleading.

**Scanning only the default ports.**

An application does not need to run on port 80 or 443. Alternative ports and services can expose just as much functionality.

**Ignoring UDP.**

TCP-only reconnaissance leaves an important part of the attack surface unexplored.

**Treating every open port as a vulnerability.**

An open service is something to investigate. It is not automatically a security weakness.

**Treating every filtered port as closed.**

Filtering tells you that Nmap cannot determine the actual state. It is not proof that no service exists.

**Assuming version detection is proof of a vulnerable version.**

A banner is an indicator. Verify the software release, patch history and actual vulnerability conditions.

**Running every NSE script without reading its description.**

Some scripts can be intrusive, attempt authentication or disrupt services. Understand their behaviour before execution.

**Using aggressive timing everywhere.**

Faster does not always mean better. Packet loss and rate limiting can produce incomplete or inaccurate results.

**Failing to save scan output.**

A scan without preserved evidence is harder to reproduce, compare and analyse.

---

# 25. Complete NSE Script Catalogue — Additional Reference

Now for the part that deserves its own reference.

Nmap's Scripting Engine ships with hundreds of scripts covering different protocols, services, discovery techniques, authentication checks and vulnerability assessments.

Rather than only keeping a few example scripts, you should understand how to find, inspect, select and use the entire NSE collection.

There is one important distinction: the available scripts depend on your installed Nmap release and any additional scripts you have installed locally.

The official NSE documentation portal maintains the online catalogue:

**Full script documentation:**

https://nmap.org/nsedoc/scripts/

**Script categories:**

https://nmap.org/nsedoc/categories/

Every individual script has its own documentation page describing its purpose, categories, supported arguments and execution rules.

## 25.1 List every installed NSE script

On Kali Linux and most Debian-based distributions, Nmap's scripts are normally stored under:

```bash
/usr/share/nmap/scripts/
```

List all installed NSE script files:

```bash
find /usr/share/nmap/scripts -type f -name '*.nse' | sort
```

Save the listing:

```bash
find /usr/share/nmap/scripts -type f -name '*.nse' | sort > nse-scripts.txt
```

Count the installed scripts:

```bash
find /usr/share/nmap/scripts -type f -name '*.nse' | wc -l
```

This counts the `.nse` files in that directory. It may include scripts that aren't currently indexed in the script database.

## 25.2 Extract script names from script.db

The script database tells Nmap which scripts are available and which categories they belong to.

Extract the indexed script names:

```bash
grep -oP 'filename = "\K[^"]+' /usr/share/nmap/scripts/script.db | sed 's/\.nse$//' | sort
```

Save them:

```bash
grep -oP 'filename = "\K[^"]+' /usr/share/nmap/scripts/script.db | sed 's/\.nse$//' | sort > nse-script-names.txt
```

Count the indexed scripts:

```bash
grep -oP 'filename = "\K[^"]+' /usr/share/nmap/scripts/script.db | wc -l
```

The result reflects the script database installed on your machine, rather than a hardcoded number in this article.

## 25.3 Generate a complete script reference

Nmap can generate a help catalogue for all scripts.

```bash
nmap --script-help all
```

Save the complete output:

```bash
nmap --script-help all > nse-complete-catalogue.txt
```

This gives you a local reference containing script names, descriptions and categories.

View it:

```bash
less nse-complete-catalogue.txt
```

Search it:

```bash
grep -i "http" nse-complete-catalogue.txt
```

Search for SMB-related scripts:

```bash
grep -i "smb" nse-complete-catalogue.txt
```

Search for vulnerability-related descriptions:

```bash
grep -i "vulnerability" nse-complete-catalogue.txt
```

**Important:** `--script-help all` displays script information. It does not run all scripts.

That is different from:

```bash
nmap --script all TARGET
```

The latter selects every script for execution and should not be used blindly. The NSE collection includes intrusive checks, brute-force checks, exploits and denial-of-service tests.

## 25.4 Complete NSE category reference

The available categories organise scripts according to their functionality.

| Category | What it covers |
|---|---|
| `auth` | Authentication and access-related checks |
| `broadcast` | Broadcast-based network discovery |
| `brute` | Password auditing and authentication guessing |
| `default` | Commonly selected scripts |
| `discovery` | Information gathering and enumeration |
| `dos` | Denial-of-service testing |
| `exploit` | Exploit-related checks |
| `external` | External information sources and services |
| `fuzzer` | Protocol fuzzing |
| `info` | General information retrieval |
| `intrusive` | Scripts with potentially intrusive behaviour |
| `malware` | Malware-related detection |
| `safe` | Scripts classified as safe |
| `version` | Additional service and version information |
| `vuln` | Vulnerability detection and checks |

A script can belong to more than one category.

For example, a script may be classified as both `discovery` and `safe`.

### Display all scripts in a category

```bash
nmap --script-help discovery
```

```bash
nmap --script-help safe
```

```bash
nmap --script-help vuln
```

```bash
nmap --script-help default
```

### Display authentication-related scripts

```bash
nmap --script-help auth
```

### Display broadcast scripts

```bash
nmap --script-help broadcast
```

### Display brute-force category scripts

```bash
nmap --script-help brute
```

### Display exploit-category scripts

```bash
nmap --script-help exploit
```

### Display external scripts

```bash
nmap --script-help external
```

### Display information scripts

```bash
nmap --script-help info
```

### Display malware scripts

```bash
nmap --script-help malware
```

### Display version detection scripts

```bash
nmap --script-help version
```

### Display vulnerability scripts

```bash
nmap --script-help vuln
```

These commands display information about the selected scripts. They do not execute them.

## 25.5 HTTP and web server NSE scripts

HTTP scripts are particularly useful when investigating exposed web services.

| Script | Purpose |
|---|---|
| `http-title` | Retrieves page titles |
| `http-headers` | Retrieves HTTP response headers |
| `http-methods` | Identifies supported HTTP methods |
| `http-server-header` | Retrieves server header information |
| `http-enum` | Enumerates common web paths |
| `http-robots.txt` | Retrieves robots.txt |
| `http-auth` | Identifies HTTP authentication schemes |
| `http-auth-finder` | Searches for authentication-protected resources |
| `http-cookie-flags` | Examines cookie security flags |
| `http-security-headers` | Examines HTTP security headers |
| `http-git` | Checks for exposed Git repository information |
| `http-sitemap-generator` | Generates a website sitemap |
| `http-trace` | Checks HTTP TRACE support |
| `http-open-proxy` | Checks for open HTTP proxy behaviour |
| `http-generator` | Identifies web application generator information |
| `http-vhosts` | Tests virtual host discovery |

Example:

```bash
nmap -p 80,443 --script http-title,http-headers,http-methods TARGET
```

Run a broader HTTP enumeration selection:

```bash
nmap -p 80,443 --script "http-*" TARGET
```

The wildcard selects scripts whose names match the expression. Review the selected scripts before execution.

The HTTP family also contains scripts for checks such as CORS, CSRF, XSS, authentication, exposed configuration files, WebDAV, Git repositories and known web application vulnerabilities.

The official documentation should be used to inspect the full current HTTP script family.

## 25.6 SSL and TLS NSE scripts

TLS enumeration is useful when investigating HTTPS and other encrypted services.

| Script | Purpose |
|---|---|
| `ssl-cert` | Retrieves certificate information |
| `ssl-enum-ciphers` | Enumerates SSL/TLS ciphers |
| `ssl-dh-params` | Examines Diffie-Hellman parameters |
| `ssl-date` | Checks TLS server time information |
| `ssl-heartbleed` | Checks for Heartbleed vulnerability conditions |
| `ssl-poodle` | Checks for POODLE-related vulnerability conditions |
| `ssl-ccs-injection` | Checks for CCS Injection conditions |
| `ssl-known-key` | Checks certificate fingerprints against known problematic keys |
| `sslv2` | Checks for obsolete SSLv2 support |
| `sslv2-drown` | Checks for DROWN-related conditions |

Example:

```bash
nmap -p 443 --script ssl-cert,ssl-enum-ciphers TARGET
```

TLS parameter check:

```bash
nmap -p 443 --script ssl-dh-params TARGET
```

Some vulnerability checks are intrusive or may be disruptive. Validate script behaviour before running them.

## 25.7 SSH NSE scripts

| Script | Purpose |
|---|---|
| `ssh-hostkey` | Retrieves SSH host keys |
| `ssh2-enum-algos` | Enumerates supported SSH algorithms |
| `ssh-auth-methods` | Identifies available authentication methods |
| `sshv1` | Checks for SSH protocol version 1 support |
| `ssh-publickey-acceptance` | Checks SSH public key acceptance behaviour |

Example:

```bash
nmap -p 22 --script ssh-hostkey,ssh2-enum-algos TARGET
```

Authentication method enumeration:

```bash
nmap -p 22 --script ssh-auth-methods TARGET
```

## 25.8 SMB and NetBIOS NSE scripts

SMB enumeration can reveal information about Windows systems, file-sharing services and network configuration.

| Script | Purpose |
|---|---|
| `smb-os-discovery` | Retrieves operating system and host information |
| `smb-protocols` | Enumerates supported SMB protocols |
| `smb-security-mode` | Checks SMB security settings |
| `smb2-security-mode` | Examines SMB2 security configuration |
| `smb2-time` | Retrieves SMB2 time information |
| `smb-enum-shares` | Enumerates SMB shares |
| `smb-enum-users` | Enumerates SMB users where permitted |
| `smb-ls` | Lists files and directories on accessible shares |
| `smb-server-stats` | Retrieves SMB server statistics |
| `smb-system-info` | Retrieves SMB system information |
| `smb-vuln-ms17-010` | Checks for MS17-010 vulnerability conditions |
| `smb-vuln-conficker` | Checks for Conficker-related conditions |
| `smb-vuln-cve-2017-7494` | Checks for Samba vulnerability conditions |

Example:

```bash
nmap -p 139,445 --script smb-os-discovery,smb-protocols TARGET
```

Share enumeration:

```bash
nmap -p 445 --script smb-enum-shares TARGET
```

Security configuration:

```bash
nmap -p 445 --script smb-security-mode,smb2-security-mode TARGET
```

Vulnerability checks require particular care and should only be conducted against approved systems.

## 25.9 DNS NSE scripts

| Script | Purpose |
|---|---|
| `dns-nsid` | Retrieves DNS server identification information |
| `dns-recursion` | Checks recursive DNS behaviour |
| `dns-service-discovery` | Discovers services through DNS-SD |
| `dns-zone-transfer` | Tests DNS zone transfer behaviour |
| `dns-brute` | Performs DNS name enumeration |
| `dns-cache-snoop` | Checks DNS cache behaviour |
| `dns-srv-enum` | Enumerates DNS SRV records |

Example:

```bash
nmap -p 53 --script dns-nsid,dns-recursion TARGET
```

DNS service discovery:

```bash
nmap -p 5353 --script dns-service-discovery TARGET
```

Zone transfer testing should be limited to authorised DNS infrastructure.

## 25.10 FTP NSE scripts

| Script | Purpose |
|---|---|
| `ftp-anon` | Checks anonymous FTP access |
| `ftp-syst` | Retrieves FTP system information |
| `ftp-bounce` | Checks FTP bounce behaviour |
| `ftp-brute` | Authentication password auditing |
| `ftp-libopie` | Checks a legacy FTP authentication weakness |
| `ftp-proftpd-backdoor` | Checks for a known ProFTPD backdoor |

Example:

```bash
nmap -p 21 --script ftp-anon,ftp-syst TARGET
```

## 25.11 SMTP NSE scripts

| Script | Purpose |
|---|---|
| `smtp-commands` | Identifies supported SMTP commands |
| `smtp-ntlm-info` | Retrieves NTLM-related information |
| `smtp-open-relay` | Checks SMTP relay configuration |
| `smtp-enum-users` | Checks SMTP user enumeration behaviour |
| `smtp-strangeport` | Identifies SMTP services on unusual ports |
| `smtp-brute` | SMTP authentication auditing |

Example:

```bash
nmap -p 25,465,587 --script smtp-commands TARGET
```

## 25.12 SNMP NSE scripts

SNMP is frequently used for monitoring and managing network infrastructure.

| Script | Purpose |
|---|---|
| `snmp-info` | Retrieves SNMP system information |
| `snmp-sysdescr` | Retrieves system description |
| `snmp-interfaces` | Enumerates network interfaces |
| `snmp-netstat` | Retrieves network connection information |
| `snmp-processes` | Enumerates process information |
| `snmp-brute` | Audits SNMP community strings |

Example:

```bash
sudo nmap -sU -p 161 --script snmp-info,snmp-sysdescr TARGET
```

Other SNMP enumeration:

```bash
sudo nmap -sU -p 161 --script snmp-interfaces,snmp-netstat TARGET
```

SNMP information can be particularly useful when investigating network infrastructure. Handle returned configuration and system information appropriately.

## 25.13 LDAP NSE scripts

| Script | Purpose |
|---|---|
| `ldap-rootdse` | Retrieves LDAP RootDSE information |
| `ldap-search` | Searches LDAP directory information |
| `ldap-novell-getpass` | Checks a specific legacy Novell password exposure |
| `ldap-brute` | Performs LDAP authentication auditing |

Example:

```bash
nmap -p 389,636 --script ldap-rootdse TARGET
```

## 25.14 Database NSE scripts

| Script | Purpose |
|---|---|
| `mysql-info` | Retrieves MySQL server information |
| `mysql-empty-password` | Checks for empty MySQL passwords |
| `mysql-users` | Retrieves MySQL user information where accessible |
| `mysql-databases` | Enumerates MySQL databases where permitted |
| `mysql-variables` | Retrieves MySQL server variables |
| `ms-sql-info` | Retrieves Microsoft SQL Server information |
| `ms-sql-ntlm-info` | Retrieves SQL Server NTLM-related information |
| `oracle-tns-version` | Retrieves Oracle TNS version information |
| `mongodb-info` | Retrieves MongoDB information |
| `redis-info` | Retrieves Redis server information |
| `pgsql-brute` | PostgreSQL authentication auditing |
| `cassandra-info` | Retrieves Cassandra database information |
| `cassandra-brute` | Audits Cassandra authentication |

Example:

```bash
nmap -sV -p 3306 --script mysql-info TARGET
```

Microsoft SQL Server:

```bash
nmap -sV -p 1433 --script ms-sql-info TARGET
```

Oracle:

```bash
nmap -sV -p 1521 --script oracle-tns-version TARGET
```

Redis:

```bash
nmap -sV -p 6379 --script redis-info TARGET
```

MongoDB:

```bash
nmap -sV -p 27017 --script mongodb-info TARGET
```

Cassandra:

```bash
nmap -sV -p 9042 --script cassandra-info TARGET
```

## 25.15 RPC and NFS NSE scripts

| Script | Purpose |
|---|---|
| `rpcinfo` | Enumerates RPC services |
| `nfs-showmount` | Lists NFS exports |
| `nfs-ls` | Lists files on accessible NFS exports |
| `nfs-statfs` | Retrieves NFS filesystem information |
| `rpc-grind` | Investigates RPC service information |

Example:

```bash
nmap -p 111 --script rpcinfo TARGET
```

NFS:

```bash
nmap -p 2049 --script nfs-showmount TARGET
```

## 25.16 RDP and VNC NSE scripts

| Script | Purpose |
|---|---|
| `rdp-enum-encryption` | Enumerates RDP encryption and security settings |
| `rdp-ntlm-info` | Retrieves RDP NTLM-related information |
| `rdp-vuln-ms12-020` | Checks for MS12-020 conditions |
| `vnc-info` | Retrieves VNC service information |
| `vnc-title` | Retrieves VNC desktop title information |
| `vnc-brute` | VNC authentication auditing |
| `realvnc-auth-bypass` | Checks for a legacy RealVNC authentication bypass |

Example:

```bash
nmap -p 3389 --script rdp-enum-encryption,rdp-ntlm-info TARGET
```

VNC:

```bash
nmap -p 5900 --script vnc-info TARGET
```

## 25.17 Network discovery NSE scripts

These scripts help identify other systems and services on a local or approved network.

| Script | Purpose |
|---|---|
| `broadcast-ping` | Discovers hosts using broadcast ping |
| `broadcast-dhcp-discover` | Discovers DHCP servers |
| `broadcast-dns-service-discovery` | Discovers services advertised through DNS-SD |
| `broadcast-igmp-discovery` | Discovers IGMP-related multicast information |
| `broadcast-netbios-master-browser` | Discovers NetBIOS master browsers |
| `broadcast-upnp-info` | Discovers UPnP information |
| `broadcast-wpad-discover` | Discovers WPAD information |
| `nbstat` | Retrieves NetBIOS name information |
| `lltd-discovery` | Discovers LLTD network devices |
| `upnp-info` | Retrieves UPnP service information |
| `asn-query` | Maps IP addresses to autonomous systems |
| `whois-ip` | Queries IP ownership information |
| `whois-domain` | Queries domain registration information |
| `targets-sniffer` | Discovers addresses through local traffic observation |
| `targets-ipv6-multicast-mld` | Discovers IPv6 hosts through multicast |
| `targets-ipv6-multicast-slaac` | Performs IPv6 discovery using SLAAC |

Example:

```bash
sudo nmap --script broadcast-ping
```

DHCP discovery:

```bash
sudo nmap --script broadcast-dhcp-discover
```

UPnP information:

```bash
nmap -p 1900 --script upnp-info TARGET
```

Some broadcast scripts operate on the local network rather than an individually supplied host.

## 25.18 NTP NSE scripts

| Script | Purpose |
|---|---|
| `ntp-info` | Retrieves NTP server information |
| `ntp-monlist` | Checks legacy NTP monitoring functionality |

Example:

```bash
sudo nmap -sU -p 123 --script ntp-info TARGET
```

## 25.19 Mail and messaging services

Nmap also has scripts for examining additional mail and messaging protocols.

Examples include:

| Script | Purpose |
|---|---|
| `imap-capabilities` | Retrieves IMAP capabilities |
| `imap-ntlm-info` | Retrieves IMAP NTLM-related information |
| `pop3-capabilities` | Retrieves POP3 capabilities |
| `pop3-ntlm-info` | Retrieves POP3 NTLM-related information |
| `xmpp-info` | Retrieves XMPP service information |
| `xmpp-interfaces` | Checks XMPP-related interface information |

Example:

```bash
nmap -p 143,993 --script imap-capabilities TARGET
```

POP3:

```bash
nmap -p 110,995 --script pop3-capabilities TARGET
```

## 25.20 Virtualisation and infrastructure scripts

Some NSE scripts can identify virtualisation and infrastructure services.

| Script | Purpose |
|---|---|
| `vmware-version` | Detects VMware service/version information |
| `vmauthd-info` | Retrieves VMware authentication daemon information |
| `docker-version` | Detects Docker service version information |
| `mongodb-info` | Retrieves MongoDB service information |
| `memcached-info` | Retrieves Memcached service information |
| `riak-http-info` | Retrieves Riak HTTP information |
| `couchdb-databases` | Enumerates CouchDB databases |
| `couchdb-stats` | Retrieves CouchDB statistics |

Example:

```bash
nmap -sV -p 2375 --script docker-version TARGET
```

Memcached:

```bash
nmap -sU -sV -p 11211 --script memcached-info TARGET
```

These names are examples of service-specific NSE coverage. Confirm availability in your installed script database before using a particular script.

## 25.21 Industrial and specialised protocol scripts

Nmap also includes scripts for specialised protocols and network infrastructure.

Examples include:

| Script | Protocol / Purpose |
|---|---|
| `bacnet-info` | BACnet device discovery |
| `enip-info` | EtherNet/IP device information |
| `modbus-discover` | Modbus device discovery |
| `s7-info` | Siemens S7 information |
| `iec-identify` | IEC protocol identification |
| `iec61850-mms` | IEC 61850 MMS information |
| `openflow-info` | OpenFlow service information |
| `profinet-cm-lookup` | PROFINET device information |

These scripts should only be used against infrastructure explicitly included in an assessment. Operational technology and industrial systems can be sensitive to unexpected network traffic.

## 25.22 Script selection with wildcards

You do not need to type every script name individually.

Nmap supports shell-style wildcards when selecting scripts.

### All HTTP-prefixed scripts

```bash
nmap --script "http-*" TARGET
```

### All SMB-prefixed scripts

```bash
nmap --script "smb-*" TARGET
```

### All SSH-prefixed scripts

```bash
nmap --script "ssh-*" TARGET
```

### All SSL-prefixed scripts

```bash
nmap --script "ssl-*" TARGET
```

### All scripts matching a database service

```bash
nmap --script "mysql-*" TARGET
```

### Preview a wildcard selection

```bash
nmap --script-help "http-*"
```

Always review the selection before running a wildcard against a live service.

## 25.23 Combining script categories

Nmap supports Boolean expressions for script selection.

### Default and safe scripts

```bash
nmap --script "default and safe" TARGET
```

### Default or discovery scripts

```bash
nmap --script "default or discovery" TARGET
```

### All scripts except intrusive ones

```bash
nmap --script "not intrusive" TARGET
```

### Exclude multiple categories

```bash
nmap --script "safe and not external and not intrusive" TARGET
```

### Select specific categories

```bash
nmap --script "discovery,safe,version" TARGET
```

Category expressions are selectors, not guarantees that a script will run against every target. Individual scripts have their own host and port execution rules.

## 25.24 Script arguments

Some NSE scripts accept arguments that change how they operate.

Use the script documentation to identify the supported parameters.

### General syntax

```bash
nmap --script SCRIPT_NAME --script-args 'argument=value' TARGET
```

### Multiple arguments

```bash
nmap --script SCRIPT_NAME --script-args 'argument1=value1,argument2=value2' TARGET
```

### Nested script arguments

```bash
nmap --script SCRIPT_NAME --script-args 'category.option=value' TARGET
```

### Use an arguments file

```bash
nmap --script SCRIPT_NAME --script-args-file arguments.txt TARGET
```

### Inspect script arguments

```bash
nmap --script-help SCRIPT_NAME
```

The online NSE documentation contains the arguments accepted by individual scripts.

Do not assume one script's arguments work with another.

## 25.25 Update and maintain the NSE database

When scripts are added or removed, the local database may need to be refreshed.

Update the Nmap script database:

```bash
sudo nmap --script-updatedb
```

Inspect your Nmap installation:

```bash
nmap --version
```

List scripts:

```bash
ls /usr/share/nmap/scripts/
```

Find script files:

```bash
find /usr/share/nmap/scripts -name '*.nse'
```

Search a specific script:

```bash
find /usr/share/nmap/scripts -iname '*http*'
```

Search script contents:

```bash
grep -Rni 'categories' /usr/share/nmap/scripts/
```

A script appearing in the directory does not automatically mean that its behaviour or arguments are suitable for your assessment.

## 25.26 Writing your own NSE scripts

NSE scripts are written in Lua and use Nmap's scripting engine libraries.

A custom script can automate a protocol check, collect service information or implement a specialised discovery routine.

Scripts generally define rules that determine when they should execute, along with an action function that performs the relevant work.

The common rule types include:

- `hostrule`
- `portrule`
- `prerule`
- `postrule`

A simplified illustrative script:

```lua
description = [[
A simple example NSE script.
]]

author = "K3ysTr0K3R"

license = "Same as Nmap--See https://nmap.org/book/man-legal.html"

categories = {"discovery", "safe"}

portrule = function(host, port)
    return port.protocol == "tcp" and port.state == "open"
end

action = function(host, port)
    return "Port " .. port.number .. " is open"
end
```

Save the file as:

```text
custom-example.nse
```

Test its syntax and behaviour in an isolated lab before using it.

For more advanced development, consult the official NSE documentation:

https://nmap.org/book/nse.html

---

# Final Thoughts

Nmap is one of those tools that becomes much more valuable when you stop treating it as a command with a collection of flags.

Understand TCP. Understand UDP. Understand how ports work, how services respond and how network devices handle packets.

Then the output starts making sense.

A port tells you where to investigate. A service tells you what may be running. Version detection gives you another lead. NSE can provide additional evidence. OS fingerprinting helps build the bigger picture.

But none of these results should be accepted without verification.

**Reconnaissance is about understanding the attack surface, not collecting as many open ports as possible.**

Use the tool properly, preserve your results and investigate what you find.

---

> Only test systems you own or have explicit permission to assess.

## References

- [Nmap Official Website](https://nmap.org/)
- [Nmap Reference Guide](https://nmap.org/book/man.html)
- [Nmap Host Discovery](https://nmap.org/book/man-host-discovery.html)
- [Nmap Port Scanning Techniques](https://nmap.org/book/man-port-scanning-techniques.html)
- [Nmap Service and Version Detection](https://nmap.org/book/man-version-detection.html)
- [Nmap OS Detection](https://nmap.org/book/man-os-detection.html)
- [Nmap Scripting Engine](https://nmap.org/book/nse.html)
- [NSE Script Documentation — Complete Catalogue](https://nmap.org/nsedoc/scripts/)
- [NSE Script Categories](https://nmap.org/nsedoc/categories/)
- [NSE Usage and Examples](https://nmap.org/book/nse-usage.html)
- [NSE Script Database on GitHub](https://github.com/nmap/nmap/blob/master/scripts/script.db)
- [Nmap Timing and Performance](https://nmap.org/book/man-performance.html)
- [Nmap Output Formats](https://nmap.org/book/man-output.html)

**By K3ysTr0K3R**
