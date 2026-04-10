export const AREAS = [
  {
    id: 'producto',
    name: 'Producto & Dev',
    icon: '⚙',
    color: '#8338EB',
    description: 'Equipo de producto y desarrollo',
    sections: [
      {
        title: 'Cómo trabajáis',
        questions: [
          { id: 'p1', label: '¿Cómo organizáis el trabajo del día a día? ¿Sprints, kanban, o por urgencias?', type: 'text' },
          { id: 'p2', label: '¿Dónde vive la documentación técnica del producto?', type: 'text' },
          { id: 'p3', label: '¿Cómo gestionáis los bugs e incidencias que llegan de clientes?', type: 'text' },
          { id: 'p4', label: '¿Tenéis un backlog ordenado o las prioridades cambian mucho sobre la marcha?', type: 'text' },
        ],
      },
      {
        title: 'Dónde se pierde tiempo',
        questions: [
          { id: 'p5', label: '¿Qué es lo que más os interrumpe o ralentiza en un día normal?', type: 'text' },
          { id: 'p6', label: '¿Hay tareas repetitivas que hacéis a mano y podrían automatizarse?', type: 'text' },
          { id: 'p7', label: '¿Cuánto tiempo perdéis esperando información o respuesta de otras áreas?', type: 'rating', hint: '1 = casi nada · 5 = demasiado' },
        ],
      },
      {
        title: 'Conexión con el resto',
        questions: [
          { id: 'p8', label: '¿Cómo os llegan las peticiones desde otras áreas?', type: 'text' },
          { id: 'p9', label: '¿Tenéis visibilidad de lo que quieren los clientes o eso pasa solo por ventas?', type: 'text' },
          {
            id: 'p10', label: '¿Qué herramientas usáis ahora mismo?', type: 'tools',
            options: ['Figma', 'Jira', 'Notion', 'Teams', 'Slack', 'GitHub', 'Linear', 'Trello', 'Confluence', 'Otra'],
          },
        ],
      },
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    icon: '📣',
    color: '#00BBFA',
    description: 'Comunicación y contenido',
    sections: [
      {
        title: 'Cómo trabajáis',
        questions: [
          { id: 'm1', label: '¿Qué canales estáis usando ahora? ¿Redes, email, eventos, contenido?', type: 'text' },
          { id: 'm2', label: '¿Hay un calendario editorial o el contenido se planifica sobre la marcha?', type: 'text' },
          { id: 'm3', label: '¿Dónde guardáis los assets de marca — fotos, vídeos, logos, materiales?', type: 'text' },
        ],
      },
      {
        title: 'Dónde se pierde tiempo',
        questions: [
          { id: 'm4', label: '¿Qué parte del trabajo de marketing lleva más tiempo del que debería?', type: 'text' },
          { id: 'm5', label: '¿Tenéis que pedir aprobaciones para publicar? ¿Cómo funciona ese proceso?', type: 'text' },
          { id: 'm6', label: '¿Medís resultados de forma regular?', type: 'rating', hint: '1 = nunca · 5 = siempre con datos' },
        ],
      },
      {
        title: 'Conexión con el resto',
        questions: [
          { id: 'm7', label: '¿Cómo os llega información de producto para comunicarla al exterior?', type: 'text' },
          { id: 'm8', label: '¿Tenéis visibilidad del pipeline de ventas para saber a qué tipo de cliente hablarle?', type: 'text' },
          {
            id: 'm9', label: '¿Qué herramientas usáis ahora mismo?', type: 'tools',
            options: ['Canva', 'Notion', 'HubSpot', 'Mailchimp', 'Buffer', 'Later', 'Teams', 'Google Analytics', 'Meta Ads', 'Otra'],
          },
        ],
      },
    ],
  },
  {
    id: 'ventas',
    name: 'Ventas',
    icon: '💼',
    color: '#FF006E',
    description: 'Equipo comercial',
    sections: [
      {
        title: 'Cómo trabajáis',
        questions: [
          { id: 'v1', label: '¿Tenéis CRM o gestionáis contactos en Excel, email o de cabeza?', type: 'text' },
          { id: 'v2', label: '¿Cómo documentáis las conversaciones con clientes y el estado de cada oportunidad?', type: 'text' },
          { id: 'v3', label: '¿Hay un proceso de venta definido o cada uno lo lleva a su manera?', type: 'text' },
        ],
      },
      {
        title: 'Dónde se pierde tiempo',
        questions: [
          { id: 'v4', label: '¿Qué parte del proceso de venta os roba más tiempo sin aportar valor?', type: 'text' },
          { id: 'v5', label: '¿Cuánto tiempo invertís en tareas administrativas vs. hablar con clientes?', type: 'rating', hint: '1 = casi todo en clientes · 5 = casi todo en admin' },
        ],
      },
      {
        title: 'Conexión con el resto',
        questions: [
          { id: 'v6', label: '¿Cómo trasladáis el feedback de clientes a producto o marketing?', type: 'text' },
          { id: 'v7', label: '¿Sabéis qué hay en el roadmap de producto para comunicarlo a clientes?', type: 'text' },
          {
            id: 'v8', label: '¿Qué herramientas usáis ahora mismo?', type: 'tools',
            options: ['HubSpot', 'Salesforce', 'Pipedrive', 'Excel', 'Notion', 'Teams', 'LinkedIn Sales', 'Outlook', 'Otra'],
          },
        ],
      },
    ],
  },
  {
    id: 'operaciones',
    name: 'Operaciones',
    icon: '🗂',
    color: '#C0FF00',
    description: 'Administración y operaciones',
    sections: [
      {
        title: 'Cómo trabajáis',
        questions: [
          { id: 'o1', label: '¿Cómo gestionáis contratos, facturas y documentación interna?', type: 'text' },
          { id: 'o2', label: '¿Tenéis procesos documentados o funciona según la costumbre?', type: 'text' },
          { id: 'o3', label: '¿Qué herramientas usáis para gestión financiera o RRHH?', type: 'text' },
        ],
      },
      {
        title: 'Dónde se pierde tiempo',
        questions: [
          { id: 'o4', label: '¿Qué procesos os parecen más manuales o repetitivos?', type: 'text' },
          { id: 'o5', label: '¿Con qué frecuencia pedís información a otras áreas que deberíais tener directamente?', type: 'rating', hint: '1 = casi nunca · 5 = constantemente' },
        ],
      },
      {
        title: 'Conexión con el resto',
        questions: [
          { id: 'o6', label: '¿Tenéis visibilidad de lo que pasa en los otros departamentos?', type: 'text' },
          { id: 'o7', label: '¿Qué información necesitáis pedir habitualmente que no está centralizada?', type: 'text' },
          {
            id: 'o8', label: '¿Qué herramientas usáis ahora mismo?', type: 'tools',
            options: ['Excel', 'Sage', 'Holded', 'Google Workspace', 'Teams', 'Notion', 'DocuSign', 'Factusol', 'Otra'],
          },
        ],
      },
    ],
  },
  {
    id: 'direccion',
    name: 'Dirección',
    icon: '🧭',
    color: '#1F1F1F',
    description: 'Joxemari — visión general',
    sections: [
      {
        title: 'Visión y control',
        questions: [
          { id: 'd1', label: '¿Qué información necesitas ver de cada área para tomar decisiones con confianza?', type: 'text' },
          { id: 'd2', label: '¿Tienes esa visibilidad ahora o tienes que pedirla expresamente?', type: 'text' },
          { id: 'd3', label: '¿Qué es lo que más te preocupa de cómo está organizado el trabajo interno hoy?', type: 'text' },
        ],
      },
      {
        title: 'Cultura y cambio',
        questions: [
          { id: 'd4', label: '¿Hay resistencia al cambio en el equipo o son receptivos a adoptar nuevas herramientas?', type: 'text' },
          { id: 'd5', label: '¿Habéis intentado antes implementar alguna herramienta que no funcionó? ¿Por qué crees que falló?', type: 'text' },
          { id: 'd6', label: '¿Qué priorizarías: que el equipo trabaje mejor internamente, o que la información fluya mejor hacia fuera?', type: 'rating', hint: '1 = interno · 5 = hacia fuera' },
        ],
      },
    ],
  },
]

export function getAreaCompletion(areaId, responses) {
  const area = AREAS.find(a => a.id === areaId)
  if (!area) return 0
  let total = 0, filled = 0
  area.sections.forEach(s => s.questions.forEach(q => {
    if (q.type === 'tools') return
    total++
    const val = responses[q.id]
    if (val !== undefined && val !== null && val.toString().trim()) filled++
  }))
  return total === 0 ? 0 : Math.round((filled / total) * 100)
}
