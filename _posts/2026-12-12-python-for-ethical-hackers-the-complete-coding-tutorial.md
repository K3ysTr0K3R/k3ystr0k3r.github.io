---
title: "Python for Ethical Hackers: The Complete Coding Tutorial"
tags: ["python","hackers","coding","learn","ethical-hacking"]
---
# Python for Ethical Hackers: The Complete Coding Tutorial
### From Your First Python Script to Building Your Own Security Tools

Python is one of the languages I recommend learning when getting into cybersecurity. You can use it to automate tasks, inspect files, analyse network traffic, communicate with remote services, parse logs, build scanners and write your own security tools. But before writing tools, you need to understand the language. Knowing how to run a port scanner is one thing. Knowing how to write one, understand what every line does, identify bugs and change the code to suit your needs is another. That's what we're going to cover here.

We're starting from the beginning. Variables, data types, operators, conditions, loops, functions, lists, dictionaries, classes, file handling, exceptions and everything else you need to build a proper foundation in Python.

Then we'll put that knowledge to work.

We'll write scripts that interact with the operating system, work with network sockets, perform DNS lookups, scan TCP ports, collect service banners, inspect HTTP security headers, calculate file hashes and analyse log files using regular expressions.

This is a practical Python course with an ethical hacking focus. We're not going to skip the programming fundamentals and jump straight into tools. Every tool we build will use concepts introduced earlier in the tutorial.

You don't need previous Python experience. You do need a terminal, a Python installation and somewhere to write your code.

All network exercises should be performed against your own equipment, local lab or systems you have permission to test.

---

# 1. Setting Up Python

Before writing any code, we need to make sure Python is installed.

I'm using Kali Linux for the examples, but Python is available on Linux, Windows and macOS.

Open your terminal and run:

```bash
python3 --version
```

You should see something similar to:

```text
Python 3.x.x
```

The version number will depend on your installation.

Next, create a directory for the course.

```bash
mkdir python-ethical-hacking
cd python-ethical-hacking
```

Create a virtual environment:

```bash
python3 -m venv venv
```

Activate it:

```bash
source venv/bin/activate
```

Your terminal should now show the virtual environment name.

A virtual environment keeps the Python packages for one project separate from the rest of your system. This is useful when working on multiple tools that require different dependencies.

To leave the environment later:

```bash
deactivate
```

We won't need external packages for most of this course. Python already includes a large standard library containing modules for networking, regular expressions, file operations, hashing, JSON, command-line arguments and much more.

That's one of the reasons Python works so well for security tooling.

## Your first Python script

Create a file:

```bash
nano hello.py
```

Add:

```python
print("Hello, Python!")
```

Save it and execute:

```bash
python3 hello.py
```

Output:

```text
Hello, Python!
```

That's your first Python program.

Let's look at what happened.

`print()` is a built-in Python function. It sends information to the terminal.

The text inside the parentheses is called a string. Strings represent text and are normally surrounded by single or double quotation marks.

These examples all work:

```python
print("Hello World")
print('Hello World')
print("Python is useful for cybersecurity")
print(123)
```

You can also print multiple values:

```python
name = "K3ysTr0K3R"
language = "Python"

print(name, language)
```

Output:

```text
K3ysTr0K3R Python
```

One thing to understand early is indentation.

Python uses indentation to determine which statements belong together. Other languages often use curly brackets for this. Python uses whitespace.

For example:

```python
if True:
    print("This line belongs to the condition")
```

The indented line belongs to the `if` statement.

This will cause an indentation error:

```python
if True:
print("This line is not indented")
```

Get comfortable with indentation now. You'll use it throughout the language.

## Comments

Comments allow you to write notes inside your code.

Python ignores comments when executing a program.

```python
# This is a comment

print("Hello")
```

Comments are useful when documenting a function, explaining a complicated operation or leaving notes for someone working on the same project.

Don't comment every line. Write comments when they add information.

---

# 2. Variables: Storing Information

Variables are one of the first concepts you need to understand.

A variable is a named reference to a value. You use variables to store information that your program will work with.

For example:

```python
name = "K3ysTr0K3R"
age = 25
port = 443

print(name)
print(age)
print(port)
```

Output:

```text
K3ysTr0K3R
25
443
```

Let's break this down.

```python
name = "K3ysTr0K3R"
```

`name` is the variable.

`=` is the assignment operator.

`"K3ysTr0K3R"` is the value being assigned.

You can change a variable later:

```python
port = 80

print(port)

port = 443

print(port)
```

Output:

```text
80
443
```

Python allows you to assign different types of values to the same variable.

```python
value = 100

print(value)

value = "Python"

print(value)
```

This is called dynamic typing. You don't need to declare a variable's type before assigning a value.

## Variable naming

Variable names should describe the information they hold.

Good examples:

```python
target_ip = "192.168.1.10"
target_port = 443
username = "admin"
failed_attempts = 5
```

Avoid names that tell you nothing:

```python
x = "192.168.1.10"
a = 443
thing = 5
```

Python variable names:

- Can contain letters, numbers and underscores.
- Cannot start with a number.
- Are case-sensitive.
- Cannot use reserved Python keywords.

For example, `target_ip`, `Target_IP` and `TARGET_IP` are three different variable names.

The usual convention is to use lowercase names with underscores between words. This is called `snake_case`.

## Data types

Python has several built-in data types. You'll encounter these constantly when writing tools.

### Strings

A string stores text.

```python
username = "admin"
target = "192.168.1.10"
message = "Port scanning started"
```

You can check the type with `type()`:

```python
print(type(username))
```

Output:

```text
<class 'str'>
```

### Integers

Integers store whole numbers.

```python
port = 443
attempts = 10
response_code = 200
```

```python
print(type(port))
```

Output:

```text
<class 'int'>
```

### Floats

Floats store numbers with decimal points.

```python
timeout = 2.5
response_time = 0.045
```

```python
print(type(timeout))
```

Output:

```text
<class 'float'>
```

Floats are useful when working with timeouts, measurements and response durations.

### Booleans

Booleans represent two values:

```python
True
False
```

For example:

```python
is_open = True
is_authenticated = False

print(is_open)
```

Output:

```text
True
```

You'll use booleans heavily when writing conditions.

### None

`None` represents the absence of a value.

```python
result = None

print(result)
```

This is useful when a variable has not received a result yet.

For example, a scanner might initialise a variable before attempting a connection:

```python
banner = None

# Attempt to retrieve a service banner here.
```

## Converting between data types

Sometimes a value arrives in the wrong type.

The `input()` function always returns a string.

Look at this:

```python
age = input("Enter your age: ")

print(type(age))
```

Even when you enter `25`, Python receives `"25"` as text.

To convert it into an integer:

```python
age = int(input("Enter your age: "))

print(type(age))
```

Other conversions:

```python
str(123)
int("123")
float("10.5")
bool(1)
```

Be careful when converting user input. This will fail:

```python
port = int("hello")
```

Python raises a `ValueError` since `"hello"` cannot be converted into an integer.

We'll cover error handling later.

## Combining variables and strings

Python has a useful feature called f-strings.

They allow you to insert variables directly into a string.

```python
target = "192.168.1.10"
port = 443

print(f"Scanning {target} on port {port}")
```

Output:

```text
Scanning 192.168.1.10 on port 443
```

You can also perform operations inside an f-string:

```python
attempts = 5

print(f"Total attempts: {attempts + 1}")
```

F-strings are useful when creating terminal output, generating reports and displaying results from security tools.

## Practical exercise: Target information

Create:

```bash
nano target_info.py
```

Add:

```python
target = input("Enter target IP: ")
port = int(input("Enter target port: "))
protocol = "TCP"

print("Target Information")
print("------------------")
print(f"IP Address: {target}")
print(f"Port: {port}")
print(f"Protocol: {protocol}")
```

Run it:

```bash
python3 target_info.py
```

Example:

```text
Enter target IP: 192.168.1.10
Enter target port: 443

Target Information
------------------
IP Address: 192.168.1.10
Port: 443
Protocol: TCP
```

We've already used variables, strings, integers, user input and f-strings.

Those are the building blocks of almost every Python tool.

---

# 3. Operators: Making Python Work With Data

Operators perform operations on values and variables.

You'll use them to compare numbers, calculate values, evaluate conditions and make decisions.

## Arithmetic operators

```python
a = 10
b = 5

print(a + b)
print(a - b)
print(a * b)
print(a / b)
print(a // b)
print(a % b)
print(a ** b)
```

Results:

| Operator | Purpose | Result |
|---|---|---:|
| `+` | Addition | 15 |
| `-` | Subtraction | 5 |
| `*` | Multiplication | 50 |
| `/` | Division | 2.0 |
| `//` | Floor division | 2 |
| `%` | Modulo | 0 |
| `**` | Exponentiation | 100000 |

The modulo operator deserves attention.

It returns the remainder after division.

```python
print(10 % 3)
```

Output:

```text
1
```

This can be useful when checking whether a value is even or odd:

```python
number = 10

if number % 2 == 0:
    print("Even number")
else:
    print("Odd number")
```

## Comparison operators

Comparison operators compare two values and return a boolean.

```python
port = 443

print(port == 443)
print(port != 80)
print(port > 100)
print(port < 1000)
print(port >= 443)
print(port <= 1024)
```

The operators:

| Operator | Meaning |
|---|---|
| `==` | Equal to |
| `!=` | Not equal to |
| `>` | Greater than |
| `<` | Less than |
| `>=` | Greater than or equal to |
| `<=` | Less than or equal to |

Remember the difference between `=` and `==`.

```python
port = 443
```

Assigns a value.

```python
port == 443
```

Checks whether the value is equal to `443`.

Mixing these up is a common beginner mistake.

## Logical operators

Logical operators combine conditions.

Python has three main logical operators:

- `and`
- `or`
- `not`

Example:

```python
port = 443
is_open = True

if port == 443 and is_open:
    print("Open HTTPS port found")
```

Both conditions must be true when using `and`.

With `or`, at least one condition must be true:

```python
port = 80

if port == 80 or port == 443:
    print("Common web service port")
```

With `not`, you reverse a boolean condition:

```python
is_blocked = False

if not is_blocked:
    print("Connection is allowed")
```

These operators become important when analysing network responses or checking multiple conditions in a security tool.

## Membership operators

The `in` operator checks whether an item exists inside a collection.

```python
ports = [22, 80, 443, 8080]

if 443 in ports:
    print("HTTPS port is in the list")
```

You can also use `not in`:

```python
blocked_ports = [23, 135, 139, 445]

if 443 not in blocked_ports:
    print("Port is not in the blocked list")
```

## Identity operators

Python also has `is` and `is not`.

These check whether two references point to the same object, not whether their values are equal.

Use `==` when comparing values.

Use `is` when checking identity, particularly when checking against `None`.

```python
result = None

if result is None:
    print("No result received")
```

This distinction matters when writing reliable Python code.

---

# 4. If, Elif and Else: Making Decisions

Now we can start writing programs that make decisions.

An `if` statement runs code when a condition evaluates to `True`.

```python
port = 443

if port == 443:
    print("HTTPS detected")
```

The program checks whether `port` equals `443`.

Since the condition is true, the message is printed.

## Else

What happens when the condition is false?

That's where `else` comes in.

```python
port = 80

if port == 443:
    print("HTTPS detected")
else:
    print("Different port detected")
```

Output:

```text
Different port detected
```

The `else` block runs when the `if` condition is false.

## Elif

You can test multiple conditions using `elif`.

```python
port = 80

if port == 22:
    print("SSH")
elif port == 80:
    print("HTTP")
elif port == 443:
    print("HTTPS")
else:
    print("Unknown service")
```

Output:

```text
HTTP
```

Python evaluates the conditions from top to bottom. When one condition matches, its block runs and the remaining branches are skipped.

## Using multiple conditions

You can combine logical operators with conditions.

```python
target = "192.168.1.10"
port = 443
is_authorised = True

if target == "192.168.1.10" and port == 443 and is_authorised:
    print("Test permitted")
else:
    print("Test not permitted")
```

You can use parentheses to make complex conditions easier to read.

```python
port = 443
is_open = True
is_blocked = False

if (port == 443 or port == 80) and is_open and not is_blocked:
    print("Web service available")
```

## User input with conditions

Let's build a small program that checks whether a port number falls within the valid TCP/UDP port range.

```python
port = int(input("Enter a port number: "))

if port < 1:
    print("Invalid port")
elif port > 65535:
    print("Invalid port")
else:
    print(f"Port {port} is within the valid range")
```

Test it with:

```text
443
```

Then try:

```text
70000
```

The program responds differently depending on the value.

This is the foundation of input validation.

When building security tools, never assume user input is valid. Validate it before passing it to other functions.

---

# 5. Loops: Repeating Operations

A loop allows you to execute code repeatedly.

This is important for security automation.

Imagine you have 100 ports to check. You don't want to write a separate block of code for every port.

You write a loop.

Python has two main loop types:

- `for`
- `while`

## For loops

A `for` loop iterates over a sequence of values.

```python
ports = [22, 80, 443, 8080]

for port in ports:
    print(port)
```

Output:

```text
22
80
443
8080
```

Python takes each item from the list and assigns it to `port` before executing the loop body.

Let's make the example more useful:

```python
ports = [22, 80, 443, 8080]

for port in ports:
    print(f"Checking port {port}")
```

Output:

```text
Checking port 22
Checking port 80
Checking port 443
Checking port 8080
```

This same approach will be used when we build our port scanner.

## The range function

`range()` generates a sequence of integers.

```python
for number in range(5):
    print(number)
```

Output:

```text
0
1
2
3
4
```

Notice that `range(5)` starts at zero and stops before five.

You can set a starting value:

```python
for number in range(1, 6):
    print(number)
```

Output:

```text
1
2
3
4
5
```

You can also set a step:

```python
for port in range(20, 26):
    print(port)
```

This prints ports 20 through 25.

## While loops

A `while` loop runs as long as its condition remains true.

```python
count = 0

while count < 5:
    print(count)
    count += 1
```

Output:

```text
0
1
2
3
4
```

Let's examine this:

```python
count = 0
```

We initialise the counter.

```python
while count < 5:
```

Python checks whether the counter is less than five.

```python
count += 1
```

This increases the value by one.

Without that final line, the condition would remain true forever. You would create an infinite loop.

## Break and continue

`break` stops a loop.

```python
for port in range(1, 10):
    if port == 5:
        break

    print(port)
```

Output:

```text
1
2
3
4
```

`continue` skips the current iteration and moves to the next one.

```python
for port in range(1, 10):
    if port == 5:
        continue

    print(port)
```

Output:

```text
1
2
3
4
6
7
8
9
```

These are useful when processing large collections of results.

## Enumerate

Sometimes you need both an item's value and its position.

Use `enumerate()`.

```python
ports = [22, 80, 443]

for index, port in enumerate(ports):
    print(f"Index {index}: Port {port}")
```

Output:

```text
Index 0: Port 22
Index 1: Port 80
Index 2: Port 443
```

## Nested loops

A nested loop is a loop inside another loop.

```python
targets = ["192.168.1.10", "192.168.1.20"]
ports = [22, 80, 443]

for target in targets:
    for port in ports:
        print(f"Checking {target}:{port}")
```

This creates every target-and-port combination.

Nested loops are useful when processing structured data, but be aware that the amount of work can increase quickly as collections grow.

---

# 6. Lists, Tuples, Dictionaries and Sets

Security tools often need to store and process collections of information.

Python has several built-in data structures for this.

## Lists

A list stores multiple values in an ordered collection.

```python
ports = [22, 80, 443, 8080]

print(ports)
```

You can access individual items by index.

```python
print(ports[0])
print(ports[1])
print(ports[2])
```

Output:

```text
22
80
443
```

Python indexes start at zero.

You can also use negative indexes:

```python
print(ports[-1])
```

Output:

```text
8080
```

Negative indexing starts from the end.

### Adding items

Use `append()`:

```python
ports = [22, 80, 443]

ports.append(8080)

print(ports)
```

### Removing items

Use `remove()`:

```python
ports.remove(80)

print(ports)
```

You can also remove items by index:

```python
ports.pop(0)
```

### Changing items

```python
ports = [22, 80, 443]

ports[1] = 8080

print(ports)
```

Lists are mutable, meaning their contents can be changed after creation.

## List slicing

Slicing extracts part of a list.

```python
ports = [22, 80, 443, 8080, 8443]

print(ports[0:3])
```

Output:

```text
[22, 80, 443]
```

The first index is included. The ending index is excluded.

You can also use:

```python
print(ports[:3])
print(ports[2:])
print(ports[-2:])
```

Slicing works with strings too.

## Tuples

Tuples look like lists, but their contents cannot be changed after creation.

```python
target = ("192.168.1.10", 443)

print(target[0])
print(target[1])
```

Tuples are useful for storing grouped values that should remain fixed.

For example:

```python
service = ("SSH", 22, "TCP")
```

Trying to change an item will raise an error:

```python
service[1] = 2222
```

## Dictionaries

Dictionaries store information using key-value pairs.

They are extremely useful when building security tools.

```python
target = {
    "ip": "192.168.1.10",
    "port": 443,
    "protocol": "TCP",
    "status": "open"
}
```

Access information using its key:

```python
print(target["ip"])
print(target["port"])
print(target["status"])
```

Output:

```text
192.168.1.10
443
open
```

You can add new values:

```python
target["service"] = "HTTPS"
```

Change an existing value:

```python
target["status"] = "closed"
```

Remove a key:

```python
del target["protocol"]
```

### Using get()

There is a useful dictionary method called `get()`.

```python
target = {
    "ip": "192.168.1.10",
    "port": 443
}

print(target.get("service"))
```

This returns `None` rather than raising a `KeyError` when the key is missing.

You can provide a default:

```python
print(target.get("service", "Unknown"))
```

Output:

```text
Unknown
```

### Looping through dictionaries

```python
target = {
    "ip": "192.168.1.10",
    "port": 443,
    "status": "open"
}

for key, value in target.items():
    print(f"{key}: {value}")
```

This is useful when displaying scan results or generating reports.

## Sets

A set stores unique values.

```python
ports = {22, 80, 443, 443, 80}

print(ports)
```

Output:

```text
{80, 443, 22}
```

Duplicates are removed.

You can add values:

```python
ports.add(8080)
```

Remove values:

```python
ports.remove(80)
```

Use `discard()` when you don't want a missing item to raise a `KeyError`:

```python
ports.discard(9999)
```

Sets are useful when removing duplicate IP addresses, domains, file names or other collected values.

## List comprehensions

A list comprehension creates a list from an iterable.

Instead of writing:

```python
ports = [22, 80, 443, 8080]
web_ports = []

for port in ports:
    if port in [80, 443, 8080]:
        web_ports.append(port)

print(web_ports)
```

You can write:

```python
ports = [22, 80, 443, 8080]

web_ports = [port for port in ports if port in [80, 443, 8080]]

print(web_ports)
```

Output:

```text
[80, 443, 8080]
```

Comprehensions are useful, but don't force everything into one line. Readable code is easier to debug.

---

# 7. Working With Strings

Strings are everywhere in security research.

You'll use them to process terminal output, HTTP responses, network banners, logs, file contents, URLs and command output.

Let's cover the methods you'll use regularly.

## Changing case

```python
text = "Python For Ethical Hackers"

print(text.lower())
print(text.upper())
print(text.title())
```

Output:

```text
python for ethical hackers
PYTHON FOR ETHICAL HACKERS
Python For Ethical Hackers
```

This is useful when normalising text before comparing values.

For example:

```python
protocol = "HtTpS"

if protocol.lower() == "https":
    print("HTTPS selected")
```

## Removing whitespace

```python
text = "   security research   "

print(text.strip())
```

Output:

```text
security research
```

You can also use:

```python
text.lstrip()
text.rstrip()
```

These remove whitespace from the left and right sides respectively.

## Splitting strings

`split()` separates a string into a list.

```python
data = "192.168.1.10:443"

parts = data.split(":")

print(parts)
```

Output:

```text
['192.168.1.10', '443']
```

You can access each part:

```python
ip = parts[0]
port = int(parts[1])

print(ip)
print(port)
```

## Joining strings

`join()` combines strings from an iterable.

```python
ports = ["22", "80", "443"]

result = ",".join(ports)

print(result)
```

Output:

```text
22,80,443
```

## Checking string contents

```python
filename = "report.pdf"

print(filename.startswith("report"))
print(filename.endswith(".pdf"))
print(".pdf" in filename)
```

These methods are useful when filtering files or processing input.

## Replacing text

```python
url = "http://example.local"

secure_url = url.replace("http://", "https://")

print(secure_url)
```

Output:

```text
https://example.local
```

Be careful when replacing text inside security data. A replacement can change more than you intended. Validate the value and understand the format before modifying it.

## String slicing

```python
address = "192.168.1.10"

print(address[:3])
print(address[0:7])
print(address[-2:])
```

Slicing extracts sections of text.

You should not use string slicing as a substitute for proper IP address parsing. When working with IP addresses, use Python's `ipaddress` module. We'll cover that later.

---

# 8. Functions: Writing Reusable Code

Functions allow you to group instructions into reusable blocks.

Without functions, you end up repeating the same code throughout your program.

Let's create one.

```python
def greet():
    print("Welcome to Python")
```

The `def` keyword defines a function.

The function is named `greet`.

To execute it, call the function:

```python
greet()
```

Output:

```text
Welcome to Python
```

Defining a function doesn't run it. Calling it does.

## Parameters

Functions can receive information through parameters.

```python
def greet(name):
    print(f"Welcome, {name}")
```

Call it:

```python
greet("K3ysTr0K3R")
```

Output:

```text
Welcome, K3ysTr0K3R
```

Here, `name` is the parameter. `"K3ysTr0K3R"` is the argument passed to the function.

## Multiple parameters

```python
def scan_target(ip, port):
    print(f"Scanning {ip}:{port}")
```

Call:

```python
scan_target("192.168.1.10", 443)
```

Output:

```text
Scanning 192.168.1.10:443
```

## Return values

A function can return a value using `return`.

```python
def calculate_total(a, b):
    return a + b

result = calculate_total(10, 20)

print(result)
```

Output:

```text
30
```

This is different from using `print()`.

`print()` displays information.

`return` sends a value back to the code that called the function.

This distinction is important when building tools. You normally want functions to return results so other parts of your program can process them.

## Default parameters

You can define a default value.

```python
def connect_target(host, port=443):
    print(f"Connecting to {host}:{port}")
```

Call it:

```python
connect_target("192.168.1.10")
```

Output:

```text
Connecting to 192.168.1.10:443
```

Or override the default:

```python
connect_target("192.168.1.10", 8080)
```

## Keyword arguments

You can pass values using parameter names.

```python
def scan_target(ip, port, protocol):
    print(ip, port, protocol)

scan_target(
    ip="192.168.1.10",
    port=443,
    protocol="TCP"
)
```

This makes function calls easier to understand when several parameters are involved.

## A warning about mutable default values

Avoid using a list or dictionary as a default parameter when you intend to create a fresh collection for each call.

Don't write:

```python
def add_result(result, results=[]):
    results.append(result)
    return results
```

That list is reused between calls.

Write:

```python
def add_result(result, results=None):
    if results is None:
        results = []

    results.append(result)
    return results
```

This avoids shared mutable state.

## Type hints

Type hints describe the types a function expects and returns.

```python
def calculate_port(port: int) -> bool:
    return 1 <= port <= 65535
```

Here:

- `port: int` describes the expected input type.
- `-> bool` describes the return type.

Type hints help developers understand code and allow tools to detect some mistakes. Python does not enforce every type hint at runtime.

## Docstrings

A docstring documents what a function does.

```python
def validate_port(port: int) -> bool:
    """Return True when the port is within the valid range."""
    return 1 <= port <= 65535
```

You can inspect it:

```python
help(validate_port)
```

Docstrings are useful when a project grows and you start working with multiple modules.

## The main guard

You'll see this pattern in many Python projects:

```python
def main():
    print("Program started")

if __name__ == "__main__":
    main()
```

Python sets `__name__` to `"__main__"` when the file is executed directly.

The guard prevents the main program from automatically running when that file is imported as a module.

Use it when building standalone tools.

---

# 9. Error Handling: Keeping Your Scripts Under Control

Programs fail.

Files may be missing. Network connections may time out. User input may be malformed. A remote service might disconnect.

Python handles errors using exceptions.

Look at this:

```python
number = int(input("Enter a number: "))
print(number)
```

What happens when someone enters:

```text
hello
```

Python raises a `ValueError` and stops the program unless the exception is handled.

## Try and except

```python
try:
    number = int(input("Enter a number: "))
    print(number)

except ValueError:
    print("Invalid input. Enter a number.")
```

The code inside `try` is executed.

When a `ValueError` occurs, Python moves to the matching `except` block.

The program can then continue.

## Handling multiple exceptions

```python
try:
    port = int(input("Enter a port: "))

    result = 1000 / port

    print(result)

except ValueError:
    print("Port must be a number")

except ZeroDivisionError:
    print("Port cannot be zero")
```

Catch the exceptions you expect. Avoid catching every possible error without knowing what happened.

This is not helpful:

```python
try:
    # Program code
    pass

except:
    print("Something went wrong")
```

It hides the information you need to debug the program.

## Else and finally

Python also provides `else` and `finally`.

```python
try:
    number = int("123")

except ValueError:
    print("Conversion failed")

else:
    print(f"Conversion successful: {number}")

finally:
    print("Execution finished")
```

`else` runs when no exception occurs.

`finally` runs whether an exception occurs or not.

The `finally` block is useful for cleanup operations.

## Raising exceptions

You can raise your own exceptions.

```python
def validate_port(port):
    if not 1 <= port <= 65535:
        raise ValueError("Port must be between 1 and 65535")

    return True
```

Calling:

```python
validate_port(70000)
```

Raises a `ValueError`.

## A practical example

Let's validate a port entered by a user.

```python
def get_port():
    try:
        port = int(input("Enter a port: "))

        if not 1 <= port <= 65535:
            raise ValueError("Port outside valid range")

        return port

    except ValueError as error:
        print(f"Error: {error}")
        return None


port = get_port()

if port is not None:
    print(f"Selected port: {port}")
```

This is much better than allowing invalid data to move through your program unchecked.

---

# 10. Reading and Writing Files

Security research involves working with files constantly.

You might need to:

- Read a log file.
- Save scanner results.
- Process a wordlist.
- Analyse configuration files.
- Store collected information.
- Calculate file hashes.

Python has built-in file handling.

## Reading a file

Create a file:

```bash
echo "Python security research" > notes.txt
```

Read it:

```python
with open("notes.txt", "r", encoding="utf-8") as file:
    content = file.read()

print(content)
```

The `with` statement handles the file's lifecycle. When the block finishes, Python closes the file.

This is preferable to opening a file and hoping you remember to close it manually.

## Reading line by line

```python
with open("notes.txt", "r", encoding="utf-8") as file:
    for line in file:
        print(line.strip())
```

This is useful when processing large files. You don't have to load the entire file into memory.

## Writing a file

```python
with open("results.txt", "w", encoding="utf-8") as file:
    file.write("Scan complete\n")
    file.write("Port 443 open\n")
```

The `"w"` mode creates the file or replaces its existing contents.

Be careful. It will overwrite a file with the same name.

## Appending to a file

Use `"a"` when you want to add information without replacing the existing contents.

```python
with open("results.txt", "a", encoding="utf-8") as file:
    file.write("Port 8080 open\n")
```

## File modes

| Mode | Purpose |
|---|---|
| `r` | Read |
| `w` | Write, replacing existing content |
| `a` | Append |
| `x` | Create a new file, failing if it exists |
| `rb` | Read binary data |
| `wb` | Write binary data |

Binary mode is important when working with executable files, images, network data and file hashes.

## Using pathlib

Python includes `pathlib`, which gives you a cleaner way to work with file paths.

```python
from pathlib import Path

file_path = Path("notes.txt")

if file_path.exists():
    print("File exists")

    content = file_path.read_text(encoding="utf-8")
    print(content)

else:
    print("File not found")
```

You can inspect file information:

```python
print(file_path.name)
print(file_path.suffix)
print(file_path.parent)
```

And list files in a directory:

```python
directory = Path(".")

for file_path in directory.iterdir():
    if file_path.is_file():
        print(file_path.name)
```

`pathlib` is useful for building cross-platform tools without manually joining path strings.

---

# 11. Modules and Imports

Python modules allow you to reuse code written elsewhere.

A module is a Python file that can be imported into another program.

Python also includes a large standard library.

You've already used several built-in functions, but now we'll import modules.

## Importing a module

```python
import os

print(os.getcwd())
```

`os` provides functions for interacting with the operating system.

You can use:

```python
os.listdir(".")
os.getcwd()
os.name
```

Other useful modules include:

| Module | Purpose |
|---|---|
| `os` | Operating system interactions |
| `sys` | Python runtime information and arguments |
| `subprocess` | Running external programs |
| `socket` | Network communication |
| `ssl` | TLS-related functionality |
| `re` | Regular expressions |
| `hashlib` | Cryptographic hashing |
| `json` | JSON processing |
| `argparse` | Command-line argument parsing |
| `pathlib` | File system paths |
| `ipaddress` | IPv4 and IPv6 handling |
| `urllib` | URL and HTTP functionality |
| `threading` | Thread-based concurrency |
| `concurrent.futures` | Managing concurrent tasks |
| `logging` | Application logging |
| `collections` | Useful data structures |
| `csv` | CSV file processing |
| `datetime` | Date and time operations |

## Importing specific functions

Instead of importing an entire module, you can import a specific function.

```python
from pathlib import Path

file_path = Path("notes.txt")
```

You can also use an alias:

```python
import hashlib as hl

digest = hl.sha256(b"Hello").hexdigest()

print(digest)
```

Aliases are useful when they improve readability, but don't create unnecessary abbreviations throughout a project.

## Creating your own module

Create two files:

```text
project/
├── main.py
└── scanner_utils.py
```

Inside `scanner_utils.py`:

```python
def validate_port(port):
    return 1 <= port <= 65535


def format_target(ip, port):
    return f"{ip}:{port}"
```

Inside `main.py`:

```python
import scanner_utils

print(scanner_utils.validate_port(443))
print(scanner_utils.format_target("192.168.1.10", 443))
```

Run:

```bash
python3 main.py
```

Output:

```text
True
192.168.1.10:443
```

This is how you start separating a larger project into smaller pieces.

Your scanner doesn't need to contain every function in one file. You can keep validation, networking, reporting and configuration in their own modules.

---

# 12. Object-Oriented Programming

So far, we've worked with variables, functions and data structures.

Now let's look at classes and objects.

Object-oriented programming allows you to organise related data and behaviour into classes.

A class is a blueprint. An object is an instance created from that class.

Let's build one.

```python
class Target:
    def __init__(self, ip, port):
        self.ip = ip
        self.port = port

    def display(self):
        print(f"Target: {self.ip}:{self.port}")
```

Create an object:

```python
target = Target("192.168.1.10", 443)

target.display()
```

Output:

```text
Target: 192.168.1.10:443
```

Let's break down the code.

`class Target:` defines the class.

`__init__()` is an initialisation method. Python calls it when a new object is created.

`self` refers to the current object.

```python
self.ip = ip
self.port = port
```

These store the supplied values as attributes of the object.

`display()` is a method. A method is a function defined inside a class.

## Multiple objects

You can create multiple objects from the same class.

```python
target1 = Target("192.168.1.10", 443)
target2 = Target("192.168.1.20", 80)

target1.display()
target2.display()
```

Each object holds its own information.

## Dataclasses

Python also includes `dataclasses`, which can reduce repetitive code when your class mainly stores data.

```python
from dataclasses import dataclass


@dataclass
class ScanResult:
    host: str
    port: int
    status: str


result = ScanResult(
    host="192.168.1.10",
    port=443,
    status="open"
)

print(result)
```

Output:

```text
ScanResult(host='192.168.1.10', port=443, status='open')
```

Classes are useful when your tools start managing multiple targets, scan results, connections or findings.

You don't need to put every function inside a class. Use the structure that makes the code easier to maintain.

---

# 13. Regular Expressions: Searching and Extracting Data

Now we're getting into something you'll use heavily during security research.

Regular expressions, commonly called regex, allow you to search, match and extract patterns from text.

Think about a log file containing thousands of entries.

You might want to find:

- IP addresses.
- Email addresses.
- HTTP status codes.
- URLs.
- File paths.
- Failed authentication events.
- Requests to sensitive endpoints.
- Specific strings in application logs.

Searching manually takes time.

Regex lets you describe the pattern you're looking for.

Python includes the `re` module.

```python
import re
```

Let's start with the basics.

## Literal matching

```python
import re

text = "Python is useful for security research"

result = re.search("Python", text)

if result:
    print("Match found")
```

`re.search()` scans the string and returns a match object when it finds a match.

## Common regex characters

| Pattern | Meaning |
|---|---|
| `.` | Any character except newline by default |
| `\d` | Digit |
| `\D` | Non-digit |
| `\w` | Word character |
| `\W` | Non-word character |
| `\s` | Whitespace |
| `\S` | Non-whitespace |
| `^` | Start of string |
| `$` | End of string |
| `*` | Zero or more repetitions |
| `+` | One or more repetitions |
| `?` | Zero or one repetition |
| `{n}` | Exactly n repetitions |
| `{n,m}` | Between n and m repetitions |
| `[]` | Character class |
| `()` | Capture group |
| `|` | Alternative |

These are the characters you'll use constantly.

## Raw strings

When writing regex in Python, use raw strings.

```python
pattern = r"\d+"
```

The `r` prefix tells Python to treat backslashes as part of the string rather than interpreting them as string escape sequences.

This makes regex patterns easier to write and read.

## Finding numbers

```python
import re

text = "Ports detected: 22, 80, 443"

numbers = re.findall(r"\d+", text)

print(numbers)
```

Output:

```text
['22', '80', '443']
```

`findall()` returns every match in a list.

Notice that the matches are strings, not integers.

You can convert them:

```python
ports = [int(value) for value in numbers]

print(ports)
```

Output:

```text
[22, 80, 443]
```

## Character classes

Square brackets define a character class.

```python
pattern = r"[abc]"
```

This matches one character: `a`, `b` or `c`.

You can define ranges:

```python
r"[0-9]"
r"[a-z]"
r"[A-Z]"
r"[a-zA-Z]"
```

Match a sequence of digits:

```python
re.findall(r"[0-9]+", "ID: 12345")
```

Output:

```text
['12345']
```

You can also exclude characters with `^` inside a character class:

```python
r"[^0-9]"
```

This matches characters that are not digits.

## Quantifiers

Quantifiers determine how many times a pattern can repeat.

```python
r"\d+"       # One or more digits
r"\d*"       # Zero or more digits
r"\d?"       # Zero or one digit
r"\d{4}"     # Exactly four digits
r"\d{2,4}"   # Between two and four digits
```

Example:

```python
text = "IDs: 12, 123, 1234, 12345"

matches = re.findall(r"\d{2,4}", text)

print(matches)
```

## Anchors

Anchors define where a match must occur.

`^` matches the beginning.

`$` matches the end.

```python
text = "admin"

if re.fullmatch(r"[a-z]+", text):
    print("Valid lowercase string")
```

`fullmatch()` requires the entire string to match the pattern.

This is often useful for validation.

## Capture groups

Parentheses allow you to capture specific sections of a match.

```python
import re

text = "Server: 192.168.1.10 Port: 443"

pattern = r"Server: (\S+) Port: (\d+)"

match = re.search(pattern, text)

if match:
    ip = match.group(1)
    port = match.group(2)

    print(ip)
    print(port)
```

Output:

```text
192.168.1.10
443
```

You can also use named groups.

```python
pattern = r"Server: (?P<ip>\S+) Port: (?P<port>\d+)"

match = re.search(pattern, text)

if match:
    print(match.group("ip"))
    print(match.group("port"))
```

Named groups are easier to understand when dealing with complex patterns.

## Greedy and lazy matching

Regex quantifiers are greedy by default. They attempt to consume as much text as possible.

Consider:

```python
text = "<tag>first</tag><tag>second</tag>"

print(re.findall(r"<tag>.*</tag>", text))
```

The greedy `.*` can consume the text between the first opening tag and the last closing tag.

To make the match lazy, add `?`:

```python
print(re.findall(r"<tag>.*?</tag>", text))
```

Now it matches the shortest sections that satisfy the pattern.

This distinction becomes important when parsing structured text.

Regex is useful for extracting patterns. It isn't a replacement for a proper HTML, XML or JSON parser.

## Finditer

`finditer()` returns match objects rather than a list of matched strings.

```python
text = "Ports: 22, 80, 443"

for match in re.finditer(r"\d+", text):
    print(match.group())
    print(match.start())
    print(match.end())
```

This gives you the matched value and its position inside the original string.

Useful when you need to report where something was found.

## Substitution

`re.sub()` replaces matched text.

```python
text = "User: admin IP: 192.168.1.10"

result = re.sub(r"\d+\.\d+\.\d+\.\d+", "[IP REDACTED]", text)

print(result)
```

Output:

```text
User: admin IP: [IP REDACTED]
```

This can help remove sensitive values from logs before sharing them.

For stronger IP handling, parse the value with `ipaddress` rather than relying on that regex as a validator.

## Compiling patterns

When a pattern will be reused, compile it.

```python
import re

pattern = re.compile(r"\d{3}")

text = "200 404 500"

matches = pattern.findall(text)

print(matches)
```

You can also use flags:

```python
pattern = re.compile(r"error", re.IGNORECASE)

print(pattern.findall("ERROR error Error"))
```

## Regex flags

| Flag | Purpose |
|---|---|
| `re.IGNORECASE` | Case-insensitive matching |
| `re.MULTILINE` | Changes how `^` and `$` behave across lines |
| `re.DOTALL` | Allows `.` to match newline characters |
| `re.VERBOSE` | Allows whitespace and comments in a regex pattern |

## Regex for security research

Here are a few patterns worth understanding.

Match a basic email-shaped string:

```python
r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
```

This is useful for finding possible email addresses in text. It is not a complete email validation system.

Match a URL starting with HTTP or HTTPS:

```python
r"https?://\S+"
```

Match a common HTTP status code:

```python
r"\b[1-5]\d{2}\b"
```

Match a Linux-style absolute path:

```python
r"/(?:[A-Za-z0-9._-]+/)*[A-Za-z0-9._-]+"
```

These are starting points. Real-world data contains edge cases. Test your patterns against known examples before using them in research.

One important point: don't try to validate every possible IP address with one complicated regex. Python already has a module for that.

```python
import ipaddress

address = ipaddress.ip_address("192.168.1.10")

print(address)
print(address.version)
print(address.is_private)
```

Use the correct library when the data has a defined format.

---

# 14. Build a Log Analyser With Regex

We've covered variables, strings, loops, dictionaries, functions, files, exceptions and regular expressions.

Now let's put them together.

We're going to build a log analyser that reads a file and identifies repeated failed login responses.

Create:

```bash
nano log_analyser.py
```

Add:

```python
import argparse
import ipaddress
import re

from collections import Counter
from pathlib import Path


LOG_PATTERN = re.compile(
    r"^(?P<timestamp>\S+)\s+"
    r"src=(?P<ip>\S+)\s+"
    r"method=(?P<method>[A-Z]+)\s+"
    r"path=(?P<path>\S+)\s+"
    r"status=(?P<status>\d{3})$"
)


def analyse_log(file_path, threshold):
    failed_logins = Counter()
    status_codes = Counter()
    malformed_lines = 0
    total_lines = 0

    try:
        with file_path.open(
            "r",
            encoding="utf-8",
            errors="replace"
        ) as file:

            for line in file:
                total_lines += 1

                line = line.strip()

                match = LOG_PATTERN.fullmatch(line)

                if not match:
                    malformed_lines += 1
                    continue

                data = match.groupdict()

                try:
                    ipaddress.ip_address(data["ip"])
                except ValueError:
                    malformed_lines += 1
                    continue

                status = int(data["status"])

                status_codes[status] += 1

                if data["path"] == "/login" and status in (401, 403):
                    failed_logins[data["ip"]] += 1

    except OSError as error:
        print(f"File error: {error}")
        return

    print("\nLog Analysis Results")
    print("--------------------")

    print(f"Total lines: {total_lines}")
    print(f"Malformed lines: {malformed_lines}")

    print("\nHTTP Status Codes")

    for status, count in status_codes.most_common():
        print(f"{status}: {count}")

    print("\nFailed Login Responses")

    if not failed_logins:
        print("No matching failed login responses found")

    for ip, count in failed_logins.most_common():
        print(f"{ip}: {count}")

        if count >= threshold:
            print(f"  [!] Repeated failures: {ip}")


def main():
    parser = argparse.ArgumentParser(
        description="Analyse security log entries"
    )

    parser.add_argument(
        "logfile",
        help="Path to the log file",
        type=Path
    )

    parser.add_argument(
        "--threshold",
        type=int,
        default=5,
        help="Number of failed login responses to flag"
    )

    args = parser.parse_args()

    if args.threshold < 1:
        parser.error("Threshold must be greater than zero")

    analyse_log(args.logfile, args.threshold)


if __name__ == "__main__":
    main()
```

Let's understand what we've built.

### The regex pattern

```python
LOG_PATTERN = re.compile(...)
```

This pattern expects each line to contain:

```text
timestamp src=IP method=METHOD path=PATH status=STATUS
```

We used named capture groups:

```python
(?P<timestamp>\S+)
(?P<ip>\S+)
(?P<method>[A-Z]+)
(?P<path>\S+)
(?P<status>\d{3})
```

Each group extracts one field.

### Counter

```python
from collections import Counter
```

`Counter` counts how many times a value appears.

We use it to track failed login responses and HTTP status codes.

### File handling

```python
with file_path.open(...) as file:
```

This opens the log file for reading.

The loop processes one line at a time.

### IP validation

```python
ipaddress.ip_address(data["ip"])
```

This checks whether the extracted IP address has a valid IPv4 or IPv6 representation.

Malformed entries are counted rather than crashing the program.

### Threshold

The program flags an IP when its failed login response count reaches the selected threshold.

This is a signal for investigation, not proof of malicious activity. Repeated failures can have legitimate causes too.

## Create a test log

Create:

```bash
nano sample.log
```

Add:

```text
2026-12-09T01:12:03Z src=192.0.2.10 method=POST path=/login status=401
2026-12-09T01:12:07Z src=192.0.2.10 method=POST path=/login status=401
2026-12-09T01:12:09Z src=192.0.2.10 method=POST path=/login status=403
2026-12-09T01:12:12Z src=192.0.2.20 method=GET path=/ status=200
2026-12-09T01:12:15Z src=192.0.2.10 method=POST path=/login status=401
2026-12-09T01:12:19Z src=192.0.2.10 method=POST path=/login status=401
2026-12-09T01:12:23Z src=192.0.2.10 method=POST path=/login status=401
```

Run:

```bash
python3 log_analyser.py sample.log
```

You can change the threshold:

```bash
python3 log_analyser.py sample.log --threshold 3
```

You've now built a working log analysis tool.

This is the kind of work Python is good at. You're processing information, extracting values, identifying patterns and turning raw data into something useful.

---

# 15. Working With JSON

JSON is a data format used by APIs, web applications and many security tools.

You'll encounter it when communicating with services, collecting API responses or storing structured results.

Python includes the `json` module.

```python
import json

data = {
    "ip": "192.168.1.10",
    "port": 443,
    "status": "open"
}
```

Convert Python data into JSON:

```python
json_data = json.dumps(data, indent=4)

print(json_data)
```

Output:

```json
{
    "ip": "192.168.1.10",
    "port": 443,
    "status": "open"
}
```

The result is a string.

To convert JSON text back into Python data:

```python
parsed = json.loads(json_data)

print(parsed["ip"])
```

## Saving JSON to a file

```python
import json

results = {
    "target": "192.168.1.10",
    "open_ports": [22, 80, 443],
    "services": {
        "22": "SSH",
        "80": "HTTP",
        "443": "HTTPS"
    }
}

with open("scan_results.json", "w", encoding="utf-8") as file:
    json.dump(results, file, indent=4)
```

Read it:

```python
with open("scan_results.json", "r", encoding="utf-8") as file:
    data = json.load(file)

print(data["open_ports"])
```

JSON is useful when you want your tools to produce data that other scripts can read.

---

# 16. Command-Line Arguments With argparse

So far, many of our scripts use `input()`.

That works, but security tools normally accept command-line arguments.

For example:

```bash
python3 scanner.py 127.0.0.1 --ports 22,80,443
```

Python includes `argparse` for this.

Create:

```bash
nano arguments.py
```

Add:

```python
import argparse


parser = argparse.ArgumentParser(
    description="Python security tool"
)

parser.add_argument(
    "target",
    help="Target IP address or hostname"
)

parser.add_argument(
    "--port",
    type=int,
    default=443,
    help="Target port"
)

parser.add_argument(
    "--verbose",
    action="store_true",
    help="Display additional information"
)

args = parser.parse_args()

print(f"Target: {args.target}")
print(f"Port: {args.port}")

if args.verbose:
    print("Verbose mode enabled")
```

Run:

```bash
python3 arguments.py 192.168.1.10
```

Output:

```text
Target: 192.168.1.10
Port: 443
```

Specify a port:

```bash
python3 arguments.py 192.168.1.10 --port 8080
```

Enable verbose mode:

```bash
python3 arguments.py 192.168.1.10 --port 8080 --verbose
```

`argparse` automatically provides help:

```bash
python3 arguments.py --help
```

You'll use this in almost every standalone tool you build.

It makes scripts easier to automate and use from the terminal.

---

# 17. Working With the Operating System

Python can interact with the operating system.

This is useful when collecting system information, processing files, checking processes or automating administrative tasks.

Let's start with `platform`.

```python
import platform

print(platform.system())
print(platform.release())
print(platform.machine())
print(platform.version())
```

This retrieves information about the system running Python.

## Environment variables

Environment variables store configuration information outside your Python source code.

Use `os`:

```python
import os

username = os.getenv("USER")

print(username)
```

On Linux, `USER` normally contains the current username.

You can check whether a variable exists:

```python
home = os.getenv("HOME")

if home:
    print(home)
else:
    print("HOME variable not found")
```

Do not print sensitive environment variables into logs or reports. They may contain tokens, keys or other credentials.

## Running external programs

Python can execute external programs using `subprocess`.

```python
import subprocess

result = subprocess.run(
    ["id"],
    capture_output=True,
    text=True,
    check=True,
    timeout=5
)

print(result.stdout)
```

The command runs, and Python captures the output.

You can also inspect:

```python
print(result.returncode)
print(result.stdout)
print(result.stderr)
```

`returncode` indicates whether the command completed successfully. Conventionally, zero means success.

### Important: Avoid unsafe shell execution

You may encounter code like this:

```python
subprocess.run("some command " + user_input, shell=True)
```

This is dangerous when untrusted input can reach the shell.

An attacker may be able to inject additional shell instructions.

Prefer argument lists:

```python
subprocess.run(
    ["some-program", user_input],
    shell=False
)
```

Even with `shell=False`, validate inputs and control which executable and arguments your program accepts.

Never pass untrusted data into a shell command and assume it is safe.

---

# 18. Cryptographic Hashing With hashlib

Hashing is useful in malware analysis, file integrity monitoring, evidence collection and incident response.

A cryptographic hash function takes input data and produces a fixed-length digest.

Python includes `hashlib`.

Common algorithms include:

- SHA-256
- SHA-384
- SHA-512
- SHA-3

MD5 and SHA-1 are available for legacy compatibility, but they should not be selected for new security-sensitive integrity work.

## Hashing a string

```python
import hashlib

data = b"Hello Python"

digest = hashlib.sha256(data).hexdigest()

print(digest)
```

The `b` prefix creates a bytes object.

Hash functions process bytes, not ordinary text strings.

## Hashing a file

Create:

```bash
nano file_hash.py
```

Add:

```python
import argparse
import hashlib

from pathlib import Path


def calculate_sha256(file_path):
    hasher = hashlib.sha256()

    with file_path.open("rb") as file:
        for chunk in iter(lambda: file.read(65536), b""):
            hasher.update(chunk)

    return hasher.hexdigest()


def main():
    parser = argparse.ArgumentParser(
        description="Calculate a file's SHA-256 hash"
    )

    parser.add_argument(
        "file",
        type=Path,
        help="File to hash"
    )

    args = parser.parse_args()

    try:
        digest = calculate_sha256(args.file)

    except OSError as error:
        parser.error(str(error))

    print(f"File: {args.file}")
    print(f"SHA-256: {digest}")


if __name__ == "__main__":
    main()
```

Run:

```bash
python3 file_hash.py sample.log
```

Why read the file in chunks?

A large file can consume a lot of memory if loaded all at once.

This code reads 65,536 bytes at a time and updates the hash incrementally.

The resulting digest is the SHA-256 hash of the complete file.

## Comparing hashes

You can compare two hash strings:

```python
import hmac

expected = "expected_hash_here"
received = "received_hash_here"

if hmac.compare_digest(expected, received):
    print("Hashes match")
else:
    print("Hashes do not match")
```

`compare_digest()` provides a comparison designed to avoid timing differences leaking information about matching prefixes.

When verifying a file, remember that the expected hash must come from a trusted source. A hash stored beside a file that an attacker can replace does not provide strong assurance on its own.

---

# 19. DNS Lookups With Python

DNS translates domain names into IP addresses.

For example:

```text
example.com → IP address
```

You can perform DNS lookups with Python's `socket` module.

Create:

```bash
nano dns_lookup.py
```

Add:

```python
import argparse
import socket


def resolve_host(host):
    try:
        results = socket.getaddrinfo(
            host,
            None,
            type=socket.SOCK_STREAM
        )

        addresses = set()

        for family, _, _, _, sockaddr in results:
            ip = sockaddr[0]

            if family == socket.AF_INET:
                version = "IPv4"
            elif family == socket.AF_INET6:
                version = "IPv6"
            else:
                version = "Other"

            addresses.add((version, ip))

        return sorted(addresses)

    except socket.gaierror as error:
        print(f"DNS lookup failed: {error}")
        return []


def main():
    parser = argparse.ArgumentParser(
        description="Resolve a hostname"
    )

    parser.add_argument(
        "host",
        help="Hostname to resolve"
    )

    args = parser.parse_args()

    results = resolve_host(args.host)

    if not results:
        return

    print(f"\nDNS Results for {args.host}")

    for version, address in results:
        print(f"{version}: {address}")


if __name__ == "__main__":
    main()
```

Run:

```bash
python3 dns_lookup.py example.com
```

The script uses:

```python
socket.getaddrinfo()
```

This can return IPv4 and IPv6 information.

We also use a set:

```python
addresses = set()
```

This prevents duplicate results from being printed.

DNS lookups are a useful starting point for building reconnaissance tools.

---

# 20. Network Programming: Understanding Sockets

Now we're getting into networking.

A socket is an endpoint used for communication between programs.

Python's `socket` module lets you create network connections and communicate using protocols such as TCP and UDP.

Before building a scanner, understand how a TCP connection works from Python.

## Creating a TCP server

We're going to create a local server that listens on your own machine.

Create:

```bash
nano server.py
```

Add:

```python
import socket


HOST = "127.0.0.1"
PORT = 9000


with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server:

    server.setsockopt(
        socket.SOL_SOCKET,
        socket.SO_REUSEADDR,
        1
    )

    server.bind((HOST, PORT))

    server.listen(1)

    print(f"Listening on {HOST}:{PORT}")

    connection, address = server.accept()

    with connection:
        print(f"Connection from {address}")

        data = connection.recv(1024)

        print(f"Received: {data.decode('utf-8', errors='replace')}")

        connection.sendall(b"Message received\n")
```

Run:

```bash
python3 server.py
```

The server listens on:

```text
127.0.0.1:9000
```

The address `127.0.0.1` is the loopback address. Connections to it stay on your own machine.

Let's understand the code.

### socket.socket()

```python
socket.socket(socket.AF_INET, socket.SOCK_STREAM)
```

Creates a TCP socket using IPv4.

`AF_INET` specifies IPv4.

`SOCK_STREAM` specifies a stream socket, normally used for TCP.

### bind()

```python
server.bind((HOST, PORT))
```

Assigns the address and port the server will listen on.

### listen()

```python
server.listen(1)
```

Places the socket into listening mode.

### accept()

```python
connection, address = server.accept()
```

Waits for a client to connect.

The call returns a connection socket and the client's address.

### recv()

```python
data = connection.recv(1024)
```

Receives up to 1024 bytes.

Network communication works with bytes. We use `decode()` to convert the received bytes into text.

### sendall()

```python
connection.sendall(b"Message received\n")
```

Sends a response to the client.

## Creating a TCP client

Keep the server running.

Open another terminal and create:

```bash
nano client.py
```

Add:

```python
import socket


HOST = "127.0.0.1"
PORT = 9000


with socket.create_connection(
    (HOST, PORT),
    timeout=5
) as client:

    client.sendall(b"Hello from the client")

    response = client.recv(1024)

    print(response.decode("utf-8", errors="replace"))
```

Run:

```bash
python3 client.py
```

Output:

```text
Message received
```

Look at your server terminal.

You should see the client's connection and the received message.

You've now written a TCP server and client.

This is an important foundation. Service discovery, banner collection, custom network protocols and many security tools rely on socket communication.

---

# 21. Build a TCP Port Scanner

Now let's put our networking knowledge to work.

A TCP port scanner checks whether a TCP connection can be established to selected ports on a target.

A successful connection generally indicates that the port is accepting TCP connections at that moment.

A failed connection does not always mean the port is closed. Firewalls, routing problems and timeouts can affect the result.

We're going to build a scanner that tests one explicitly supplied host and a selected set of ports.

Use it against your own lab or an authorised target.

Create:

```bash
nano port_scanner.py
```

Add:

```python
import argparse
import socket


def parse_ports(value):
    ports = set()

    try:
        for item in value.split(","):
            item = item.strip()

            if not item:
                continue

            if "-" in item:
                start_text, end_text = item.split("-", 1)

                start = int(start_text)
                end = int(end_text)

                if start > end:
                    raise ValueError("Port range is reversed")

                ports.update(range(start, end + 1))

            else:
                ports.add(int(item))

    except ValueError as error:
        raise argparse.ArgumentTypeError(
            f"Invalid port specification: {error}"
        )

    if not ports:
        raise argparse.ArgumentTypeError(
            "At least one port is required"
        )

    if any(port < 1 or port > 65535 for port in ports):
        raise argparse.ArgumentTypeError(
            "Ports must be between 1 and 65535"
        )

    return sorted(ports)


def scan_port(family, socktype, protocol, base_address, port, timeout):
    address = list(base_address)
    address[1] = port

    try:
        with socket.socket(
            family,
            socktype,
            protocol
        ) as sock:

            sock.settimeout(timeout)

            result = sock.connect_ex(tuple(address))

            return result == 0

    except OSError:
        return False


def main():
    parser = argparse.ArgumentParser(
        description="TCP port scanner for authorised testing"
    )

    parser.add_argument(
        "target",
        help="Target hostname or IP address"
    )

    parser.add_argument(
        "--ports",
        type=parse_ports,
        default=parse_ports("22,80,443,8080"),
        help="Ports such as 22,80,443 or a range such as 1-100"
    )

    parser.add_argument(
        "--timeout",
        type=float,
        default=1.0,
        help="Connection timeout in seconds"
    )

    args = parser.parse_args()

    if args.timeout <= 0:
        parser.error("Timeout must be greater than zero")

    try:
        results = socket.getaddrinfo(
            args.target,
            None,
            type=socket.SOCK_STREAM
        )

    except socket.gaierror as error:
        parser.error(f"Unable to resolve target: {error}")

    family, socktype, protocol, _, base_address = results[0]

    print(f"\nTarget: {args.target}")
    print(f"Resolved address: {base_address[0]}")
    print(f"Ports: {len(args.ports)}")
    print("------------------------------")

    open_ports = []

    for port in args.ports:

        is_open = scan_port(
            family,
            socktype,
            protocol,
            base_address,
            port,
            args.timeout
        )

        if is_open:
            open_ports.append(port)
            print(f"[OPEN] {port}")

    print("------------------------------")
    print(f"Open ports found: {len(open_ports)}")


if __name__ == "__main__":
    main()
```

## Understanding the scanner

This program brings together several concepts we've already covered.

### argparse

The tool accepts a target and optional arguments.

```bash
python3 port_scanner.py 127.0.0.1
```

You can choose ports:

```bash
python3 port_scanner.py 127.0.0.1 --ports 22,80,443,8080
```

Or specify a range:

```bash
python3 port_scanner.py 127.0.0.1 --ports 1-100
```

### parse_ports()

This function takes the port specification and converts it into a sorted list of integers.

For example:

```text
22,80,443
```

Becomes:

```python
[22, 80, 443]
```

A range:

```text
1-5
```

Becomes:

```python
[1, 2, 3, 4, 5]
```

The function also rejects values outside the permitted port range.

### getaddrinfo()

```python
socket.getaddrinfo()
```

Resolves a hostname and provides the socket information required to connect.

### connect_ex()

```python
result = sock.connect_ex(tuple(address))
```

Attempts to establish a connection.

When the connection succeeds, the result is zero.

### Timeout

```python
sock.settimeout(timeout)
```

Prevents a connection attempt from waiting indefinitely.

## Testing your scanner

Start your local TCP server from the earlier section:

```bash
python3 server.py
```

In another terminal:

```bash
python3 port_scanner.py 127.0.0.1 --ports 9000
```

Expected output:

```text
Target: 127.0.0.1
Resolved address: 127.0.0.1
Ports: 1
------------------------------
[OPEN] 9000
------------------------------
Open ports found: 1
```

Stop the server and run the scan again.

The connection should no longer succeed.

That's the scanner working against a controlled target.

A few limitations to understand:

- It tests TCP connections, not UDP services.
- It doesn't identify every service running on a port.
- A timeout is not proof that a port is closed.
- It tests one resolved address, not every address returned by DNS.
- It doesn't perform stealth scanning or firewall evasion.

The purpose is to understand socket connections and build a scanner you can inspect and extend.

---

# 22. Banner Grabbing: Identifying Network Services

Finding an open port is the beginning.

The next question is: what service is running behind it?

Banner grabbing attempts to retrieve information exposed by a network service.

A service may disclose:

- Software name.
- Product version.
- Protocol information.
- Server identification.
- Connection messages.

Not every service provides a banner, and some return information only after receiving a correctly formatted request.

Let's build a small HTTP banner grabber for your local lab.

Create:

```bash
nano http_banner.py
```

Add:

```python
import argparse
import socket


def grab_banner(host, port, timeout):
    request = (
        f"HEAD / HTTP/1.0\r\n"
        f"Host: {host}\r\n"
        f"Connection: close\r\n\r\n"
    ).encode("ascii")

    try:
        with socket.create_connection(
            (host, port),
            timeout=timeout
        ) as connection:

            connection.settimeout(timeout)
            connection.sendall(request)

            response = connection.recv(4096)

            return response.decode(
                "utf-8",
                errors="replace"
            )

    except OSError as error:
        return f"Connection failed: {error}"


def main():
    parser = argparse.ArgumentParser(
        description="Retrieve an HTTP service response"
    )

    parser.add_argument("host")
    parser.add_argument("port", type=int)

    parser.add_argument(
        "--timeout",
        type=float,
        default=3.0
    )

    args = parser.parse_args()

    if not 1 <= args.port <= 65535:
        parser.error("Invalid port")

    if args.timeout <= 0:
        parser.error("Timeout must be greater than zero")

    if "\r" in args.host or "\n" in args.host:
        parser.error("Invalid hostname")

    response = grab_banner(
        args.host,
        args.port,
        args.timeout
    )

    print(response)


if __name__ == "__main__":
    main()
```

Start a local HTTP server:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then run:

```bash
python3 http_banner.py 127.0.0.1 8000
```

You should receive an HTTP response containing a status line and headers.

Look at this request:

```python
request = (
    f"HEAD / HTTP/1.0\r\n"
    f"Host: {host}\r\n"
    f"Connection: close\r\n\r\n"
).encode("ascii")
```

We're constructing an HTTP request.

`HEAD` asks the server for response headers without requesting the response body.

`\r\n` separates HTTP header lines.

The empty line at the end signals the end of the request headers.

This is an example of why understanding networking matters. We aren't relying on a large external library to hide what's happening. We're constructing a request, sending it through a socket and reading the response.

A limitation: this example retrieves the first 4096 bytes. It is a teaching tool, not a complete HTTP client. It also sends plain HTTP, so don't use it to inspect HTTPS services without implementing TLS.

---

# 23. Inspecting HTTP Security Headers

Now let's build something useful during a web security assessment.

HTTP response headers provide information about how a web server and browser should handle a response.

Some headers help enforce browser-side security controls.

We're going to build a script that checks for several security-related headers.

Create:

```bash
nano http_headers.py
```

Add:

```python
import argparse
import urllib.error
import urllib.parse
import urllib.request


SECURITY_HEADERS = [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Content-Type-Options",
    "Referrer-Policy",
    "Permissions-Policy"
]


def inspect_headers(url):
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "PythonSecurityResearch/1.0"
        }
    )

    try:
        with urllib.request.urlopen(
            request,
            timeout=5
        ) as response:

            status = response.status
            headers = response.headers

    except urllib.error.HTTPError as error:
        status = error.code
        headers = error.headers

    except urllib.error.URLError as error:
        print(f"Request failed: {error.reason}")
        return

    print(f"\nURL: {url}")
    print(f"HTTP Status: {status}")

    print("\nSecurity Headers")
    print("----------------")

    for header in SECURITY_HEADERS:
        value = headers.get(header)

        if value:
            print(f"[PRESENT] {header}: {value}")
        else:
            print(f"[MISSING] {header}")

    scheme = urllib.parse.urlparse(url).scheme

    if scheme == "https":
        if headers.get("Strict-Transport-Security"):
            print("\nHSTS header found")
    else:
        print("\nHSTS assessment requires an HTTPS response")


def main():
    parser = argparse.ArgumentParser(
        description="Inspect HTTP security headers"
    )

    parser.add_argument(
        "url",
        help="HTTP or HTTPS URL"
    )

    args = parser.parse_args()

    parsed = urllib.parse.urlparse(args.url)

    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        parser.error("Provide a valid HTTP or HTTPS URL")

    inspect_headers(args.url)


if __name__ == "__main__":
    main()
```

Run it against a web application you own or are authorised to assess:

```bash
python3 http_headers.py http://127.0.0.1:8000
```

The output reports which selected headers are present.

## What are these headers?

**Strict-Transport-Security**

Tells browsers to use HTTPS for future requests to a site, subject to the policy's scope and browser behaviour.

**Content-Security-Policy**

Defines which sources of content a browser is allowed to load and can help reduce the impact of certain injection attacks.

**X-Content-Type-Options**

The `nosniff` value prevents certain MIME-type sniffing behaviours.

**Referrer-Policy**

Controls how much referrer information is sent with requests.

**Permissions-Policy**

Controls access to selected browser features.

A missing header is not automatically a vulnerability. Its importance depends on the application, its deployment and its security requirements.

The tool gives you information to investigate. It doesn't replace a full web security assessment.

---

# 24. Working With Regular Expressions in Security Research

We've already covered regex syntax. Let's take it further and look at how it can be used in a real research workflow.

One common task is searching collected text for interesting indicators.

Imagine you have a directory containing application logs.

You want to identify:

- IP addresses.
- Possible email addresses.
- HTTP URLs.
- Suspicious file paths.
- Error messages.
- References to sensitive endpoints.

You can build a reusable pattern collection.

```python
import re


PATTERNS = {
    "email": re.compile(
        r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
    ),

    "url": re.compile(
        r"https?://[^\s\"'<>]+",
        re.IGNORECASE
    ),

    "http_status": re.compile(
        r"\b[1-5]\d{2}\b"
    ),

    "linux_path": re.compile(
        r"/(?:[A-Za-z0-9._-]+/)*[A-Za-z0-9._-]+"
    ),

    "error": re.compile(
        r"error|exception|traceback",
        re.IGNORECASE
    )
}


text = """
Request failed with HTTP 500.
Contact support@example.com.
Reference: https://example.com/login
File: /var/log/auth.log
Traceback detected.
"""


for name, pattern in PATTERNS.items():

    matches = pattern.findall(text)

    if matches:
        print(f"\n{name.upper()}")

        for match in matches:
            print(match)
```

This is an example of using multiple regex patterns in one script.

## Lookahead and lookbehind

Regex also supports assertions that check surrounding text without including it in the match.

These are useful when extracting values from structured text.

### Positive lookahead

```python
import re

text = "admin:12345 guest:67890"

pattern = r"\w+(?=:)" 

print(re.findall(pattern, text))
```

Output:

```text
['admin', 'guest']
```

`(?=:)` checks that a colon follows the match without including that colon in the returned value.

### Positive lookbehind

```python
text = "Port: 443"

pattern = r"(?<=Port: )\d+"

print(re.findall(pattern, text))
```

Output:

```text
['443']
```

`(?<=Port: )` checks that the match is preceded by `Port: `.

## Non-capturing groups

Sometimes you need grouping without returning the group as a separate capture.

Use `(?:...)`.

```python
pattern = r"(?:http|https)://\S+"
```

This matches either protocol without creating an extra capture group.

## Word boundaries

`\b` represents a word boundary.

```python
text = "admin administrator root"

print(re.findall(r"\badmin\b", text))
```

Output:

```text
['admin']
```

It doesn't match `admin` inside `administrator`.

This matters when searching logs for usernames, command names or other values that might appear inside longer strings.

## Regex performance

A badly written regular expression can consume excessive processing time on certain input.

Be careful with complex nested repetition, especially when processing untrusted data.

For example, patterns with multiple overlapping repetitions can create catastrophic backtracking.

Keep patterns focused, limit the size of data where possible, and test them against difficult input.

---

# 25. Concurrency: Running Tasks at the Same Time

As your tools grow, you may need to perform several independent tasks without waiting for each one to finish before starting the next.

Python supports concurrency through threads, processes and asynchronous programming.

We'll start with threads.

A thread is a separate path of execution within a process.

For network tasks that spend time waiting for responses, threads can be useful.

Python includes `concurrent.futures` to manage threads without manually creating and coordinating every thread.

Here's a safe local example.

Create:

```bash
nano threaded_tasks.py
```

Add:

```python
from concurrent.futures import ThreadPoolExecutor
import time


def task(number):
    print(f"Task {number} started")

    time.sleep(1)

    print(f"Task {number} finished")

    return number * 2


def main():
    with ThreadPoolExecutor(max_workers=3) as executor:
        results = list(
            executor.map(task, range(1, 7))
        )

    print("\nResults:")
    print(results)


if __name__ == "__main__":
    main()
```

Run:

```bash
python3 threaded_tasks.py
```

The executor runs up to three tasks concurrently.

The `with` statement manages the executor's lifecycle.

`executor.map()` applies the function to each item.

The results are returned in the same order as the input sequence.

## Where this is useful

Concurrency can help when your tool needs to:

- Perform independent network checks.
- Process multiple files.
- Query several authorised services.
- Collect information from multiple sources.
- Wait for I/O operations.

But more threads do not automatically mean better performance.

Too many concurrent connections can overload a service, trigger defensive controls or make your results unreliable.

Set reasonable limits. Follow the scope and rate restrictions of the system you're testing.

For many tasks, a sequential implementation is the better starting point. Make it work first. Measure it. Add concurrency when it solves a real problem.

---

# 26. Logging: Recording What Your Tools Do

When a program runs, you often need a record of what happened.

You could use `print()` everywhere, but Python has a logging module designed for this.

```python
import logging


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    filename="scanner.log"
)


logging.info("Scanner started")
logging.warning("Connection timed out")
logging.error("Unable to resolve target")
```

Open the generated `scanner.log` file.

You'll see timestamped records.

## Logging levels

| Level | Purpose |
|---|---|
| `DEBUG` | Detailed diagnostic information |
| `INFO` | Normal application events |
| `WARNING` | Something unexpected |
| `ERROR` | An operation failed |
| `CRITICAL` | A serious failure |

You can change the logging level:

```python
logging.basicConfig(level=logging.DEBUG)
```

A good security tool should record important events without leaking sensitive information.

Don't log passwords, private keys, authentication tokens or complete session credentials.

Logging helps you investigate bugs, reproduce failures and understand how a tool behaved during an assessment.

---

# 27. Testing Your Python Code

Writing code is only part of the job.

You need to test it.

Start with assertions.

```python
def validate_port(port):
    return 1 <= port <= 65535


assert validate_port(443) is True
assert validate_port(1) is True
assert validate_port(65535) is True
assert validate_port(0) is False
assert validate_port(70000) is False

print("All tests passed")
```

An assertion checks whether a condition is true. When it isn't, Python raises an `AssertionError`.

For larger projects, use `unittest`.

```python
import unittest


def validate_port(port):
    return 1 <= port <= 65535


class TestPortValidation(unittest.TestCase):

    def test_valid_port(self):
        self.assertTrue(validate_port(443))

    def test_low_port(self):
        self.assertFalse(validate_port(0))

    def test_high_port(self):
        self.assertFalse(validate_port(70000))


if __name__ == "__main__":
    unittest.main()
```

Save it as:

```text
test_ports.py
```

Run:

```bash
python3 test_ports.py
```

Python executes the tests and reports whether they passed.

Test both expected and unexpected input.

For a port scanner, that means testing:

- Valid ports.
- Invalid ports.
- Unresolvable hostnames.
- Connection timeouts.
- Open ports.
- Closed ports.
- Invalid command-line arguments.

Don't wait until a project is large before testing it. Test individual functions as you build them.

---

# 28. Putting It All Together: Your Own Python Recon Toolkit

We've covered most of the concepts needed to start writing practical security tools.

Now think about how these pieces fit together.

A reconnaissance toolkit might contain:

```text
recon_toolkit/
├── main.py
├── dns_lookup.py
├── port_scanner.py
├── http_headers.py
├── banner_grabber.py
├── log_analyser.py
├── file_hash.py
├── requirements.txt
└── README.md
```

Each file handles a specific task.

You could then separate shared functionality into modules:

```text
recon_toolkit/
├── main.py
├── core/
│   ├── __init__.py
│   ├── networking.py
│   ├── validation.py
│   └── reporting.py
├── modules/
│   ├── __init__.py
│   ├── dns.py
│   ├── scanner.py
│   ├── headers.py
│   ├── banners.py
│   └── logs.py
└── tests/
    ├── test_validation.py
    └── test_scanner.py
```

This is closer to how a maintainable Python project should be organised.

You don't need to build everything in one file.

Keep the code that performs network operations separate from the code that validates input and formats results.

Keep reporting separate from collection.

Test your functions.

Document the arguments your tool accepts.

And don't hide failures. Report them.

## What should happen when you run your toolkit?

A well-structured tool might:

1. Parse the command-line arguments.
2. Validate the requested target.
3. Resolve the hostname.
4. Run the selected network checks.
5. Collect the results.
6. Format the output.
7. Save the results as JSON.
8. Record important events in a log file.

Every step uses something you've learned in this course.

Variables hold the target information.

Functions handle individual operations.

Conditions control program behaviour.

Loops process collections.

Dictionaries store scan results.

Exceptions handle failures.

Modules separate functionality.

Sockets handle TCP communication.

Regex extracts patterns.

JSON stores structured results.

Classes can organise larger pieces of the project.

This is how you move from writing small scripts to building your own security software.

---

# 29. Ethical Hacking With Python: Where to Go Next

Python can be used across almost every area of security research.

The tools we've built are a starting point. There is plenty more to learn.

Here are some areas worth exploring.

## Network security

Learn how to:

- Work with IPv4 and IPv6.
- Understand TCP handshakes.
- Read and construct protocol messages.
- Work with UDP sockets.
- Inspect DNS records.
- Analyse network service responses.
- Process packet captures.
- Build network monitoring scripts.

Python's `socket`, `ssl`, `struct` and `ipaddress` modules are worth studying.

For packet analysis, learn how packet captures are structured and how to inspect them with established tools such as Wireshark. You can then explore libraries designed for packet manipulation inside an isolated lab.

## Web application security

Python can help with:

- HTTP requests.
- Header inspection.
- Cookie analysis.
- URL parsing.
- Response comparison.
- API testing.
- JSON processing.
- Repetitive security checks.
- Analysing application logs.

Understand HTTP before writing web testing tools. Learn request methods, status codes, headers, cookies, sessions, redirects and TLS.

## Malware analysis

Python is useful for:

- Hashing suspicious files.
- Extracting strings.
- Analysing metadata.
- Processing file formats.
- Comparing samples.
- Parsing indicators.
- Automating static analysis tasks.

Keep potentially malicious samples in an isolated lab. Don't execute unknown files on your everyday machine.

## Reverse engineering

Python can help automate repetitive work around binary analysis.

Study:

- Binary file handling.
- Byte strings.
- Hexadecimal data.
- Integer conversion.
- Binary structures.
- File format parsing.
- Process output.
- Debugger automation.

Look into Python's `struct` module when you need to interpret binary data.

For example:

```python
import struct

data = b"\x01\x00\x00\x00"

value = struct.unpack("<I", data)[0]

print(value)
```

Output:

```text
1
```

The `<I` format means a little-endian unsigned 32-bit integer.

This is useful when reading structured binary data.

## Linux automation

Python can help with:

- Log analysis.
- Process information.
- File integrity checks.
- System inventory.
- Permission auditing.
- Service monitoring.
- Incident response.
- Automated reporting.

Study `os`, `pathlib`, `subprocess`, `platform` and `logging`.

## Secure coding

Don't focus only on writing tools that identify weaknesses.

Learn how to avoid introducing them.

Understand:

- Input validation.
- Command injection.
- Path traversal.
- Unsafe deserialisation.
- File permission issues.
- Authentication mistakes.
- Insecure temporary files.
- Sensitive information exposure.
- Error handling.
- Secure configuration management.

A security researcher who understands how vulnerable code is written is better equipped to identify why it fails and how to fix it.

---

# 30. Your Python Training Exercises

Reading code isn't enough. You need to write it yourself.

Work through these exercises without copying the previous examples line for line.

### Level 1: Python fundamentals

**Exercise 1 — Target information**

Create a program that asks for an IP address, port and protocol, then displays the information.

**Exercise 2 — Port validation**

Ask the user for a port number. Reject anything outside the range `1–65535`.

Handle input that cannot be converted into an integer.

**Exercise 3 — Port categories**

Write a program that identifies common ports:

- 21: FTP
- 22: SSH
- 25: SMTP
- 53: DNS
- 80: HTTP
- 443: HTTPS

Return `Unknown` for ports that aren't in your dictionary.

**Exercise 4 — Loops**

Create a list of 20 port numbers and use a loop to display each one.

Skip ports below 20.

### Level 2: Working with data

**Exercise 5 — Log filtering**

Read a text file and print every line containing the word `error`, regardless of capitalisation.

**Exercise 6 — Duplicate removal**

Read a file containing IP addresses. Remove duplicates using a set and save the results to a new file.

**Exercise 7 — JSON reports**

Create a dictionary containing a target, open ports and detected services. Save it to JSON.

**Exercise 8 — File hashing**

Write a program that calculates SHA-256 hashes for every file in a selected directory.

Do not follow symbolic links or leave the selected directory without a clear reason.

### Level 3: Regular expressions

**Exercise 9 — Email extraction**

Create a script that searches a text file for possible email addresses.

**Exercise 10 — URL extraction**

Use regex to extract HTTP and HTTPS URLs.

**Exercise 11 — Status code analysis**

Search logs for HTTP status codes and count how many times each code appears.

**Exercise 12 — Named capture groups**

Write a regex that extracts an IP address, HTTP method, request path and status code from a structured log entry.

### Level 4: Networking

**Exercise 13 — DNS lookup**

Extend the DNS script so it can save resolved IP addresses to JSON.

**Exercise 14 — TCP client**

Build a client that connects to your local TCP server and sends a message.

**Exercise 15 — Port scanner**

Extend your scanner to support a configurable timeout and output results to a file.

**Exercise 16 — Banner collection**

Extend your HTTP banner grabber to record the status line and selected response headers separately.

### Level 5: Build a project

**Exercise 17 — Python recon toolkit**

Combine the tools into one command-line application.

Add separate modules for:

- DNS resolution.
- TCP port scanning.
- HTTP header inspection.
- Service information collection.
- Result reporting.

Add validation and exception handling.

Save results to JSON.

Write tests for the functions that process input and collect results.

Keep the project restricted to authorised targets.

---

# 31. Final Thoughts

Python is more than a way to automate commands.

It's a language you can use to understand how software works, interact with systems, inspect data and build tools around your research.

Start with the fundamentals. Understand variables, conditions, loops, functions and data structures. Learn how Python handles files, exceptions and modules.

Then move into networking, regular expressions, operating system interactions and security tooling.

Don't memorise code without understanding it.

Take a function apart. Change a parameter. Test an unexpected value. Break it. Read the error. Fix it.

When you find a tool online, read its source code. Follow how information moves through the program. Understand what each function returns and how errors are handled. Then write your own version. You don't need to build a massive framework on your first attempt. Start with a script that solves one problem. Make it reliable. Add features when there's a reason to add them.

The goal isn't to collect a directory full of scripts you don't understand. The goal is to know how to write the code yourself.
