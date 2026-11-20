export type Offer = { priceCents: number; minutes: number; active: boolean }
export type Service = {
  id: string
  name: string
  description: string
  active: boolean
  offers: Record<string, Offer>
}
export type Unit = { id: string; name: string }
export const units: Unit[] = [
  { id: 'centro', name: 'Centro' },
  { id: 'jardins', name: 'Jardins' },
]
export function fixture(scenario: string): Service[] {
  const base: Service[] = [
    {
      id: 'corte',
      name: 'Corte de cabelo',
      description: 'Tesoura ou máquina, com acabamento e finalização.',
      active: true,
      offers: {
        centro: { priceCents: 6500, minutes: 40, active: true },
        jardins: { priceCents: 7500, minutes: 45, active: true },
      },
    },
    {
      id: 'barba',
      name: 'Barba e cuidado',
      description: 'Desenho da barba, toalha quente e hidratação da pele.',
      active: true,
      offers: { centro: { priceCents: 4500, minutes: 30, active: true } },
    },
    {
      id: 'combo',
      name: 'Corte + barba',
      description:
        'Um atendimento completo, com tempo para cuidar de cada detalhe.',
      active: true,
      offers: {
        centro: { priceCents: 9900, minutes: 70, active: true },
        jardins: { priceCents: 11500, minutes: 75, active: false },
      },
    },
    {
      id: 'acabamento',
      name: 'Acabamento',
      description: '',
      active: false,
      offers: { centro: { priceCents: 2000, minutes: 15, active: true } },
    },
  ]
  if (scenario === 'empty') return []
  if (scenario === 'one') return base.slice(0, 1)
  if (scenario === 'worst' || scenario === 'many') {
    base[0].name =
      'Corte personalizado com consultoria de visagismo e finalização para ocasiões especiais'
    base[0].description =
      'Avaliação do formato do rosto, textura e rotina de cuidados. '.repeat(30)
    base[0].offers.centro = {
      priceCents: 2147483647,
      minutes: 1440,
      active: true,
    }
    base[1].name = '王秀英 · Corte clássico / نور الهدى / João 👩🏽‍💻'
    base[1].offers.centro.priceCents = 0
    base[2].name =
      'RitualDeCuidadoPersonalizadoComAcabamentoArtesanalEFinalização'
    if (scenario === 'many')
      return Array.from({ length: 1000 }, (_, i) => ({
        ...base[i % 4],
        id: `service-${i}`,
        name: `${base[i % 4].name} · ${i + 1}`,
        offers: structuredClone(base[i % 4].offers),
      }))
  }
  return base
}
export function unitFixture(scenario: string): Unit[] {
  return scenario === 'worst' || scenario === 'many'
    ? [
        ...units,
        ...Array.from({ length: 10 }, (_, i) => ({
          id: `unit-${i}`,
          name: `Unidade ${i + 3} · São José dos Campos — Atendimento e cuidado especializado`,
        })),
      ]
    : units
}
export const money = (cents: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    cents / 100,
  )
export function situation(service: Service, unit: string) {
  if (!service.active) return 'Catálogo inativo'
  const offer = service.offers[unit]
  return !offer
    ? 'Não oferecido'
    : offer.active
      ? 'Oferta ativa'
      : 'Oferta inativa'
}
