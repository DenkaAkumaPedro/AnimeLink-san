import ptBR from '../i18n/pt-BR.json'

export function t(key) {
  return ptBR[key] ?? key
}
