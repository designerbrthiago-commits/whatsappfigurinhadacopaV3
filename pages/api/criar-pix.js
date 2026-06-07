// pages/api/criar-pix.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { nome, nascimento, time, clube, genero, fotoBase64 } = req.body;

  if (!nome || !nascimento || !time || !fotoBase64) {
    return res.status(400).json({ error: 'Dados incompletos' });
  }

  try {
    // Formatar data para exibição
    const [ano, mes, dia] = nascimento.split('-');
    const dataFormatada = `${dia}/${mes}/${ano}`;

    // Criar pagamento PIX via Mercado Pago
    const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        'X-Idempotency-Key': `figurinha-${Date.now()}-${Math.random()}`,
      },
      body: JSON.stringify({
        transaction_amount: 12.90,
        description: `Figurinha Copa 2026 — ${nome}`,
        payment_method_id: 'pix',
        payer: {
          email: 'cliente@figurinhacopa.com.br',
          first_name: nome.split(' ')[0],
          last_name: nome.split(' ').slice(1).join(' ') || 'Cliente',
          identification: {
            type: 'CPF',
            number: '00000000000',
          },
        },
        metadata: {
          nome,
          nascimento: dataFormatada,
          time,
          clube: clube || '',
          genero,
          foto: fotoBase64.substring(0, 100), // só referência
        },
        notification_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhook`,
      }),
    });

    const mpData = await mpRes.json();

    if (!mpData.point_of_interaction?.transaction_data?.qr_code) {
      console.error('MP Error:', JSON.stringify(mpData));
      return res.status(500).json({ error: 'Erro ao gerar PIX', details: mpData });
    }

    // Salvar dados do pedido temporariamente (em memória)
    // Em produção, usar um banco de dados
    global.pedidos = global.pedidos || {};
    global.pedidos[mpData.id] = {
      nome,
      nascimento: dataFormatada,
      time,
      clube: clube || '',
      genero,
      fotoBase64,
      payment_id: mpData.id,
      status: 'pending',
      criadoEm: new Date().toISOString(),
    };

    return res.status(200).json({
      payment_id: mpData.id,
      qr_code: mpData.point_of_interaction.transaction_data.qr_code,
      qr_code_base64: mpData.point_of_interaction.transaction_data.qr_code_base64,
    });

  } catch (err) {
    console.error('Erro criar PIX:', err);
    return res.status(500).json({ error: 'Erro interno' });
  }
}
