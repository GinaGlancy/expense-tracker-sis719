export function present(
  data: unknown,
  format?: string,
): { contentType: string; body: unknown } {
  if (format !== 'text') return { contentType: 'application/json', body: data };
  return {
    contentType: 'text/plain; charset=utf-8',
    body: JSON.stringify(data, null, 2),
  };
}
