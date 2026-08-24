export interface RenderResult {
  output: string;
  missing: string[];
  used: string[];
}

export interface RenderOptions {
  strict?: boolean;
  env?: NodeJS.ProcessEnv;
}

const PLACEHOLDER = /\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g;

export class MissingEnvError extends Error {
  readonly keys: string[];

  constructor(keys: string[]) {
    super(`missing environment variables: ${keys.join(", ")}`);
    this.name = "MissingEnvError";
    this.keys = keys;
  }
}

export function findPlaceholders(source: string): string[] {
  const names = new Set<string>();
  for (const match of source.matchAll(PLACEHOLDER)) {
    names.add(match[1]);
  }
  return [...names].sort();
}

export function missingVariables(
  source: string,
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  return findPlaceholders(source).filter((name) => env[name] === undefined);
}

export function renderTemplate(
  source: string,
  options: RenderOptions = {},
): RenderResult {
  const env = options.env ?? process.env;
  const strict = options.strict ?? false;
  const missing = new Set<string>();
  const used = new Set<string>();
  const output = source.replace(
    PLACEHOLDER,
    (whole: string, name: string, fallback?: string) => {
      const value = env[name];
      if (value === undefined) {
        if (fallback !== undefined) {
          return fallback;
        }
        missing.add(name);
        return strict ? whole : "";
      }
      used.add(name);
      return value;
    },
  );
  const missingKeys = [...missing].sort();
  if (strict && missingKeys.length > 0) {
    throw new MissingEnvError(missingKeys);
  }
  return {
    output,
    missing: missingKeys,
    used: [...used].sort(),
  };
}

export function formatMissing(missing: string[]): string {
  if (missing.length === 0) {
    return "";
  }
  if (missing.length === 1) {
    return `missing environment variable: ${missing[0]}`;
  }
  return `missing environment variables: ${missing.join(", ")}`;
}
