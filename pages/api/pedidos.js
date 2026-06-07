// pages/api/pedidos.js
export default function handler(req, res) {
  const pedidos = global.pedidos || {};
  
  const lista = Object.values(pedidos)
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));

  return res.status(200).json({ pedidos: lista });
}
