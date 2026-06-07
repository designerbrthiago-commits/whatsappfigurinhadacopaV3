import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Admin() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [senha, setSenha] = useState('');
  const [autenticado, setAutenticado] = useState(false);

  function autenticar() {
    if (senha === process.env.NEXT_PUBLIC_ADMIN_SENHA || senha === 'figurinha2026') {
      setAutenticado(true);
      carregarPedidos();
    } else {
      alert('Senha incorreta');
    }
  }

  async function carregarPedidos() {
    setLoading(true);
    const res = await fetch('/api/pedidos');
    const data = await res.json();
    setPedidos(data.pedidos || []);
    setLoading(false);
  }

  function baixarFoto(pedido) {
    const link = document.createElement('a');
    link.href = pedido.fotoBase64;
    link.download = `foto-${pedido.nome.replace(/\s/g, '-')}.jpg`;
    link.click();
  }

  if (!autenticado) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ background: '#111', padding: 32, borderRadius: 16, border: '1px solid #222', textAlign: 'center', width: 300 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔐</div>
          <h2 style={{ color: '#FFD700', marginBottom: 20 }}>Painel Admin</h2>
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={e => setSenha(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && autenticar()}
            style={{ width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid #333', background: '#1a1a1a', color: '#fff', fontSize: 15, marginBottom: 12, outline: 'none' }}
          />
          <button
            onClick={autenticar}
            style={{ width: '100%', padding: 12, borderRadius: 10, border: 'none', background: '#009C3B', color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}
          >
            Entrar
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head><title>Admin — Figurinha Copa</title></Head>
      <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'sans-serif', padding: 20 }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h1 style={{ color: '#FFD700', fontSize: 24 }}>⚽ Pedidos</h1>
            <button onClick={carregarPedidos} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #333', background: '#1a1a1a', color: '#fff', cursor: 'pointer' }}>
              🔄 Atualizar
            </button>
          </div>

          {loading ? (
            <p style={{ color: '#666', textAlign: 'center' }}>Carregando...</p>
          ) : pedidos.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center' }}>Nenhum pedido ainda</p>
          ) : (
            pedidos.map((pedido, i) => (
              <div key={i} style={{ background: '#111', border: '1px solid #222', borderRadius: 16, padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: pedido.status === 'approved' ? '#00c44f' : '#FFD700', fontWeight: 700, fontSize: 12, marginBottom: 4, textTransform: 'uppercase' }}>
                      {pedido.status === 'approved' ? '✅ PAGO' : '⏳ PENDENTE'}
                    </div>
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>{pedido.nome}</div>
                    <div style={{ color: '#888', fontSize: 14 }}>📅 {pedido.nascimento}</div>
                    <div style={{ color: '#888', fontSize: 14 }}>⚽ {pedido.time}</div>
                    {pedido.clube && <div style={{ color: '#888', fontSize: 14 }}>🏟️ {pedido.clube}</div>}
                    <div style={{ color: '#888', fontSize: 14 }}>{pedido.genero === 'menino' ? '👦 Menino' : '👧 Menina'}</div>
                    <div style={{ color: '#555', fontSize: 12, marginTop: 8 }}>ID: {pedido.payment_id}</div>
                  </div>
                  {pedido.fotoBase64 && (
                    <img
                      src={pedido.fotoBase64}
                      alt="Foto"
                      style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, marginLeft: 16 }}
                    />
                  )}
                </div>
                {pedido.fotoBase64 && (
                  <button
                    onClick={() => baixarFoto(pedido)}
                    style={{ marginTop: 12, width: '100%', padding: '10px', borderRadius: 10, border: '1px solid #009C3B', background: 'rgba(0,156,59,0.1)', color: '#fff', cursor: 'pointer', fontWeight: 700 }}
                  >
                    📥 Baixar foto para fazer a figurinha
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
