---
title: "Building Custom Nmap Scripts: A Complete NSE Development Walkthrough"
tags: ["nmap","nse","lua","plugins","custom-scripts"]
---
Nmap does more than scan ports. It identifies services, detects versions, fingerprints operating systems and gathers information about the systems sitting on a network. The Nmap Scripting Engine takes this further. It allows you to write your own scripts, automate checks and extend Nmap with functionality that does not exist in its default script collection.

You are not limited to the scripts that ship with Nmap.

You can build your own.

In this walkthrough, we are going through the Nmap Scripting Engine from the beginning. We will look at how NSE scripts work, how to write them in Lua, how to decide when they execute, how to interact with network services, how to process responses and how to turn a script into something you can reuse.

We will build working examples along the way.

By the end, you will have written custom host and service scripts, created an HTTP header auditing script, added script arguments, handled network errors, tested your code and installed your scripts into Nmap.

No shortcuts. We are going through the structure.

---

# 1. Understanding the Nmap Scripting Engine

The Nmap Scripting Engine (NSE) is Nmap's scripting framework. It uses Lua to extend the scanner and automate network-related tasks.

NSE scripts are written in Lua and saved with the `.nse` extension.

They can perform tasks such as:

- Network and service discovery.
- Service information gathering.
- Protocol enumeration.
- Version detection.
- Configuration checks.
- Vulnerability detection.
- Automated reporting.
- Custom security checks.

Nmap includes a large collection of existing scripts, but there is no reason to stop there. You can create scripts for protocols, applications and services that require checks specific to your environment.

For example, imagine you are auditing a network with several HTTP services.

You could manually connect to each service, send an HTTP request, inspect the response and record the headers.

Or you could build an NSE script that does the same thing automatically during a scan.

That is where custom scripts become useful.

## How an NSE script works

An NSE script generally contains three important components:

1. Metadata describing the script.
2. A rule deciding when the script should execute.
3. An action function containing the actual logic.

The rule determines whether Nmap should run the script against a particular target.

The action performs the work.

A simplified script looks like this:

```lua
description = [[
    Example custom Nmap script.
]]

author = "K3ysTr0K3R"

categories = {"discovery", "safe"}

portrule = function(host, port)
    return port.protocol == "tcp"
end

action = function(host, port)
    return "Custom script executed"
end
```

This is the basic structure.

There is metadata, a port rule and an action function.

The example is deliberately simple. It does not connect to anything or perform an actual check yet.

We will build on it.

## Why Lua?

Lua is lightweight and designed to be embedded into other applications.

Nmap uses an embedded Lua interpreter and provides additional libraries that allow scripts to access Nmap's scanning information and perform network operations.

You are not writing an ordinary standalone Lua program here.

You are writing Lua code that runs inside Nmap's scripting environment.

That gives your scripts access to information Nmap has already collected, including:

- Target IP addresses.
- Hostnames.
- Port numbers.
- Port states.
- Detected services.
- Service versions.
- Operating system information, when available.
- Network interface information.

You can use this information instead of performing the same discovery work again.

---

# 2. Understanding the NSE Script Structure

Before writing anything substantial, understand the fields that make up a script.

These fields control how the script is identified, selected and executed.

## description

The `description` field explains what the script does.

```lua
description = [[
    Retrieves information from an HTTP service
    and reports selected response headers.
]]
```

Use a long string with double square brackets when the description contains multiple lines.

Keep the first paragraph useful on its own. Nmap can display this information when someone requests script help.

## author

The author field identifies who wrote the script.

```lua
author = "K3ysTr0K3R"
```

## categories

Categories describe the type of script.

```lua
categories = {"discovery", "safe"}
```

Nmap uses these categories when selecting scripts.

The main categories include:

| Category | Purpose |
|---|---|
| `auth` | Authentication-related checks |
| `broadcast` | Broadcast-based discovery |
| `brute` | Credential brute-forcing |
| `default` | Scripts selected by default |
| `discovery` | Information gathering |
| `dos` | Denial-of-service testing |
| `exploit` | Exploitation |
| `external` | Third-party or external interactions |
| `fuzzer` | Protocol and application fuzzing |
| `intrusive` | Intrusive testing |
| `malware` | Malware-related detection |
| `safe` | Scripts intended to be non-intrusive |
| `version` | Version detection extensions |
| `vuln` | Vulnerability detection |

A script can belong to multiple categories.

For example:

```lua
categories = {"discovery", "safe"}
```

This indicates that the script performs discovery and is intended for safe use.

Do not assign categories randomly. A script that performs intrusive operations should not be labelled safe to make it easier to run.

Categories are classifications, not a guarantee that a script cannot cause problems.

## license

The license field is optional.

```lua
license = "Same as Nmap--See https://nmap.org/book/man-legal.html"
```

Use the licence that applies to your own code. Do not claim an Nmap licence for your script unless that is what you intend.

## dependencies

Dependencies define an execution order between selected scripts.

```lua
dependencies = {"some-script"}
```

This tells NSE that the named script should run before the current script when both have been selected.

A dependency does not automatically select another script. It only establishes ordering between scripts that are already selected.

You will not need dependencies for most basic scripts.

---

# 3. Understanding NSE Rules

This is one of the most important parts of script development.

A script does not execute against every target by default. NSE uses rules to determine when the action function should run.

There are four main rule types:

| Rule | Execution |
|---|---|
| `prerule()` | Before Nmap scans its targets |
| `hostrule(host)` | Once for each matching host |
| `portrule(host, port)` | Against matching ports |
| `postrule()` | After Nmap finishes scanning |

Each rule returns either `true` or `false`.

When the rule returns `true`, NSE can execute the associated `action()` function.

## 3.1 portrule

A port rule is used when a script needs to interact with a specific service or port.

Example:

```lua
portrule = function(host, port)
    return port.number == 80
end
```

This checks whether the port number is 80.

A better rule also checks the protocol and port state:

```lua
portrule = function(host, port)

    return port.protocol == "tcp"
        and port.state == "open"
        and port.number == 80

end
```

Now the script only matches an open TCP port 80.

You can also match multiple ports:

```lua
portrule = function(host, port)

    local allowed = {
        [80] = true,
        [443] = true,
        [8080] = true,
        [8443] = true
    }

    return port.protocol == "tcp"
        and port.state == "open"
        and allowed[port.number] == true

end
```

This is useful when a service commonly operates on several ports.

Remember that port numbers alone do not always identify the service. Nmap can discover HTTP on a non-standard port, and an application may run on a standard port without using the expected protocol.

For more flexible matching, Nmap provides the `shortport` library.

For example:

```lua
local shortport = require "shortport"

portrule = shortport.port_or_service(
    {80, 443, 8080},
    {"http", "https"}
)
```

This matches either the supplied port numbers or detected service names.

The `shortport` library also provides helpers such as `shortport.http`, `shortport.ssl` and `shortport.service`.

## 3.2 hostrule

A host rule runs once against a matching host.

You do not need to associate it with a specific port.

Example:

```lua
hostrule = function(host)
    return host.ip ~= nil
end
```

This checks that the target has an IP address.

The corresponding action receives the host table:

```lua
action = function(host)

    return "Target IP: " .. host.ip

end
```

Host rules are useful for collecting information such as:

- Host IP addresses.
- Hostnames.
- MAC addresses, when available.
- OS detection results.
- Network information.

## 3.3 prerule

A prerule executes before the normal host scanning phase.

It is useful for operations that need to happen before Nmap starts scanning its targets.

For example:

```lua
prerule = function()

    return true

end

action = function()

    return "Pre-scan phase executed"

end
```

This example does not perform a network operation. It demonstrates where prerule logic belongs.

Prerules are commonly useful for pre-scan discovery operations and other work that must happen before the target scanning phase.

## 3.4 postrule

A postrule executes after Nmap has finished scanning its targets.

It is useful for processing information gathered during the scan.

Example:

```lua
postrule = function()

    return true

end

action = function()

    return "Post-scan phase executed"

end
```

A postrule can be used to generate summaries, report statistics or compare information collected from multiple hosts.

One important distinction:

Use a prerule for pre-scan network operations. Use a postrule for reporting information gathered during the scan.

---

# 4. Understanding the host and port Tables

NSE passes information to the action function through Lua tables.

For a host rule, the action receives the host table.

For a port rule, it receives both the host and port tables.

Example:

```lua
action = function(host, port)

    print(host.ip)
    print(port.number)
    print(port.protocol)
    print(port.state)

end
```

These values come from Nmap's scan results.

## Common host fields

| Field | Description |
|---|---|
| `host.ip` | Target IP address |
| `host.name` | Reverse DNS hostname |
| `host.targetname` | Name supplied on the command line, when available |
| `host.os` | OS detection results, when available |
| `host.mac_addr` | MAC address, when available |
| `host.interface` | Network interface used |
| `host.directly_connected` | Whether the target is directly connected |

Fields can be `nil` or unavailable depending on the scan.

For example, `host.os` is not populated when Nmap has not performed OS detection.

Never assume that optional information exists.

Check it first.

```lua
if host.name and host.name ~= "" then
    print(host.name)
end
```

## Common port fields

| Field | Description |
|---|---|
| `port.number` | Port number |
| `port.protocol` | TCP or UDP |
| `port.state` | Port state |
| `port.service` | Detected service name |
| `port.version` | Service version information |
| `port.reason` | Reason for the port state |

Service version information may be unavailable if version detection was not performed.

Example:

```lua
if port.version then

    if port.version.product then
        print(port.version.product)
    end

    if port.version.version then
        print(port.version.version)
    end

end
```

Run version detection with `-sV` when your script depends on service identification.

```bash
nmap -sV -p 22,80,443 192.168.1.10
```

The point is to use information Nmap has already collected.

Do not perform unnecessary requests when the required information is already available.

---

# 5. Preparing the Development Environment

We are going to build and test our own scripts.

Create a working directory:

```bash
mkdir -p ~/nse-lab
```

Move into it:

```bash
cd ~/nse-lab
```

Check that Nmap is installed:

```bash
nmap --version
```

Check the Lua interpreter available on your system:

```bash
lua -v
```

The standalone Lua interpreter is useful for learning Lua syntax, but loading an NSE script directly with ordinary Lua will not reproduce the Nmap scripting environment.

NSE scripts depend on Nmap-provided modules and execution context.

That distinction matters when testing.

We will run the scripts through Nmap itself.

## Setting up a local HTTP target

We need a service to scan.

Open a second terminal and create a directory:

```bash
mkdir -p ~/nse-lab/web
```

Start a basic HTTP server:

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory ~/nse-lab/web
```

This starts a local HTTP service on TCP port 8080.

Keep that terminal running.

Return to the original terminal and check the port:

```bash
nmap -sT -sV -p 8080 127.0.0.1
```

You should see an open port and HTTP service information similar to:

```text
PORT     STATE SERVICE VERSION
8080/tcp open  http    SimpleHTTPServer ...
```

The exact version string depends on your Python installation.

We now have a service to test against without scanning someone else's infrastructure.

---

# 6. Building Your First Custom NSE Script

Let's start with something that does not require a network connection.

We are going to create a script that gathers information Nmap already knows about the target.

This will help you understand host rules, action functions and structured output.

Create the file:

```bash
nano nse-host-profile.nse
```

Add the following code:

```lua
local stdnse = require "stdnse"

description = [[
Collects basic information about a scanned host.

Reports the target IP address, hostname, MAC address
and operating system information when available.
]]

author = "K3ysTr0K3R"

categories = {"discovery", "safe"}

hostrule = function(host)

    return host.ip ~= nil

end

action = function(host)

    local output = stdnse.output_table()

    output.ip = host.ip

    if host.name and host.name ~= "" then
        output.hostname = host.name
    end

    if host.mac_addr then
        output.mac = stdnse.format_mac(host.mac_addr)
    end

    if host.directly_connected ~= nil then

        output.directly_connected =
            host.directly_connected and "yes" or "no"

    end

    if host.os and host.os[1] then
        output.os = host.os[1].name
    end

    return output

end
```

Save the file.

Let's break down what we wrote.

## Loading the NSE library

```lua
local stdnse = require "stdnse"
```

This loads Nmap's standard NSE library.

We use it for helper functions, including:

```lua
stdnse.output_table()
```

This creates a structured output table that Nmap can format for normal and XML output.

## Defining the host rule

```lua
hostrule = function(host)

    return host.ip ~= nil

end
```

The script checks whether Nmap has an IP address for the host.

If the condition passes, the action runs.

## Collecting host information

```lua
local output = stdnse.output_table()
```

We create an output table.

Then we add the information we want to report:

```lua
output.ip = host.ip
```

We also check optional fields before using them.

```lua
if host.mac_addr then
    output.mac = stdnse.format_mac(host.mac_addr)
end
```

MAC addresses are stored as binary data in the host table. The formatting function converts the value into readable hexadecimal notation.

We do the same with the hostname and OS information.

## Returning the results

```lua
return output
```

This is important.

Nmap needs the action function to return its results.

A string produces ordinary script output.

A Lua table produces structured output.

Returning `nil` produces no script output.

Structured output is particularly useful when you want your results to work with both normal terminal output and XML output.

## Running the script

Return to the terminal:

```bash
cd ~/nse-lab
```

Run:

```bash
nmap -sn --script ./nse-host-profile.nse 127.0.0.1
```

The `-sn` option performs host discovery without a port scan.

This is suitable for demonstrating a host-rule script.

You should see output similar to:

```text
Nmap scan report for localhost (127.0.0.1)
Host is up.

Host script results:
| nse-host-profile:
|   ip: 127.0.0.1
|_  directly_connected: yes
```

Optional values such as a MAC address or OS name may not appear.

That is expected.

Their availability depends on the information Nmap collected.

We have now written and executed our first custom NSE script.

---

# 7. Building a Custom HTTP Header Auditing Script

Now we are going to build something more useful.

We want a script that:

1. Identifies likely HTTP services.
2. Connects to the service.
3. Sends an HTTP HEAD request.
4. Reads the response headers.
5. Extracts selected information.
6. Reports the results in structured output.

We will use the built-in Nmap HTTP library rather than manually constructing TCP requests.

There is a reason for that.

Nmap already provides an HTTP client library. It handles the HTTP request and response structure and supports HTTPS transparently.

Using existing NSE libraries saves work and reduces unnecessary custom code.

## 7.1 Create the script

```bash
nano nse-http-headers.nse
```

Start with the required libraries:

```lua
local http = require "http"
local shortport = require "shortport"
local stdnse = require "stdnse"
```

We have three libraries.

`http` handles HTTP requests.

`shortport` helps us define which services the script should run against.

`stdnse` provides standard NSE helper functions and structured output.

## 7.2 Add the script metadata

```lua
description = [[
Retrieves HTTP response information using a HEAD request.

Reports the HTTP status, server identification,
technology disclosure and selected security headers.
]]

author = "K3ysTr0K3R"

categories = {"discovery", "safe"}
```

This describes what the script does and identifies its author.

We are using the `discovery` and `safe` categories because the example performs a non-mutating HTTP HEAD request for information gathering.

## 7.3 Define the port rule

```lua
portrule = shortport.port_or_service(
    {80, 443, 8000, 8080},
    {"http", "https"}
)
```

This allows the script to match common HTTP and HTTPS ports or ports that Nmap identifies as HTTP services.

It is better than checking TCP port 80 alone.

Web services are frequently deployed on non-standard ports.

## 7.4 Build the action function

Add:

```lua
action = function(host, port)

    local path = stdnse.get_script_args(
        "nse-http-headers.path"
    ) or "/"

    local timeout_arg = stdnse.get_script_args(
        "nse-http-headers.timeout"
    )

    local timeout = tonumber(timeout_arg) or 5000

    if type(path) ~= "string"
        or path:sub(1, 1) ~= "/"
        or path:find("[\r\n]") then

        return "Invalid path argument"

    end

    if timeout < 100 or timeout > 30000 then

        stdnse.debug(
            1,
            "Invalid timeout supplied. Using 5000ms."
        )

        timeout = 5000

    end

    local response = http.head(
        host,
        port,
        path,
        {
            timeout = timeout
        }
    )

    if not response then
        return nil
    end

    local headers = response.header or {}

    local output = stdnse.output_table()

    output.status =
        response.status or
        response["status-line"] or
        "Unknown"

    output.server =
        headers.server or "Not returned"

    output.powered_by =
        headers["x-powered-by"] or "Not returned"

    local security_headers = stdnse.output_table()

    local check_headers = {
        "content-security-policy",
        "x-frame-options",
        "x-content-type-options",
        "referrer-policy"
    }

    for _, name in ipairs(check_headers) do

        if headers[name] then

            security_headers[name] = "Present"

        else

            security_headers[name] = "Not observed"

        end

    end

    output.security_headers = security_headers

    return output

end
```

Save the file.

We now have a complete custom HTTP NSE script.

Let's walk through the important parts.

## 7.5 Reading script arguments

```lua
local path = stdnse.get_script_args(
    "nse-http-headers.path"
) or "/"
```

This reads a user-supplied script argument.

If the argument is not provided, the script uses `/`.

The same approach is used for the timeout:

```lua
local timeout_arg = stdnse.get_script_args(
    "nse-http-headers.timeout"
)

local timeout = tonumber(timeout_arg) or 5000
```

The value is converted into a number.

We also validate the input.

This prevents the request path from accepting carriage returns or line feeds, and stops an unreasonable timeout from being passed to the HTTP library.

Do not accept user-controlled values without checking them.

## 7.6 Sending the HTTP request

This is the main operation:

```lua
local response = http.head(
    host,
    port,
    path,
    {
        timeout = timeout
    }
)
```

The HTTP library sends a HEAD request to the target.

A HEAD request retrieves response headers without requesting the response body.

That is useful when the purpose of the check is to inspect server information rather than download the page.

The HTTP library also handles HTTPS connections transparently when the service requires SSL.

## 7.7 Reading the response headers

```lua
local headers = response.header or {}
```

The HTTP library returns a response table.

Its `header` field contains an associative table of response headers.

Header names are stored in lowercase.

For example:

```lua
headers.server
```

Retrieves the Server header.

And:

```lua
headers["x-powered-by"]
```

Retrieves the X-Powered-By header.

We then inspect selected security-related headers.

```lua
if headers[name] then
    security_headers[name] = "Present"
else
    security_headers[name] = "Not observed"
end
```

There is an important distinction here.

A missing header is not automatically proof of a vulnerability.

Whether a header is required depends on the application, its deployment and the security policy being enforced.

The script reports what it observed. You still need to interpret the result.

## 7.8 Returning structured output

```lua
return output
```

The returned table is formatted by NSE.

You can also use XML output:

```bash
nmap -sT -sV -p 8080 --script ./nse-http-headers.nse -oX http-results.xml 127.0.0.1
```

This makes your custom script useful in larger scanning and reporting workflows.

---

# 8. Testing the HTTP Script

Our Python HTTP server should still be running.

Open another terminal.

Run:

```bash
nmap -sT -sV -p 8080 --script ./nse-http-headers.nse 127.0.0.1
```

Nmap performs a TCP connect scan, identifies the service and executes our custom script.

The output should look similar to:

```text
PORT     STATE SERVICE VERSION
8080/tcp open  http    SimpleHTTPServer ...

| nse-http-headers:
|   status: 200
|   server: SimpleHTTP/0.6 Python/3.x
|   powered_by: Not returned
|   security_headers:
|     content-security-policy: Not observed
|     x-frame-options: Not observed
|     x-content-type-options: Not observed
|_    referrer-policy: Not observed
```

The exact output depends on the target and its HTTP implementation.

The important part is that the script has:

- Matched the service.
- Executed its action.
- Sent the request.
- Received a response.
- Extracted the headers.
- Returned structured results.

That is the full development cycle.

## Testing a different path

We added configurable arguments.

Let's use them.

```bash
nmap -sT -sV -p 8080 --script ./nse-http-headers.nse --script-args 'nse-http-headers.path=/robots.txt,nse-http-headers.timeout=3000' 127.0.0.1
```

The script will request `/robots.txt` instead of `/`.

You can change the timeout without editing the source code.

This is important when building scripts intended for repeated use.

Keep configuration separate from the logic wherever possible.

---

# 9. Understanding NSE Script Arguments

Script arguments allow users to change script behaviour from the command line.

The main option is:

```bash
--script-args
```

The syntax looks like this:

```bash
nmap --script ./script.nse --script-args 'script-name.option=value' TARGET
```

For example:

```bash
nmap --script ./nse-http-headers.nse --script-args 'nse-http-headers.path=/admin' 127.0.0.1
```

Multiple arguments can be supplied together:

```bash
nmap --script ./nse-http-headers.nse --script-args 'nse-http-headers.path=/robots.txt,nse-http-headers.timeout=5000' 127.0.0.1
```

You can also use boolean-style arguments.

For example:

```bash
--script-args 'script-name.verbose'
```

The NSE argument parser treats a supplied argument without a value as enabled.

## Reading multiple arguments

```lua
local path, timeout = stdnse.get_script_args(
    "nse-http-headers.path",
    "nse-http-headers.timeout"
)
```

This returns both values.

You can use this approach when a script has several configuration options.

## Argument validation

Do not rely on arguments being correct.

Use:

```lua
if type(path) ~= "string" then
    return "Invalid path"
end
```

For numbers:

```lua
local timeout = tonumber(timeout_arg)

if not timeout then
    timeout = 5000
end
```

Then enforce reasonable boundaries.

```lua
if timeout < 100 or timeout > 30000 then
    timeout = 5000
end
```

Input validation should be part of script development from the beginning.

It is easier to build it into the script than to deal with unexpected behaviour later.

---

# 10. Working with NSE Network Sockets

We have used the HTTP library so far.

But not every protocol has a convenient built-in library.

Sometimes you need to communicate directly with a TCP or UDP service.

NSE provides a socket API through the `nmap` module.

Load it:

```lua
local nmap = require "nmap"
```

Create a socket:

```lua
local socket = nmap.new_socket()
```

Set a timeout:

```lua
socket:set_timeout(5000)
```

Connect to a service:

```lua
local status, err = socket:connect(
    host.ip,
    port.number,
    "tcp"
)
```

Send data:

```lua
local status, err = socket:send("HELLO\r\n")
```

Receive data:

```lua
local status, data = socket:receive()
```

Close the socket:

```lua
socket:close()
```

This gives you the basic operations needed for many protocol checks.

## Understanding the return values

NSE socket functions generally return a status followed by data or an error message.

For example:

```lua
local status, data = socket:receive()
```

When the operation succeeds, `status` is true and `data` contains the received information.

When it fails, `status` is false and the second value contains an error description.

Always check the status.

Do not assume that a connection succeeded or that the service returned data.

## A simple socket example

Here is a small function that connects to a TCP service and attempts to read its initial response.

```lua
local nmap = require "nmap"

local function get_banner(host, port)

    local socket = nmap.new_socket()

    socket:set_timeout(3000)

    local status, err = socket:connect(
        host.ip,
        port.number,
        "tcp"
    )

    if not status then

        socket:close()

        return nil

    end

    local received, data = socket:receive_lines(1)

    socket:close()

    if not received then

        return nil

    end

    return data

end
```

This function connects to the service and waits for an initial line.

It is suitable for protocols that send a greeting immediately after connection.

FTP, SMTP and SSH are examples of services that commonly provide an initial response.

Not every service behaves this way.

HTTP servers normally wait for a request before returning a response. Some protocols also require a specific handshake.

You need to understand the protocol before deciding what to send.

## Sending a request before receiving

A simple protocol interaction follows this pattern:

```lua
local nmap = require "nmap"

local socket = nmap.new_socket()

socket:set_timeout(3000)

local status, err = socket:connect(
    host.ip,
    port.number,
    "tcp"
)

if not status then
    socket:close()
    return nil
end

status, err = socket:send("HELP\r\n")

if not status then
    socket:close()
    return nil
end

local received, response = socket:receive()

socket:close()

if not received then
    return nil
end

return response
```

This is a basic example of the sequence.

The actual request must match the protocol being tested. Sending arbitrary data to an unknown service can produce misleading results or disrupt it.

## Using nmap.new_try()

NSE also provides an exception-handling helper.

Instead of manually checking every socket operation, you can use `nmap.new_try()`.

Example:

```lua
local nmap = require "nmap"

local socket = nmap.new_socket()

socket:set_timeout(5000)

local try = nmap.new_try(function()
    socket:close()
end)

try(socket:connect(
    host.ip,
    port.number,
    "tcp"
))

local received, data = socket:receive_lines(1)

socket:close()

if not received then
    return nil
end

return data
```

The `try` function handles an operation that returns a failure status and error message.

The cleanup function closes the socket if an operation raises an exception.

This is particularly useful when scripts perform several network operations.

One thing to remember: `new_try()` terminates the current script execution when an operation fails. Use it when that behaviour is appropriate.

For more complicated scripts, keep resource cleanup in mind. A script should not leave connections open when an operation fails.

---

# 11. Working with Other NSE Libraries

You do not need to write everything yourself.

Nmap ships with a collection of Lua libraries specifically designed for NSE.

These libraries cover common protocols and tasks.

Some worth studying:

| Library | Purpose |
|---|---|
| `nmap` | Nmap internals, host information and network sockets |
| `stdnse` | General NSE helper functions |
| `shortport` | Port and service matching |
| `http` | HTTP and HTTPS communication |
| `comm` | Communication helpers |
| `match` | Pattern matching |
| `sslcert` | SSL/TLS certificate operations |
| `dns` | DNS operations |
| `target` | Target management |
| `datafiles` | Nmap data-file handling |

Read the library documentation before using a function.

Nmap's NSE documentation portal provides the available functions, parameters, return values and examples.

## Example: shortport

Instead of writing a custom rule:

```lua
portrule = function(host, port)

    return port.protocol == "tcp"
        and port.state == "open"
        and port.number == 22

end
```

You can use:

```lua
local shortport = require "shortport"

portrule = shortport.port_or_service(22, "ssh")
```

The library already handles common service-matching logic.

## Example: HTTP

Instead of creating a socket and manually constructing an HTTP request:

```lua
local http = require "http"

local response = http.get(
    host,
    port,
    "/"
)
```

You can retrieve the result:

```lua
if response then

    print(response.status)

    print(response["status-line"])

    if response.header then

        print(response.header.server)

    end

end
```

The HTTP library returns a structured response table.

It can expose the status line, response code, headers, cookies and body.

It also supports request options such as timeouts and additional headers.

Use the library that fits the task.

Custom code is useful when you need behaviour that the existing libraries do not provide. There is no reason to rebuild functionality that Nmap already handles.

---

# 12. Structured Output and Reporting

Good scripts should produce output that is easy to read and process.

NSE supports three main return types from an action function:

| Return value | Result |
|---|---|
| String | Direct text output |
| Table | Structured output |
| `nil` | No output |

## Returning a string

```lua
action = function(host, port)

    return "Service found on port " .. port.number

end
```

This is suitable for simple results.

## Returning a table

```lua
local stdnse = require "stdnse"

action = function(host, port)

    local output = stdnse.output_table()

    output.address = host.ip
    output.port = port.number
    output.protocol = port.protocol
    output.service = port.service

    return output

end
```

Example output:

```text
| example-script:
|   address: 127.0.0.1
|   port: 8080
|   protocol: tcp
|_  service: http
```

The table format is useful when you want your script to report multiple fields.

## Nested output

You can create nested tables too.

```lua
local stdnse = require "stdnse"

local output = stdnse.output_table()

output.host = host.ip

output.service = stdnse.output_table()

output.service.port = port.number
output.service.protocol = port.protocol
output.service.name = port.service

return output
```

This produces a hierarchical result.

## Why use output_table()?

NSE provides `stdnse.output_table()` to preserve insertion order when constructing output tables.

It also integrates with Nmap's normal and XML output formatting.

That is useful when scripts need to produce consistent results.

---

# 13. Writing Proper NSE Documentation

A script should explain what it does.

This becomes important when you start writing several scripts or sharing them with other people.

Nmap has its own documentation format called NSEDoc.

It uses specially formatted comments.

Example:

```lua
---
-- Performs an HTTP header inspection.
--
-- Retrieves the HTTP response headers and reports
-- selected server information.
--
-- @usage
-- nmap -p 80,8080 --script nse-http-headers TARGET
--
-- @args nse-http-headers.path Optional HTTP request path.
-- @args nse-http-headers.timeout Socket timeout in milliseconds.
--
-- @output
-- PORT    STATE SERVICE
-- 8080/tcp open  http
-- | nse-http-headers:
-- |   status: 200
-- |   server: nginx
-- |_  powered_by: Not returned
```

The three-dash comment format is used by NSEDoc.

Important tags include:

| Tag | Purpose |
|---|---|
| `@usage` | Usage examples |
| `@args` | Script arguments |
| `@output` | Example terminal output |
| `@xmloutput` | Example XML output |
| `@param` | Function parameters |
| `@return` | Function return values |
| `@see` | Related functions or documentation |

The script's `description` field is still the main script description.

The `author`, `license` and `categories` fields are also declared directly in the script.

## Checking script help

You can ask Nmap to display documentation for your script:

```bash
nmap --script-help ./nse-http-headers.nse
```

This is useful for checking whether the script is documented correctly.

Do not leave descriptions, arguments or output examples out of scripts you intend to distribute.

---

# 14. Debugging Custom NSE Scripts

A script that produces no output is not necessarily broken.

It may not have matched the target.

The port rule may have returned false. The service may not have responded. The request may have timed out. The action may have returned `nil`.

You need to identify where execution stops.

Nmap provides several options that help.

## Script tracing

```bash
nmap --script-trace -p 8080 --script ./nse-http-headers.nse 127.0.0.1
```

`--script-trace` displays script communication details.

This is useful when troubleshooting requests and responses.

Be aware that traces can contain application data or other sensitive information.

## Debugging

Use the debugging option:

```bash
nmap -d2 -p 8080 --script ./nse-http-headers.nse 127.0.0.1
```

Increase the level:

```bash
nmap -d3 -p 8080 --script ./nse-http-headers.nse 127.0.0.1
```

Higher debugging levels generate more output.

## Adding debug messages to your script

Load the standard NSE library:

```lua
local stdnse = require "stdnse"
```

Add:

```lua
stdnse.debug(
    1,
    "Executing HTTP check against %s:%d",
    host.ip,
    port.number
)
```

You can add another message after receiving the response:

```lua
stdnse.debug(
    1,
    "HTTP response received from %s",
    host.ip
)
```

These messages are useful when you need to identify which part of the script is executing.

Avoid filling the final script with unnecessary debug messages.

Keep them useful.

## Common reasons a script produces no output

**1. The rule does not match.**

Check your `portrule` or `hostrule`.

**2. The port is not open.**

NSE service scripts normally depend on the port scan results.

**3. The service was not identified.**

A rule based on service names may need version detection.

Try:

```bash
nmap -sV -p 8080 --script ./nse-http-headers.nse 127.0.0.1
```

**4. The target does not respond.**

Check whether the service is running and whether a firewall is blocking the request.

**5. The request is incorrect.**

Make sure the protocol request is valid.

**6. The operation times out.**

Review the timeout value and the target's response time.

**7. Your script returns nil.**

A successful function execution does not guarantee output. Check the return statement.

**8. The script is not being loaded.**

Check the file path, permissions and Nmap script database where applicable.

Debug the point of failure instead of rewriting the entire script.

---

# 15. Installing Custom NSE Scripts

You can run a script directly from your development directory:

```bash
nmap -p 8080 --script ./nse-http-headers.nse 127.0.0.1
```

That is useful while developing.

For permanent installation, you can put the script inside Nmap's scripts directory.

On many Kali and Debian installations, this directory is:

```text
/usr/share/nmap/scripts/
```

Check the actual directory on your installation before copying files.

Copy the script:

```bash
sudo install -m 0644 ~/nse-lab/nse-http-headers.nse /usr/share/nmap/scripts/nse-http-headers.nse
```

Update the script database:

```bash
sudo nmap --script-updatedb
```

Nmap maintains a script database called `script.db`.

It records script names and categories for script selection.

Updating the database allows newly installed scripts to be selected by name and category.

Now run it by name:

```bash
nmap -sV -p 8080 --script nse-http-headers 127.0.0.1
```

Check its documentation:

```bash
nmap --script-help nse-http-headers
```

You can also inspect the script database:

```bash
grep -i "nse-http-headers" /usr/share/nmap/scripts/script.db
```

The exact database location depends on Nmap's configured data directory.

---

# 16. Understanding Script Selection

Nmap gives you several ways to select NSE scripts.

## Run a script by filename

```bash
nmap --script nse-http-headers TARGET
```

## Run a script using its path

```bash
nmap --script ./nse-http-headers.nse TARGET
```

## Run all default scripts

```bash
nmap -sC TARGET
```

This is equivalent to:

```bash
nmap --script default TARGET
```

## Run scripts from a category

```bash
nmap --script discovery TARGET
```

You can select multiple categories:

```bash
nmap --script "discovery,safe" TARGET
```

## Select scripts using wildcards

```bash
nmap --script "http-*" TARGET
```

This selects scripts whose names match the HTTP wildcard.

Keep the expression quoted so your shell does not expand it before Nmap receives it.

## Use Boolean expressions

You can combine categories and script names.

For example:

```bash
nmap --script "default and safe" TARGET
```

Exclude intrusive scripts:

```bash
nmap --script "not intrusive" TARGET
```

Select multiple categories while excluding HTTP scripts:

```bash
nmap --script "(default or safe or discovery) and not http-*" TARGET
```

The script database is used for category and wildcard selection.

Always review what you are selecting before running a large collection of scripts.

---

# 17. Understanding NSE Categories and Risk

Not every NSE script performs the same type of operation.

Some collect information.

Some authenticate to services.

Others perform vulnerability checks, brute-force credentials or more intrusive operations.

This is why script categories matter.

For general information gathering, you will commonly work with:

```lua
categories = {"discovery", "safe"}
```

For a vulnerability detection script, you may use:

```lua
categories = {"vuln"}
```

But do not label a script `safe` simply because it is convenient.

A script that generates high traffic, changes application state, attempts authentication or performs intrusive testing needs to be classified appropriately.

NSE scripts are not sandboxed.

They can perform operations that affect targets and the machine running Nmap. You should audit scripts before running code from third parties.

The same applies to scripts you download from repositories.

Read the code.

Understand what it sends.

Understand what it changes.

Then run it.

---

# 18. Improving Your Scripts

A working script is a starting point.

There are several things worth considering before you treat it as finished.

## Keep functions separate

Avoid putting every operation into one enormous action function.

For example:

```lua
local function validate_path(path)

    if type(path) ~= "string" then
        return false
    end

    if path:sub(1, 1) ~= "/" then
        return false
    end

    if path:find("[\r\n]") then
        return false
    end

    return true

end
```

You can then call it from the action:

```lua
if not validate_path(path) then
    return "Invalid path"
end
```

This makes your code easier to maintain.

## Use meaningful names

Instead of:

```lua
local x = response.header.server
```

Use:

```lua
local server_header = response.header.server
```

You want to know what the variable contains without tracing the entire script.

## Set timeouts

Do not allow network operations to wait indefinitely.

Use reasonable timeouts based on the protocol and expected response.

## Handle missing information

A service may not provide a Server header.

A hostname may not exist.

OS detection may not have run.

Your script should handle these cases without crashing.

## Avoid unnecessary traffic

Only perform the requests you need.

A check that retrieves one response header does not need to download the entire website.

Do not send repeated requests when one is sufficient.

## Return useful output

Report what you found.

Do not print every intermediate variable or irrelevant detail.

Output should help someone understand the result and decide what to investigate next.

---

# 19. Advanced NSE: Shared Data and the Registry

NSE provides registry tables that scripts can use to share information.

There are two useful concepts:

- Per-host registry data.
- Global registry data.

The global registry persists throughout a scan session.

Per-host registry data is associated with the host being scanned.

This can be useful when multiple scripts work together.

For example, one script could collect service information and another could use that information later.

A simplified example of storing information in the global registry:

```lua
local nmap = require "nmap"

if not nmap.registry.custom_results then
    nmap.registry.custom_results = {}
end

table.insert(
    nmap.registry.custom_results,
    host.ip
)
```

A later script can access the same registry during that scan:

```lua
local nmap = require "nmap"

local results = nmap.registry.custom_results or {}

for _, ip in ipairs(results) do

    print(ip)

end
```

The registry is useful for coordinating scripts and building scan-wide reporting.

However, scripts run within NSE's parallel execution model.

Do not assume scripts execute in the same order simply because they were listed together.

When sharing state, understand the execution phases, dependencies and concurrency involved.

---

# 20. Advanced NSE: Parallel Execution

NSE was designed to execute network operations efficiently.

Nmap can run multiple scripts concurrently instead of waiting for every operation to finish before starting another.

This is one of the reasons NSE is useful for larger scans.

You normally do not need to build your own threading system for simple scripts.

The framework handles its normal scheduling.

For more advanced work, `stdnse` provides worker-thread helpers.

For example:

```lua
local stdnse = require "stdnse"
```

The function:

```lua
stdnse.new_thread()
```

Can create a worker thread for additional network tasks.

There are also synchronization helpers, including Nmap condition variables.

Do not add concurrency without a reason.

Start with one reliable request, make sure the script handles errors and returns correct information, and then consider whether parallel execution would improve the task.

More threads do not automatically mean better code.

---

# 21. Building a Second Example: A TCP Service Information Script

Let's use what we have learned to create another small script.

This one collects service information from an open TCP port.

It does not send any additional network requests. It uses information that Nmap has already obtained.

Create:

```bash
nano nse-port-info.nse
```

Add:

```lua
local stdnse = require "stdnse"

description = [[
Reports service information collected by Nmap
for an open TCP port.
]]

author = "K3ysTr0K3R"

categories = {"discovery", "safe"}

portrule = function(host, port)

    return port.protocol == "tcp"
        and port.state == "open"

end

action = function(host, port)

    local output = stdnse.output_table()

    output.host = host.ip
    output.port = port.number
    output.protocol = port.protocol
    output.state = port.state
    output.service = port.service or "unknown"

    if port.version then

        if port.version.product then
            output.product = port.version.product
        end

        if port.version.version then
            output.version = port.version.version
        end

        if port.version.extrainfo then
            output.extra_info = port.version.extrainfo
        end

    end

    return output

end
```

Run:

```bash
nmap -sV -p 22,80,443,8080 --script ./nse-port-info.nse TARGET
```

This example shows why the host and port tables are worth understanding.

We can collect information from Nmap's scan results without writing a separate network client.

It also demonstrates why `-sV` is useful when scripts depend on product and version information.

Without version detection, some of those fields may not exist.

---

# 22. Common NSE Development Mistakes

These are worth checking whenever a custom script does not behave as expected.

| Mistake | What happens | What to check |
|---|---|---|
| Missing rule function | Script cannot be scheduled correctly | Add a valid rule |
| Wrong rule condition | Script never executes against the intended target | Review port, protocol and service checks |
| Incorrect action parameters | Script attempts to read unavailable values | Check whether the rule is host-based or port-based |
| Missing library | Script fails while loading | Check the `require()` statement |
| Incorrect protocol request | Service ignores the request or returns an error | Review the protocol specification |
| No timeout | Scan can stall on slow responses | Set a reasonable timeout |
| No error handling | Failed connections cause unexpected behaviour | Check socket return values |
| Missing return statement | No useful output appears | Return a string or table |
| Wrong script arguments | Configuration is ignored or invalid | Check argument names and values |
| Missing script database update | Script name or category selection fails | Run `--script-updatedb` |
| Unstructured output | Results are difficult to process | Use `stdnse.output_table()` |

There are also mistakes that are not necessarily coding errors.

For example, assuming that a service is vulnerable because it reports an old-looking version.

A version banner is not proof that a vulnerability exists.

Likewise, the absence of a response does not automatically mean a service is secure.

Make the script report what it can verify.

Keep conclusions separate from observations.

---

# 23. A Practical NSE Development Workflow

Here is the workflow I would use when building custom scripts.

**Step 1 — Define the objective.**

Know exactly what the script needs to discover or check.

Do not start writing code without knowing what information you want returned.

**Step 2 — Identify the protocol.**

Understand how the service communicates.

Find out whether you need a TCP connection, UDP request, HTTP request or another protocol-specific operation.

**Step 3 — Check existing Nmap libraries.**

Search NSEDoc before writing your own protocol implementation.

**Step 4 — Create the script metadata.**

Define the description, author and appropriate categories.

**Step 5 — Write the rule.**

Choose `prerule`, `hostrule`, `portrule` or `postrule` based on when the script needs to execute.

**Step 6 — Write the action.**

Collect the host and port information, perform the required check and handle failures.

**Step 7 — Return structured output.**

Use an output table when the script returns multiple fields.

**Step 8 — Test against a local service.**

Confirm that the rule matches and that the action produces the expected result.

**Step 9 — Debug failures.**

Use script tracing, debug output and targeted tests.

**Step 10 — Document and install.**

Add NSEDoc comments, test script help, install the script and update the database when necessary.

**Step 11 — Test again.**

Run it with different ports, targets, service responses and missing fields.

A script that works against one local service is not automatically ready for every environment.

---

# 24. Useful Nmap Commands for NSE Development

Keep these commands nearby.

### Run a custom script

```bash
nmap --script ./custom-script.nse TARGET
```

### Run a custom script against a specific port

```bash
nmap -sT -p 8080 --script ./custom-script.nse TARGET
```

### Include service detection

```bash
nmap -sV -p 80,443,8080 --script ./custom-script.nse TARGET
```

### Run all default scripts

```bash
nmap -sC TARGET
```

### Run a script category

```bash
nmap --script discovery TARGET
```

### Run multiple categories

```bash
nmap --script "safe,discovery" TARGET
```

### Run a wildcard selection

```bash
nmap --script "http-*" TARGET
```

### Supply custom script arguments

```bash
nmap --script ./custom-script.nse --script-args 'custom-script.option=value' TARGET
```

### Read script documentation

```bash
nmap --script-help custom-script
```

### Trace script traffic

```bash
nmap --script-trace --script ./custom-script.nse TARGET
```

### Enable debugging

```bash
nmap -d2 --script ./custom-script.nse TARGET
```

### Increase debugging

```bash
nmap -d3 --script ./custom-script.nse TARGET
```

### Update the script database

```bash
sudo nmap --script-updatedb
```

### Generate normal output

```bash
nmap --script ./custom-script.nse -oN scan.txt TARGET
```

### Generate XML output

```bash
nmap --script ./custom-script.nse -oX scan.xml TARGET
```

---

# 25. Final Checks Before Releasing a Custom NSE Script

Before distributing a script, check the following.

- [ ] The script has a clear description.
- [ ] The author field is correct.
- [ ] Categories accurately describe its behaviour.
- [ ] The rule matches the intended hosts or ports.
- [ ] The action handles missing information.
- [ ] Network operations have reasonable timeouts.
- [ ] Sockets and other resources are cleaned up.
- [ ] Arguments are validated.
- [ ] Output is readable and useful.
- [ ] XML output works as expected.
- [ ] Debug messages provide useful information.
- [ ] NSEDoc comments explain how to run the script.
- [ ] The script has been tested against a controlled target.
- [ ] The script does not perform unexpected operations.

Do not release something you have only tested once.

Test it against different responses. Test what happens when the service is unavailable. Test missing headers, unexpected output and timeouts.

Find the problems before someone else does.

---

# Conclusion

Custom Nmap scripts give you control over how Nmap interacts with the services it discovers.

You are not restricted to the existing script collection. You can build your own checks, automate repetitive work, inspect application responses and extend Nmap to cover requirements that its default scripts do not address.

The important part is understanding the framework.

Know how NSE rules work. Understand what information Nmap passes to your action function. Use the available libraries. Handle network operations correctly. Return useful output.

Once you understand those pieces, building another script becomes much easier.

Start with one service. Write one rule. Perform one check. Return one useful result.

Then build on it.

Run the scanner. Check the output. Fix what breaks. Test again.

**By K3ysTr0K3R**

---

# Official Documentation and References

Use these references when developing and extending your scripts.

1. [Nmap Scripting Engine — Official Guide](https://nmap.org/book/nse.html)
2. [NSE Script Format](https://nmap.org/book/nse-script-format.html)
3. [NSE Script Writing Tutorial](https://nmap.org/book/nse-tutorial.html)
4. [Nmap API Documentation](https://nmap.org/book/nse-api.html)
5. [NSE Usage and Script Selection](https://nmap.org/book/nse-usage.html)
6. [NSE Documentation Portal](https://nmap.org/nsedoc/)
7. [Nmap Library — nmap](https://nmap.org/nsedoc/lib/nmap.html)
8. [Nmap Library — stdnse](https://nmap.org/nsedoc/lib/stdnse.html)
9. [Nmap Library — shortport](https://nmap.org/nsedoc/lib/shortport.html)
10. [Nmap Library — http](https://nmap.org/nsedoc/lib/http.html)

All examples in this walkthrough are intended for systems you own or are authorised to test on.
