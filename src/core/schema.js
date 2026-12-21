export function validate(schema, value, path = 'value') {
  const errors = [];
  if (!schema) return errors;

  if (schema.type === 'object') {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      errors.push(`${path} debe ser un objeto`);
      return errors;
    }
    for (const key of schema.required ?? []) {
      if (!(key in value)) errors.push(`${path}.${key} es obligatorio`);
    }
    for (const [key, sub] of Object.entries(schema.properties ?? {})) {
      if (key in value) errors.push(...validate(sub, value[key], `${path}.${key}`));
    }
    return errors;
  }

  if (schema.type === 'string') {
    if (typeof value !== 'string') errors.push(`${path} debe ser texto`);
    else if (schema.enum && !schema.enum.includes(value)) errors.push(`${path} no es válido`);
    return errors;
  }

  if (schema.type === 'number') {
    if (typeof value !== 'number' || Number.isNaN(value)) errors.push(`${path} debe ser número`);
    return errors;
  }

  if (schema.type === 'boolean') {
    if (typeof value !== 'boolean') errors.push(`${path} debe ser booleano`);
  }

  return errors;
}
