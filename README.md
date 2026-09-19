# yamlgen-cli

Render YAML templates with environment variables. `${NAME}` placeholders are replaced from the process environment; `--strict` fails when any referenced variable is unset.

```sh
node --experimental-strip-types src/cli.ts deploy.yml --strict
```

Given `deploy.yml`:

```yaml
image: ${IMAGE}
replicas: ${REPLICAS:-2}
```

With `IMAGE=ghcr.io/team/api`, the command prints the resolved YAML. Missing variables are reported on stderr, and strict mode exits with status 1.

Run the test suite with `npm test`.
