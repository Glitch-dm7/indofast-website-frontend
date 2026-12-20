export interface Leader {
  id: number;
  name: string;
  role: string;
  photo: string;
  position: string;
  linkedin: string;
  bio: string;
}

export interface LeadershipGroups {
  board_of_directors: Leader[];
  key_portfolios: Leader[];
  heads_of_departments: Leader[];
}

function invalid(): never {
  throw new Error("Invalid About Us leadership response.");
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid();
  return value as Record<string, unknown>;
}

function text(value: unknown, required = false): string {
  if (typeof value !== "string" || (required && !value.trim())) invalid();
  return value;
}

function url(value: unknown, linkedin = false): string {
  const source = text(value, !linkedin);
  if (linkedin && source === "") return source;
  // URL() alone accepts missing slashes, whitespace and backslash repairs.
  if (!/^https?:\/\/[^/?#]+/i.test(source) || /[\s\\\u0000-\u001f\u007f]/u.test(source)) invalid();
  let parsed: URL;
  try {
    parsed = new URL(source);
  } catch {
    return invalid();
  }
  if (parsed.username || parsed.password || /^https?:\/\/[^/?#]*@/i.test(source)) invalid();
  if (linkedin && (parsed.protocol !== "https:" || parsed.port ||
    !["linkedin.com", "www.linkedin.com"].includes(parsed.hostname))) invalid();
  return source;
}

function objectPosition(value: unknown): string {
  const source = text(value, true);
  if (source === "center") return source;
  // Same crop grammar as Django Admin: center or X% Y%, each in [0, 100].
  const match = /^(\d{1,3}(?:\.\d{1,4})?)% (\d{1,3}(?:\.\d{1,4})?)%$/.exec(source);
  if (match && match[0] === source && Number(match[1]) <= 100 && Number(match[2]) <= 100) return source;
  return invalid();
}

/** Validate without sorting, trimming display text, or dropping invalid people. */
export function parseLeadership(value: unknown): LeadershipGroups {
  const data = record(value);
  const ids = new Set<number>();
  function group(key: keyof LeadershipGroups): Leader[] {
    const people = data[key];
    if (!Array.isArray(people)) invalid();
    return people.map((value) => {
      const person = record(value);
      if (typeof person.id !== "number" || !Number.isSafeInteger(person.id) || person.id <= 0 || ids.has(person.id)) invalid();
      ids.add(person.id);
      return {
        id: person.id,
        name: text(person.name, true),
        role: text(person.role, true),
        photo: url(person.photo),
        position: objectPosition(person.position),
        linkedin: url(person.linkedin, true),
        bio: text(person.bio),
      };
    });
  }
  return {
    board_of_directors: group("board_of_directors"),
    key_portfolios: group("key_portfolios"),
    heads_of_departments: group("heads_of_departments"),
  };
}
