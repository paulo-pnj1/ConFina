import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Crédito Invisível API')
    .setDescription(
      `## Plataforma digital de crédito informal para lojas angolanas

### Funcionalidades principais
- **Auth** — Registo de lojas, JWT login, refresh tokens
- **Clientes** — CRUD completo + pesquisa na rede nacional
- **Fiado** — Gestão de crédito concedido, parcelamentos, vencimentos
- **Pagamentos** — Registo de pagamentos parciais e totais
- **Score Engine** — Pontuação 0–100 com cache Redis e recálculo automático
- **Rede de Reputação** — Detecção cross-store de clientes problemáticos
- **Seguro** — Apólices Básico/Intermédio/Premium para dívidas
- **Kixikila** — Gestão de poupança colectiva rotativa
- **Microcrédito** — Empréstimos com aprovação baseada em score
- **Notificações** — SMS, WhatsApp, Email

### Autenticação
Todos os endpoints (excepto /auth/*) requerem Bearer token JWT.
Inclua o header: \`Authorization: Bearer <access_token>\`

### Estrutura de resposta
\`\`\`json
{
  "success": true,
  "data": { ... },
  "timestamp": "2026-04-06T12:00:00.000Z"
}
\`\`\`
      `,
    )
    .setVersion('1.0.0')
    .setContact('Crédito Invisível', 'https://credito-invisivel.ao', 'api@credito-invisivel.ao')
    .setLicense('Proprietary', '')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'JWT access token' },
      'JWT-auth',
    )
    .addTag('Auth', 'Registo, login e gestão de tokens')
    .addTag('Stores', 'Perfil e métricas da loja')
    .addTag('Customers', 'Gestão de clientes e pesquisa na rede')
    .addTag('Debts', 'Fiado digital — criação e acompanhamento')
    .addTag('Payments', 'Registo de pagamentos')
    .addTag('Score', 'Score de confiança e leaderboard')
    .addTag('Insurance', 'Seguros de crédito')
    .addTag('Kixikila', 'Poupança colectiva rotativa')
    .addTag('Loans', 'Microcrédito')
    .addTag('Notifications', 'SMS, WhatsApp e alertas')
    .addServer('http://localhost:3001', 'Desenvolvimento local')
    .addServer('https://api.credito-invisivel.ao', 'Produção')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
    customSiteTitle: 'Crédito Invisível — API Docs',
    customCss: `
      .swagger-ui .topbar { background: #0A0A0B; border-bottom: 1px solid #2A2A30; }
      .swagger-ui .topbar-wrapper img { display: none; }
      .swagger-ui .topbar-wrapper::before { content: 'Crédito Invisível API'; color: #C8A96E; font-weight: bold; font-size: 1.2rem; }
    `,
  });
}
