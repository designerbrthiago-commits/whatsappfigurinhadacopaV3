# Figurinha Copa 2026 — Sistema de Vendas

## Como fazer o deploy no Vercel

### 1. Suba o projeto para o GitHub
```bash
git init
git add .
git commit -m "primeiro commit"
git remote add origin https://github.com/SEU_USUARIO/figurinha-copa.git
git push -u origin main
```

### 2. Importe no Vercel
- Acesse vercel.com → Add New Project
- Conecte seu repositório GitHub
- Clique em Deploy

### 3. Configure as variáveis de ambiente no Vercel
Em Settings → Environment Variables, adicione:

| Variável | Valor |
|----------|-------|
| `MP_ACCESS_TOKEN` | Seu token de PRODUÇÃO do Mercado Pago (APP_USR-...) |
| `WHATSAPP_NUMBER` | `5513996168191` |
| `NEXT_PUBLIC_BASE_URL` | `https://seu-site.vercel.app` |
| `CALLMEBOT_API_KEY` | Sua API Key do CallMeBot (veja abaixo) |

### 4. Configure o CallMeBot (para receber no WhatsApp)
O CallMeBot é gratuito e envia mensagens no seu WhatsApp:

1. Salve o contato: +34 644 65 21 68
2. Envie a mensagem: `I allow callmebot to send me messages`
3. Você vai receber sua API Key em poucos minutos
4. Cole essa API Key na variável `CALLMEBOT_API_KEY` do Vercel

### 5. Configure o Webhook no Mercado Pago
Após o deploy:
1. Acesse mercadopago.com.br/developers
2. Sua aplicação → Webhooks
3. URL: `https://seu-site.vercel.app/api/webhook`
4. Eventos: `payment`

### 6. Token de Produção
**IMPORTANTE**: Troque o token de teste pelo de produção antes de receber pagamentos reais.
- Vá em Credenciais de produção
- Copie o Access Token (começa com APP_USR-...)
- Cole na variável MP_ACCESS_TOKEN do Vercel

## Como funciona

1. Mãe acessa o site
2. Escolhe time e dados da criança
3. Envia foto
4. Paga R$12,90 via PIX
5. **Você recebe notificação no WhatsApp com todos os dados**
6. Acesse `/admin` (senha: figurinha2026) para ver pedidos e baixar a foto
7. Você faz a figurinha e envia para a mãe pelo WhatsApp dela

## Painel Admin
Acesse: `https://seu-site.vercel.app/admin`
Senha padrão: `figurinha2026`

**Mude a senha** adicionando a variável `NEXT_PUBLIC_ADMIN_SENHA` no Vercel.

## Observação importante
Os pedidos ficam salvos em memória (enquanto o servidor está rodando).
Para uma solução mais robusta em produção, considere adicionar um banco de dados 
como PlanetScale, Supabase ou MongoDB Atlas (todos têm plano gratuito).
