import { http, HttpResponse } from "msw";
import { trails } from "./trails";
import { sessions, users, createSession } from "./users";

function error(status, message) {
  return HttpResponse.json({ message }, { status });
}

function validToken(request) {
  const authorization = request.headers.get("Authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7);

  return sessions.has(token) ? token : null;
}

export const handlers = [
  http.post("/api/login", async ({ request }) => {
    const { email, password } = await request.json();

    if (!email || !password) {
      return error(400, "Todos los campos son obligatorios");
    }

    const user = users.find(
      user => user.email === email && user.password === password
    );

    if (!user) {
      return error(401, "Credenciales incorrectas");
    }

    const accessToken = createSession();

    return HttpResponse.json({ accessToken }, { status: 200 });
  }),
  http.post("/api/register", async ({ request }) => {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return error(400, "Todos los campos son obligatorios");
    }

    const user = users.find(user => user.email === email);

    if (user) {
      return error(409, "El correo ya está registrado");
    }

    users.push({ name, email, password });

    const accessToken = createSession();

    return HttpResponse.json({ accessToken }, { status: 201 });
  }),
  http.get("/api/trails", ({ request }) => {
    if (!validToken(request)) {
      return error(401, "No autorizado");
    }

    return HttpResponse.json(trails);
  }),

  http.get("/api/trails/:id", ({ request, params }) => {
    if (!validToken(request)) {
      return error(401, "No autorizado");
    }

    const trail = trails.find(trail => trail.id === params.id);

    return trail
      ? HttpResponse.json(trail)
      : error(404, "Ruta no encontrada");
  }),
  http.post("/api/logout", ({ request }) => {
    const token = validToken(request);

    if (!token) {
      return error(401, "No autorizado");
    }

    sessions.delete(token);

    return new HttpResponse(null, { status: 204 });
  }),
  // Herramienta de clase. React conserva su token hasta la siguiente petición.
  http.post("/api/demo/expire", () => {
    sessions.clear();
    return new HttpResponse(null, { status: 204 });
  }),
];
