import { useState, useRef } from 'react';
import Head from 'next/head';

const STEPS = ['time', 'dados', 'foto', 'pagamento'];

export default function Home() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    time: '',
    nome: '',
    nascimento: '',
    clube: '',
    genero: 'menino',
    foto: null,
    fotoPreview: null,
    fotoBase64: null,
  });
  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState(null);
  const [pago, setPago] = useState(false);
  const fileRef = useRef();

  const times = [
    { id: 'flamengo', nome: 'Flamengo', cor: '#E72C2C' },
    { id: 'corinthians', nome: 'Corinthians', cor: '#000000' },
    { id: 'palmeiras', nome: 'Palmeiras', cor: '#006437' },
    { id: 'sao-paulo', nome: 'São Paulo', cor: '#E72C2C' },
    { id: 'santos', nome: 'Santos', cor: '#000000' },
    { id: 'gremio', nome: 'Grêmio', cor: '#2D5FA6' },
    { id: 'internacional', nome: 'Internacional', cor: '#D4001A' },
    { id: 'atletico-mg', nome: 'Atlético-MG', cor: '#000000' },
    { id: 'cruzeiro', nome: 'Cruzeiro', cor: '#003087' },
    { id: 'vasco', nome: 'Vasco', cor: '#000000' },
    { id: 'fluminense', nome: 'Fluminense', cor: '#8B0000' },
    { id: 'brasil', nome: 'Seleção Brasil', cor: '#009C3B' },
    { id: 'outro', nome: 'Outro time', cor: '#666666' },
  ];

  function handleFoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(f => ({ ...f, foto: file, fotoPreview: preview, fotoBase64: ev.target.result }));
    };
    reader.readAsDataURL(file);
  }

  async function gerarPix() {
    setLoading(true);
    try {
      const res = await fetch('/api/criar-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: form.nome,
          nascimento: form.nascimento,
          time: form.time,
          clube: form.clube,
          genero: form.genero,
          fotoBase64: form.fotoBase64,
        }),
      });
      const data = await res.json();
      if (data.qr_code) {
        setPixData(data);
        setStep(3);
        verificarPagamento(data.payment_id);
      } else {
        alert('Erro ao gerar PIX. Tente novamente.');
      }
    } catch (err) {
      alert('Erro de conexão. Tente novamente.');
    }
    setLoading(false);
  }

  function verificarPagamento(paymentId) {
    const interval = setInterval(async () => {
      const res = await fetch(`/api/checar-pagamento?id=${paymentId}`);
      const data = await res.json();
      if (data.status === 'approved') {
        clearInterval(interval);
        setPago(true);
      }
    }, 5000);
    setTimeout(() => clearInterval(interval), 600000);
  }

  function copiarPix() {
    navigator.clipboard.writeText(pixData.qr_code);
    alert('Código PIX copiado!');
  }

  const progresso = ((step) / 3) * 100;

  return (
    <>
      <Head>
        <title>Figurinha da Copa 2026 — Personalizada</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
      </Head>

      <div className="app">
        {/* Header */}
        <header>
          <div className="logo">⚽ FIGURINHA DA COPA</div>
          <div className="preco">R$ 12,90</div>
        </header>

        {/* Progress */}
        {step < 3 && (
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progresso}%` }} />
          </div>
        )}

        <main>
          {/* STEP 0 — Time */}
          {step === 0 && (
            <div className="card animate-in">
              <div className="step-badge">Etapa 1 de 3</div>
              <h1>Qual o time do <span className="destaque">craque?</span></h1>
              <p className="subtitulo">Escolha o time favorito da criança</p>

              <div className="genero-toggle">
                <button
                  className={form.genero === 'menino' ? 'active' : ''}
                  onClick={() => setForm(f => ({ ...f, genero: 'menino' }))}
                >👦 Menino</button>
                <button
                  className={form.genero === 'menina' ? 'active' : ''}
                  onClick={() => setForm(f => ({ ...f, genero: 'menina' }))}
                >👧 Menina</button>
              </div>

              <div className="times-grid">
                {times.map(t => (
                  <button
                    key={t.id}
                    className={`time-btn ${form.time === t.nome ? 'selected' : ''}`}
                    onClick={() => setForm(f => ({ ...f, time: t.nome }))}
                    style={form.time === t.nome ? { borderColor: t.cor, background: t.cor + '18' } : {}}
                  >
                    {t.nome}
                  </button>
                ))}
              </div>

              <button
                className="btn-primary"
                disabled={!form.time}
                onClick={() => setStep(1)}
              >
                Continuar →
              </button>
            </div>
          )}

          {/* STEP 1 — Dados */}
          {step === 1 && (
            <div className="card animate-in">
              <div className="step-badge">Etapa 2 de 3</div>
              <h1>Dados do <span className="destaque">craque</span></h1>
              <p className="subtitulo">Vão aparecer na figurinha oficial</p>

              <div className="form-group">
                <label>Nome completo</label>
                <input
                  type="text"
                  placeholder="Ex: João Silva"
                  value={form.nome}
                  onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                  maxLength={25}
                />
              </div>

              <div className="form-group">
                <label>Data de nascimento</label>
                <input
                  type="date"
                  value={form.nascimento}
                  onChange={e => setForm(f => ({ ...f, nascimento: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Clube (opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: Escolinha do Bairro"
                  value={form.clube}
                  onChange={e => setForm(f => ({ ...f, clube: e.target.value }))}
                  maxLength={25}
                />
              </div>

              <div className="btn-row">
                <button className="btn-secondary" onClick={() => setStep(0)}>← Voltar</button>
                <button
                  className="btn-primary"
                  disabled={!form.nome || !form.nascimento}
                  onClick={() => setStep(2)}
                >
                  Continuar →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 — Foto */}
          {step === 2 && (
            <div className="card animate-in">
              <div className="step-badge">Etapa 3 de 3</div>
              <h1>Foto do <span className="destaque">craque</span></h1>
              <p className="subtitulo">Foto do rosto, de frente, com boa iluminação</p>

              <div className="foto-area" onClick={() => fileRef.current.click()}>
                {form.fotoPreview ? (
                  <img src={form.fotoPreview} alt="Preview" className="foto-preview" />
                ) : (
                  <div className="foto-placeholder">
                    <span className="foto-icon">📸</span>
                    <span>Toque para escolher a foto</span>
                  </div>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: 'none' }}
                onChange={handleFoto}
              />

              <div className="dicas">
                <p>✅ Rosto de frente, olhando para câmera</p>
                <p>✅ Boa iluminação — luz natural funciona bem</p>
                <p>✅ Sem boné, óculos escuros ou mão na frente</p>
                <p>✅ Só a criança na foto</p>
              </div>

              <div className="btn-row">
                <button className="btn-secondary" onClick={() => setStep(1)}>← Voltar</button>
                <button
                  className="btn-primary"
                  disabled={!form.foto || loading}
                  onClick={gerarPix}
                >
                  {loading ? 'Gerando PIX...' : 'Gerar PIX R$12,90 →'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — PIX */}
          {step === 3 && !pago && pixData && (
            <div className="card animate-in">
              <div className="pix-header">
                <span className="pix-icon">💚</span>
                <h1>Pague com <span className="destaque">PIX</span></h1>
              </div>
              <p className="subtitulo">Aprovação instantânea — sua figurinha fica pronta em minutos!</p>

              <div className="qr-container">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(pixData.qr_code)}`} alt="QR Code PIX" className="qr-code" />
              </div>

              <div className="valor-destaque">R$ 12,90</div>

              <button className="btn-copiar" onClick={copiarPix}>
                📋 Copiar código PIX
              </button>

              <div className="aguardando">
                <div className="spinner" />
                <span>Aguardando pagamento...</span>
              </div>

              <p className="instrucao">
                Abra o app do seu banco → PIX → Copia e Cola ou QR Code
              </p>
            </div>
          )}

          {/* PAGO */}
          {pago && (
            <div className="card animate-in sucesso">
              <div className="sucesso-icon">🏆</div>
              <h1>Pagamento <span className="destaque">confirmado!</span></h1>
              <p className="subtitulo">
                Recebemos seu pedido! Em poucos minutos vamos te enviar a figurinha do <strong>{form.nome}</strong> pelo WhatsApp.
              </p>
              <div className="sucesso-info">
                <p>📱 Fique atento ao WhatsApp</p>
                <p>⚡ Entrega em até 10 minutos</p>
                <p>⭐ Figurinha em alta qualidade</p>
              </div>
            </div>
          )}
        </main>

        <footer>
          <p>🔒 Pagamento seguro via Mercado Pago · PIX ou Cartão</p>
          <p>Figurinha digital — envio por WhatsApp</p>
        </footer>
      </div>

      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Nunito', sans-serif;
          background: #0a0a0a;
          min-height: 100vh;
          color: #fff;
        }
        .app {
          max-width: 480px;
          margin: 0 auto;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(160deg, #0d1f0d 0%, #0a0a0a 50%, #1a1200 100%);
        }
        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background: rgba(255,255,255,0.04);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .logo {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px;
          letter-spacing: 2px;
          color: #FFD700;
        }
        .preco {
          background: #009C3B;
          color: #fff;
          font-weight: 800;
          font-size: 15px;
          padding: 4px 12px;
          border-radius: 20px;
        }
        .progress-bar {
          height: 3px;
          background: rgba(255,255,255,0.1);
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #009C3B, #FFD700);
          transition: width 0.4s ease;
        }
        main {
          flex: 1;
          padding: 24px 20px;
        }
        .card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          padding: 28px 24px;
        }
        .animate-in {
          animation: slideUp 0.4s ease;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .step-badge {
          display: inline-block;
          background: rgba(255,215,0,0.15);
          color: #FFD700;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 20px;
          margin-bottom: 16px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 32px;
          letter-spacing: 1px;
          line-height: 1.1;
          margin-bottom: 8px;
        }
        .destaque { color: #FFD700; }
        .subtitulo {
          color: rgba(255,255,255,0.6);
          font-size: 14px;
          margin-bottom: 24px;
        }
        .genero-toggle {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
        }
        .genero-toggle button {
          flex: 1;
          padding: 10px;
          border-radius: 12px;
          border: 1.5px solid rgba(255,255,255,0.15);
          background: transparent;
          color: rgba(255,255,255,0.6);
          font-family: 'Nunito', sans-serif;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }
        .genero-toggle button.active {
          border-color: #FFD700;
          background: rgba(255,215,0,0.12);
          color: #FFD700;
        }
        .times-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 24px;
          max-height: 280px;
          overflow-y: auto;
        }
        .time-btn {
          padding: 10px 8px;
          border-radius: 10px;
          border: 1.5px solid rgba(255,255,255,0.12);
          background: transparent;
          color: rgba(255,255,255,0.8);
          font-family: 'Nunito', sans-serif;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }
        .time-btn:hover { border-color: rgba(255,255,255,0.3); }
        .time-btn.selected { color: #fff; font-weight: 900; }
        .form-group {
          margin-bottom: 16px;
        }
        label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          color: rgba(255,255,255,0.7);
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        input[type="text"], input[type="date"] {
          width: 100%;
          padding: 13px 16px;
          border-radius: 12px;
          border: 1.5px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.06);
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 15px;
          font-weight: 600;
          outline: none;
          transition: border-color 0.2s;
        }
        input:focus { border-color: #FFD700; }
        input::placeholder { color: rgba(255,255,255,0.3); }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); }
        .btn-primary {
          width: 100%;
          padding: 16px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #009C3B, #00c44f);
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 8px;
        }
        .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,156,59,0.4); }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-secondary {
          padding: 16px 20px;
          border-radius: 14px;
          border: 1.5px solid rgba(255,255,255,0.15);
          background: transparent;
          color: rgba(255,255,255,0.7);
          font-family: 'Nunito', sans-serif;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }
        .btn-row {
          display: flex;
          gap: 10px;
          margin-top: 8px;
        }
        .btn-row .btn-primary { flex: 1; margin-top: 0; }
        .foto-area {
          border: 2px dashed rgba(255,215,0,0.3);
          border-radius: 16px;
          height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          margin-bottom: 16px;
          overflow: hidden;
          transition: border-color 0.2s;
        }
        .foto-area:hover { border-color: rgba(255,215,0,0.6); }
        .foto-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          color: rgba(255,255,255,0.5);
          font-size: 14px;
          font-weight: 600;
        }
        .foto-icon { font-size: 40px; }
        .foto-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .dicas {
          background: rgba(255,215,0,0.06);
          border-radius: 12px;
          padding: 14px;
          margin-bottom: 20px;
        }
        .dicas p {
          font-size: 13px;
          color: rgba(255,255,255,0.7);
          margin-bottom: 4px;
          font-weight: 600;
        }
        .pix-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }
        .pix-icon { font-size: 28px; }
        .qr-container {
          display: flex;
          justify-content: center;
          margin: 20px 0;
        }
        .qr-code {
          width: 200px;
          height: 200px;
          border-radius: 16px;
          background: #fff;
          padding: 8px;
        }
        .valor-destaque {
          text-align: center;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 48px;
          color: #FFD700;
          letter-spacing: 2px;
          margin-bottom: 16px;
        }
        .btn-copiar {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          border: 2px solid #009C3B;
          background: rgba(0,156,59,0.12);
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          margin-bottom: 20px;
          transition: all 0.2s;
        }
        .btn-copiar:hover { background: rgba(0,156,59,0.25); }
        .aguardando {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: rgba(255,255,255,0.6);
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.2);
          border-top-color: #009C3B;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .instrucao {
          text-align: center;
          font-size: 13px;
          color: rgba(255,255,255,0.4);
        }
        .sucesso { text-align: center; }
        .sucesso-icon { font-size: 64px; margin-bottom: 16px; }
        .sucesso-info {
          background: rgba(0,156,59,0.1);
          border: 1px solid rgba(0,156,59,0.3);
          border-radius: 16px;
          padding: 20px;
          margin-top: 20px;
        }
        .sucesso-info p {
          font-size: 15px;
          font-weight: 700;
          margin-bottom: 8px;
          color: rgba(255,255,255,0.85);
        }
        footer {
          padding: 16px 20px;
          text-align: center;
          border-top: 1px solid rgba(255,255,255,0.06);
        }
        footer p {
          font-size: 12px;
          color: rgba(255,255,255,0.35);
          margin-bottom: 2px;
        }
      `}</style>
    </>
  );
}
