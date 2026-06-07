// pages/api/webhook.js

export const config = {
  api: {
    bodyParser: true,
  },
};

async function enviarWhatsApp(mensagem) {
  const numero = process.env.WHATSAPP_NUMBER; // 5513996168191
  const apiKey = process.env.CALLMEBOT_API_KEY;
  const msgEncoded = encodeURIComponent(mensagem);
  const url = `https://api.callmebot.com/whatsapp.php?phone=${numero}&text=${msgEncoded}&apikey=${apiKey}`;
  
  try {
    await fetch(url);
    console.log('WhatsApp enviado!');
  } catch (err) {
    console.error('Erro WhatsApp:', err);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { type, data } = req.body;

  // Mercado Pago envia notificação de pagamento
  if (type === 'payment' && data?.id) {
    const paymentId = data.id;

    try {
      // Buscar detalhes do pagamento no MP
      const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        },
      });

      const pagamento = await mpRes.json();

      if (pagamento.status === 'approved') {
        // Buscar dados do pedido salvo em memória
        const pedido = global.pedidos?.[paymentId];

        if (pedido && !pedido.notificado) {
          // Marcar como notificado para não duplicar
          global.pedidos[paymentId].notificado = true;
          global.pedidos[paymentId].status = 'approved';

          // Montar mensagem para WhatsApp
          const msg = [
            '🏆 NOVO PEDIDO PAGO!',
            '',
            `👤 Nome: ${pedido.nome}`,
            `📅 Nascimento: ${pedido.nascimento}`,
            `⚽ Time: ${pedido.time}`,
            pedido.clube ? `🏟️ Clube: ${pedido.clube}` : '',
            `${pedido.genero === 'menino' ? '👦' : '👧'} ${pedido.genero === 'menino' ? 'Menino' : 'Menina'}`,
            '',
            `💰 Pago: R$12,90`,
            `🆔 ID: ${paymentId}`,
            '',
            '📸 A foto foi recebida — acesse o painel para baixar.',
            '',
            `Painel: ${process.env.NEXT_PUBLIC_BASE_URL}/admin`,
          ].filter(Boolean).join('\n');

          await enviarWhatsApp(msg);
          console.log(`Pedido ${paymentId} aprovado e notificado!`);
        }
      }
    } catch (err) {
      console.error('Erro webhook:', err);
    }
  }

  // Mercado Pago exige resposta 200 rápida
  return res.status(200).json({ received: true });
}
