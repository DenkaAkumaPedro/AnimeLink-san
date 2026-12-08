function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetryableStatus(status) {
  return status >= 500 || status === 408 || status === 429
}

/**
 * fetch com retry automático para erros transitórios (5xx, 408, 429)
 * e falhas de rede. Erros 4xx (ex.: 401) são retornados imediatamente
 * para o chamador tratar.
 */
export async function fetchWithRetry(
  url,
  options = {},
  { attempts = 3, baseDelay = 800 } = {}
) {
  let lastResponse = null
  let lastError = null
  for (let i = 0; i < attempts; i++) {
    if (i > 0) await sleep(baseDelay * 2 ** (i - 1))
    try {
      const res = await fetch(url, options)
      if (res.ok || !isRetryableStatus(res.status)) return res
      lastResponse = res
      lastError = null
    } catch (e) {
      lastError = e
      lastResponse = null
    }
  }
  if (lastResponse) return lastResponse
  throw new Error(
    `Falha de rede após ${attempts} tentativas: ${lastError?.message || lastError}`
  )
}
