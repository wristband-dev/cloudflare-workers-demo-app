/**
 * JSON error responses. Each call returns a new Response, because a Response body can only be sent once and its
 * headers can be changed by the caller (for example, by `session.saveToResponse()`).
 */

export function unauthorized(): Response {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}

export function forbidden(): Response {
  return Response.json({ error: 'Forbidden' }, { status: 403 });
}

export function notFound(): Response {
  return Response.json({ error: 'Not Found' }, { status: 404 });
}

export function internalServerError(): Response {
  return Response.json({ error: 'Internal Server Error' }, { status: 500 });
}

export function serviceUnavailable(): Response {
  return Response.json({ error: 'Service Unavailable' }, { status: 503 });
}
