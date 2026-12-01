import { NextResponse } from 'next/server'

/**
 * Helpers para respostas JSON consistentes em toda a API.
 * Padroniza formato de erro e evita try/catch verboso nas rotas.
 */

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status })
}

export function badRequest(message = 'Requisição inválida.') {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function unauthorized(message = 'Não autenticado.') {
  return NextResponse.json({ error: message }, { status: 401 })
}

export function forbidden(message = 'Acesso negado.') {
  return NextResponse.json({ error: message }, { status: 403 })
}

export function notFound(message = 'Recurso não encontrado.') {
  return NextResponse.json({ error: message }, { status: 404 })
}

export function tooManyRequests(retryAfter: number, message = 'Muitas tentativas. Tente novamente em instantes.') {
  return NextResponse.json(
    { error: message, retryAfter },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  )
}

export function serverError(message = 'Erro interno no servidor.') {
  return NextResponse.json({ error: message }, { status: 500 })
}

/**
 * Executa um handler dentro de try/catch. Qualquer exceção vira 500
 * genérico sem vazar detalhes técnicos para o cliente.
 */
export async function safe<T>(
  fn: () => Promise<NextResponse<T>>
): Promise<NextResponse<T>> {
  try {
    return await fn()
  } catch (err) {
    // Log interno (servidor), mensagem genérica para o cliente.
    console.error('[api] erro inesperado:', err)
    return serverError() as NextResponse<T>
  }
}

/**
 * Lê e faz parse do JSON do body. Retorna {ok, data} ou {ok:false}.
 * Nunca lança — JSON inválido vira erro 400 amigável.
 */
export async function readJson<T = unknown>(req: Request):
  | { ok: true; data: T }
  | { ok: false; response: NextResponse } {
  try {
    const text = await req.text()
    if (!text) return { ok: false, response: badRequest('Corpo da requisição vazio.') }
    const data = JSON.parse(text) as T
    return { ok: true, data }
  } catch {
    return { ok: false, response: badRequest('JSON inválido.') }
  }
}
