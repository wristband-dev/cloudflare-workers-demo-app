export function unauthorized(): Response {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}

export function forbidden(): Response {
  return Response.json({ error: 'Forbidden' }, { status: 403 });
}

export function internalServerError(): Response {
  return Response.json({ error: 'Internal Server Error' }, { status: 500 });
}

export function serviceUnavailable(): Response {
  return Response.json({ error: 'Service Unavailable' }, { status: 503 });
}
