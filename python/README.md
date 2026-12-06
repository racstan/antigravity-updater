# antigravity-updater

Update **Google Antigravity IDE** and the **`agy` CLI** with one command. **Linux only**: it updates the Antigravity installed on your Linux computer, and on macOS or Windows it stops with a message.

This is the Python package of [antigravity-updater](https://github.com/racstan/antigravity-updater): the same updater as on npm, run with a bundled Node.js, so you do not need Node installed.

```sh
uvx antigravity-updater
```

Or install it once with `pipx install antigravity-updater`, then run `antigravity-updater` (or the short `agy-update`).

```sh
antigravity-updater            # interactive update (recommended)
antigravity-updater --check    # only check for updates; nothing is downloaded or installed
```

It finds your installs, shows the latest IDE and CLI versions, backs up the IDE before changing it, closes running Antigravity processes, and installs the official release. See the [full README](https://github.com/racstan/antigravity-updater#readme).

Licensed under PolyForm Noncommercial 1.0.0.
