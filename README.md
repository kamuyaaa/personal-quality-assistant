# Personal quality assistant

A local prototype for functional software testing and offline manufacturing measurement checks. Node.js 22 was used for verification. The Node commands need no third-party packages.

## Try it on Windows

Open PowerShell in this folder.

```powershell
node --test quality.test.mjs
node quality.mjs cases examples/quantity-suite.json --report quantity-report.json
node quality.mjs line examples/line-batch.json examples/line-limits.json --report line-report.json
```

The sample manufacturing batch deliberately contains one out-of-tolerance part. Its command returns exit code 1. Exit code 0 means all checks passed, 1 means a check failed, and 2 means the command or input was invalid. Report files must be new, so choose a different filename for another run.

## Software testing

```powershell
node quality.mjs project C:\\path\\to\\project
```

This runs an existing test suite detected from a root manifest for JavaScript/TypeScript, .NET, Go, Rust, Java/Kotlin, or Python. Install the project's own tools first. Project mode runs trusted project code and prints its output. It does not generate a report file.

For input and boundary cases, edit `examples/quantity-suite.json`. Its command runs once per case, receives one JSON value on standard input, and must return one JSON value on standard output. The adapter can be written in any language. Set the command argument list relative to the suite directory. Cases define an ID, input and expected output. Optional `repeat` and `maxMs` measure elapsed time across separate process launches, including startup. `timeoutMs` limits each launch. Set expected results from your product requirements.

## Manufacturing measurements

Provide a JSON batch with part IDs, lot IDs and numeric measurements. Define inclusive minimum and maximum limits and units in a separate JSON file. The report flags out-of-range measurements, missing values and duplicate part IDs. Sample limits are illustrative. Confirm actual limits and measurement units with the responsible quality engineer.

This prototype reads recorded data. It has no connection to machinery, sensors or PLCs and does not control equipment. Live integration, calibrated measurement acquisition and formal production acceptance require separate engineering and validation.

## Optional local AI summaries

If Ollama is running locally with a model already installed, summarize a saved report using its installed model name.

```powershell
node quality.mjs summarize line-report.json YOUR_INSTALLED_MODEL
```

This sends up to 24,000 characters of report data to the local Ollama service. The summary is advisory. The prototype uses an existing model and does not train model weights. The Ollama integration has not been verified on this laptop.

The earlier Python launcher remains in the workspace for optional use. Its execution was not verified because the laptop's Python launcher points to a missing installation.
