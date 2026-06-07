// pages/api/checar-pagamento.js
export default async function handler(req, res) {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'ID obrigatório' });

  try {
    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
      headers: {
        'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      },
    });

    const data = await mpRes.json();
    return res.status(200).json({ status: data.status });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao checar pagamento' });
  }
}
