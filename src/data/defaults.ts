import { Avaliacao, ConfigEvento, Criterio, Equipe, Jurado } from '../types';

export const DEFAULT_CONFIG: ConfigEvento = {
  titulo: 'Hackathon Sistemas Inteligentes',
  subtitulo: 'Góes Agricultura & Fatec Capão Bonito',
  votacaoAberta: true,
  adminPin: '2026',
  atualizadoEm: new Date().toISOString(),
};

export const DEFAULT_CRITERIOS: Criterio[] = [
  {
    id: 'crit-1',
    ordem: 1,
    titulo: 'Aderência ao desafio',
    descricao: 'Atendimento ao problema e aos objetivos propostos pela empresa.',
    peso: 1,
  },
  {
    id: 'crit-2',
    ordem: 2,
    titulo: 'Criatividade e inovação',
    descricao: 'Originalidade, diferenciação e criatividade na solução.',
    peso: 1,
  },
  {
    id: 'crit-3',
    ordem: 3,
    titulo: 'Impacto e relevância',
    descricao: 'Potencial de benefício, valor gerado e importância da proposta.',
    peso: 1,
  },
  {
    id: 'crit-4',
    ordem: 4,
    titulo: 'Qualidade dos protótipos',
    descricao: 'Coerência entre protótipo de baixa e alta fidelidade e evolução da ideia.',
    peso: 1,
  },
  {
    id: 'crit-5',
    ordem: 5,
    titulo: 'UX/UI',
    descricao: 'Usabilidade, organização, estética, clareza e experiência do usuário.',
    peso: 1,
  },
  {
    id: 'crit-6',
    ordem: 6,
    titulo: 'Viabilidade técnica',
    descricao: 'Potencial de desenvolvimento, implementação e aplicação prática.',
    peso: 1,
  },
  {
    id: 'crit-7',
    ordem: 7,
    titulo: 'Trabalho em equipe',
    descricao: 'Colaboração, participação, organização e envolvimento dos integrantes.',
    peso: 1,
  },
  {
    id: 'crit-8',
    ordem: 8,
    titulo: 'Pitch e demonstração',
    descricao: 'Clareza, comunicação, domínio da proposta e qualidade da demonstração.',
    peso: 1,
  },
];

export function buildDemoData(): {
  equipes: Equipe[];
  jurados: Jurado[];
  avaliacoes: Avaliacao[];
} {
  const now = new Date().toISOString();

  const equipes: Equipe[] = [
    {
      id: 'eq-1',
      nome: 'AgroVision AI',
      projeto: 'Monitoramento Inteligente de Pragas por Visão Computacional em Lavouras',
      integrantes: 'Lucas Mendes, Beatriz Souza, Rafael Oliveira, Camila Costa',
      ordem: 1,
      criadoEm: now,
    },
    {
      id: 'eq-2',
      nome: 'SoloPulse IoT',
      projeto: 'Sensoriamento Preditivo de Umidade e Irrigação Autônoma com IA',
      integrantes: 'Gabriel Lima, Fernanda Rocha, Thiago Alves, Juliana Pereira',
      ordem: 2,
      criadoEm: now,
    },
    {
      id: 'eq-3',
      nome: 'SafraRoute',
      projeto: 'Otimização Logística de Colheita e Escoamento de Grãos em Tempo Real',
      integrantes: 'Matheus Silva, Larissa Ferreira, Bruno Martins, Amanda Ribeiro',
      ordem: 3,
      criadoEm: now,
    },
    {
      id: 'eq-4',
      nome: 'GóesCopilot',
      projeto: 'Assistente Conversacional Agronômico Offline para Gestores de Campo',
      integrantes: 'Pedro Henrique, Mariana Gomes, Diego Santos, Sofia Carvalho',
      ordem: 4,
      criadoEm: now,
    },
  ];

  const jurados: Jurado[] = [
    {
      id: 'jur-1',
      nome: 'Eng. Ricardo Góes',
      instituicao: 'Góes Agricultura',
      pin: '1001',
      criadoEm: now,
    },
    {
      id: 'jur-2',
      nome: 'Dra. Helena Duarte',
      instituicao: 'Fatec Capão Bonito',
      pin: '1002',
      criadoEm: now,
    },
    {
      id: 'jur-3',
      nome: 'Carlos Eduardo Nogueira',
      instituicao: 'Góes Agricultura — Inovação',
      pin: '1003',
      criadoEm: now,
    },
    {
      id: 'jur-4',
      nome: 'Prof. Me. Marcos Vinicius',
      instituicao: 'Fatec Capão Bonito — IA',
      pin: '1004',
      criadoEm: now,
    },
    {
      id: 'jur-5',
      nome: 'Patrícia Almeida',
      instituicao: 'Ecossistema AgroTech SP',
      pin: '1005',
      criadoEm: now,
    },
  ];

  const makeAvaliacao = (
    juradoId: string,
    equipeId: string,
    scores: [number, number, number, number, number, number, number, number],
    observacoes: string
  ): Avaliacao => {
    const notas: Record<string, number> = {};
    scores.forEach((val, idx) => {
      notas[`crit-${idx + 1}`] = val;
    });
    const soma = scores.reduce((acc, v) => acc + v, 0);
    const mediaJurado = Math.round((soma / scores.length) * 100) / 100;
    return {
      id: `${juradoId}_${equipeId}`,
      juradoId,
      equipeId,
      notas,
      mediaJurado,
      observacoes,
      atualizadoEm: now,
    };
  };

  const avaliacoes: Avaliacao[] = [
    // Equipe 1 — AgroVision AI (5/5 jurados)
    makeAvaliacao('jur-1', 'eq-1', [9.5, 9.5, 9.0, 9.0, 8.5, 9.0, 9.5, 9.5], 'Excelente aderência à dor real no campo e ótima demonstração ao vivo.'),
    makeAvaliacao('jur-2', 'eq-1', [9.0, 9.5, 9.5, 9.0, 9.0, 8.5, 9.0, 9.0], 'Arquitetura bem fundamentada e protótipo muito coerente.'),
    makeAvaliacao('jur-3', 'eq-1', [9.5, 9.0, 9.5, 8.5, 9.0, 9.0, 9.0, 9.5], 'Alto potencial de escala na operação da Góes Agricultura.'),
    makeAvaliacao('jur-4', 'eq-1', [9.0, 9.0, 9.0, 9.5, 8.5, 9.0, 9.0, 9.0], 'Modelo de visão computacional viável mesmo em dispositivos móveis.'),
    makeAvaliacao('jur-5', 'eq-1', [9.5, 9.5, 9.0, 9.0, 9.5, 8.5, 9.5, 9.0], 'Pitch claro, seguro e com métricas convincentes.'),

    // Equipe 2 — SoloPulse IoT (5/5 jurados)
    makeAvaliacao('jur-1', 'eq-2', [9.0, 8.5, 9.0, 8.5, 8.5, 8.5, 9.0, 8.5], 'Boa integração entre hardware simulado e painel analítico.'),
    makeAvaliacao('jur-2', 'eq-2', [8.5, 9.0, 9.0, 8.5, 9.0, 8.5, 8.5, 9.0], 'Interface limpa e fácil de usar por operadores de campo.'),
    makeAvaliacao('jur-3', 'eq-2', [9.0, 8.5, 8.5, 8.5, 8.0, 9.0, 8.5, 8.5], 'Viabilidade técnica sólida; atenção ao custo dos sensores em larga escala.'),
    makeAvaliacao('jur-4', 'eq-2', [8.5, 8.5, 9.0, 9.0, 8.5, 8.5, 9.0, 8.5], 'Equipe muito entrosada durante as perguntas técnicas.'),
    makeAvaliacao('jur-5', 'eq-2', [9.0, 9.0, 8.5, 8.5, 9.0, 8.5, 8.5, 9.0], 'Proposta de economia hídrica muito relevante para a região.'),

    // Equipe 3 — SafraRoute (5/5 jurados)
    makeAvaliacao('jur-1', 'eq-3', [8.5, 8.0, 8.5, 8.0, 8.0, 8.5, 8.5, 8.0], 'Resolve gargalos reais de transporte na janela de colheita.'),
    makeAvaliacao('jur-2', 'eq-3', [8.0, 8.5, 8.5, 8.0, 8.5, 8.0, 8.0, 8.5], 'Boa evolução do wireframe até o protótipo navegável.'),
    makeAvaliacao('jur-3', 'eq-3', [8.5, 8.0, 9.0, 8.0, 8.0, 8.5, 8.5, 8.0], 'Interessante integração com telemetria de caminhões.'),
    makeAvaliacao('jur-4', 'eq-3', [8.0, 8.0, 8.0, 8.5, 8.0, 8.5, 8.5, 8.0], 'Algoritmo de roteirização bem explicado.'),
    makeAvaliacao('jur-5', 'eq-3', [8.5, 8.5, 8.5, 8.0, 8.5, 8.0, 8.0, 8.5], 'Boa apresentação comercial e clareza no ROI.'),

    // Equipe 4 — GóesCopilot (4/5 jurados — 1 pendente para demonstrar barra de progresso)
    makeAvaliacao('jur-1', 'eq-4', [8.0, 9.0, 8.0, 7.5, 8.5, 8.0, 8.5, 8.5], 'Ideia criativa; modo offline é um grande diferencial no campo.'),
    makeAvaliacao('jur-2', 'eq-4', [8.5, 9.0, 8.5, 8.0, 8.5, 7.5, 8.5, 8.0], 'UX conversacional intuitiva e bem pensada.'),
    makeAvaliacao('jur-3', 'eq-4', [8.0, 8.5, 8.0, 8.0, 8.0, 8.0, 8.0, 8.5], 'Precisa detalhar melhor a base de conhecimento agronômico.'),
    makeAvaliacao('jur-4', 'eq-4', [8.0, 9.0, 8.0, 7.5, 8.5, 7.5, 8.5, 8.0], 'Bom uso de modelos leves para execução local.'),
  ];

  return { equipes, jurados, avaliacoes };
}
