import { useState, useMemo, useEffect, createContext, useContext, useCallback } from "react";
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, LineChart, Line } from "recharts";

// ═══════════════════════════════════════════════════════════════════
// 1. GLOBAL STATE
// ═══════════════════════════════════════════════════════════════════
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

const PRODUTOS_INICIAIS = [
  { id:1, nome:"Blusa Cropped Onda",  skuBase:"BLU-CRP", categoria:"Blusas",   cores:["Rosa","Branco","Preto"], tamanhos:["P","M","G"], status:"ativo",   preco:89.90,  custo:32, imagens:3 },
  { id:2, nome:"Calça Wide Leg Mar",  skuBase:"CAL-WDL", categoria:"Calças",   cores:["Preto","Bege"],          tamanhos:["P","M","G","GG"], status:"ativo",preco:159.90, custo:58, imagens:5 },
  { id:3, nome:"Vestido Midi Praiana",skuBase:"VES-MDI", categoria:"Vestidos", cores:["Azul","Rosa"],           tamanhos:["P","M","G"], status:"rascunho", preco:199.90, custo:72, imagens:2 },
  { id:4, nome:"Short Surf Vibes",    skuBase:"SHT-SRF", categoria:"Shorts",   cores:["Branco","Azul","Verde"], tamanhos:["PP","P","M","G","GG"], status:"ativo", preco:79.90, custo:28, imagens:4 },
];

// Referências (base para o sistema de grades no atacado)
const REFERENCIAS_INICIAIS = [
  { id:1, skuBase:"BLU-CRP", nome:"Blusa Cropped Onda",   categoria:"Blusas",   grade:"adulto",   precoAtacado:55  },
  { id:2, skuBase:"CAL-WDL", nome:"Calça Wide Leg Mar",    categoria:"Calças",   grade:"adulto",   precoAtacado:75  },
  { id:3, skuBase:"VES-MDI", nome:"Vestido Midi Praiana",  categoria:"Vestidos", grade:"adulto",   precoAtacado:110 },
  { id:4, skuBase:"SHT-SRF", nome:"Short Surf Vibes",      categoria:"Shorts",   grade:"adulto",   precoAtacado:45  },
];

// Vendedores externos (representantes comerciais)
const VENDEDORES_INICIAIS = [
  { id:1, nome:"Rafael Costa",    regiao:"Norte",    telefone:"(85) 99999-0001", comissao:5  },
  { id:2, nome:"Juliana Mendes",  regiao:"Nordeste", telefone:"(81) 99999-0002", comissao:5  },
  { id:3, nome:"Marcos Andrade",  regiao:"Centro-Oeste", telefone:"(62) 99999-0003", comissao:4.5},
  { id:4, nome:"Patrícia Rocha",  regiao:"Sudeste",  telefone:"(11) 99999-0004", comissao:5  },
];

const ESTOQUE_INICIAL = [
  { id:1,  sku:"BLU-CRP-ROS-P",  produto:"Blusa Cropped Onda",  variacao:"Rosa / P",    categoria:"Blusas",   total:48, reservado:12, minimo:20, custo:32, localizacao:"A1-01", grade:"adulto" },
  { id:2,  sku:"BLU-CRP-ROS-M",  produto:"Blusa Cropped Onda",  variacao:"Rosa / M",    categoria:"Blusas",   total:61, reservado:8,  minimo:20, custo:32, localizacao:"A1-02", grade:"adulto" },
  { id:3,  sku:"BLU-CRP-BRA-P",  produto:"Blusa Cropped Onda",  variacao:"Branco / P",  categoria:"Blusas",   total:14, reservado:10, minimo:20, custo:32, localizacao:"A1-03", grade:"adulto" },
  { id:4,  sku:"CAL-WDL-PRT-M",  produto:"Calça Wide Leg Mar",  variacao:"Preto / M",   categoria:"Calças",   total:52, reservado:11, minimo:15, custo:58, localizacao:"B2-01", grade:"adulto" },
  { id:5,  sku:"CAL-WDL-BEG-M",  produto:"Calça Wide Leg Mar",  variacao:"Bege / M",    categoria:"Calças",   total:9,  reservado:6,  minimo:15, custo:58, localizacao:"B2-02", grade:"adulto" },
  { id:6,  sku:"VES-MDI-ROS-M",  produto:"Vestido Midi Praiana",variacao:"Rosa / M",    categoria:"Vestidos", total:2,  reservado:2,  minimo:10, custo:72, localizacao:"C1-01", grade:"adulto" },
  { id:7,  sku:"VES-MDI-AZL-P",  produto:"Vestido Midi Praiana",variacao:"Azul / P",    categoria:"Vestidos", total:0,  reservado:0,  minimo:10, custo:72, localizacao:"C1-02", grade:"adulto" },
  { id:8,  sku:"SHT-SRF-BRA-M",  produto:"Short Surf Vibes",    variacao:"Branco / M",  categoria:"Shorts",   total:88, reservado:14, minimo:25, custo:28, localizacao:"D3-01", grade:"adulto" },
  { id:9,  sku:"SHT-SRF-AZL-G",  produto:"Short Surf Vibes",    variacao:"Azul / G",    categoria:"Shorts",   total:44, reservado:9,  minimo:25, custo:28, localizacao:"D3-02", grade:"adulto" },
  { id:10, sku:"SHT-SRF-VRD-GG", produto:"Short Surf Vibes",    variacao:"Verde / GG",  categoria:"Shorts",   total:11, reservado:2,  minimo:25, custo:28, localizacao:"D3-03", grade:"adulto" },
];

const PEDIDOS_INICIAIS = [
  { id:"#ML-84921",  canal:"ML",      canalNome:"Mercado Livre", cliente:"Maria Silva",        valor:289.90, itens:[{sku:"BLU-CRP-ROS-P",nome:"Blusa Cropped – Rosa P",qtd:2,preco:89.95},{sku:"CAL-WDL-PRT-M",nome:"Calça Wide Leg – Preto M",qtd:1,preco:109.99}], status:"pago",     data:"2026-05-05T08:12:00", prioridade:true  },
  { id:"#SHP-32104", canal:"Shopee",  canalNome:"Shopee",        cliente:"João Pereira",       valor:154.50, itens:[{sku:"SHT-SRF-BRA-M",nome:"Short Surf Vibes – Branco M",qtd:1,preco:154.50}], status:"pago",     data:"2026-05-05T08:08:00", prioridade:false },
  { id:"#ATK-00891", canal:"Atacado", canalNome:"Atacado",       cliente:"Boutique Norte Ltda",valor:4200,   itens:[{sku:"BLU-CRP-BRA-P",nome:"Blusa Cropped – Branco P",qtd:12,preco:55},{sku:"CAL-WDL-PRT-M",nome:"Calça Wide Leg – Preto M",qtd:8,preco:75}], status:"financeiro", data:"2026-05-05T07:55:00", prioridade:false, vendedor:"Rafael Costa" },
  { id:"#TKT-09234", canal:"TikTok",  canalNome:"TikTok Shop",   cliente:"Ana Lima",           valor:198.00, itens:[{sku:"VES-MDI-ROS-M",nome:"Vestido Midi – Rosa M",qtd:1,preco:198}], status:"pago",     data:"2026-05-05T07:44:00", prioridade:true  },
  { id:"#ML-84890",  canal:"ML",      canalNome:"Mercado Livre", cliente:"Carlos Mendes",      valor:342.00, itens:[{sku:"SHT-SRF-AZL-G",nome:"Short Surf Vibes – Azul G",qtd:2,preco:171}], status:"enviado",  data:"2026-05-05T06:30:00", prioridade:false },
  { id:"#SHP-32090", canal:"Shopee",  canalNome:"Shopee",        cliente:"Fernanda Costa",     valor:89.90,  itens:[{sku:"BLU-CRP-ROS-M",nome:"Blusa Cropped – Rosa M",qtd:1,preco:89.90}], status:"enviado",  data:"2026-05-04T17:20:00", prioridade:false },
  { id:"#ML-84855",  canal:"ML",      canalNome:"Mercado Livre", cliente:"Roberto Gomes",      valor:520.00, itens:[{sku:"SHT-SRF-BRA-M",nome:"Short Surf Vibes – Branco M",qtd:3,preco:173.33}], status:"entregue", data:"2026-05-04T10:00:00", prioridade:false },
  { id:"#TKT-09200", canal:"TikTok",  canalNome:"TikTok Shop",   cliente:"Juliana Ramos",      valor:267.00, itens:[{sku:"CAL-WDL-BEG-M",nome:"Calça Wide Leg – Bege M",qtd:1,preco:267}], status:"cancelado",data:"2026-05-04T14:00:00", prioridade:false },
];

const CLIENTES_INICIAIS = [
  { id:1, tipo:"atacado",  nome:"Boutique Norte Ltda.", email:"compras@boutiquenorte.com.br", cidade:"Fortaleza",     uf:"CE", totalCompras:28, valorTotal:94800,  status:"ativo",        tags:["vip","pagamento-em-dia"] },
  { id:2, tipo:"atacado",  nome:"Moda Sul Eireli",      email:"marcos@modasul.com.br",        cidade:"Porto Alegre",  uf:"RS", totalCompras:41, valorTotal:187500, status:"ativo",        tags:["vip","grande-volume"]   },
  { id:3, tipo:"ecommerce",nome:"Maria Silva",           email:"maria.silva@gmail.com",        cidade:"São Paulo",     uf:"SP", totalCompras:7,  valorTotal:1890,   status:"ativo",        tags:["recorrente"]            },
  { id:4, tipo:"ecommerce",nome:"Ana Lima",              email:"ana.lima@outlook.com",         cidade:"Belo Horizonte",uf:"MG", totalCompras:3,  valorTotal:620,    status:"ativo",        tags:["tiktok"]                },
  { id:5, tipo:"atacado",  nome:"Fashion East ME",       email:"lucia@fashioneast.com",        cidade:"Rio de Janeiro",uf:"RJ", totalCompras:9,  valorTotal:38200,  status:"inadimplente", tags:["atraso-pagamento"]      },
];

const RECEITA_MENSAL = [
  { mes:"Nov", ml:41000, shopee:18000, tiktok:4000,  atacado:54000 },
  { mes:"Dez", ml:48000, shopee:22000, tiktok:8000,  atacado:61000 },
  { mes:"Jan", ml:52000, shopee:25000, tiktok:12000, atacado:58000 },
  { mes:"Fev", ml:47000, shopee:28000, tiktok:19000, atacado:72000 },
  { mes:"Mar", ml:61000, shopee:31000, tiktok:24000, atacado:65000 },
  { mes:"Abr", ml:58000, shopee:34000, tiktok:31000, atacado:80000 },
  { mes:"Mai", ml:67000, shopee:38000, tiktok:37000, atacado:74000 },
];

const MOVS_INICIAIS = [
  { id:1, tipo:"entrada", sku:"BLU-CRP-ROS-P", produto:"Blusa Cropped – Rosa P", qtd:50, saldo:48, motivo:"Compra fornecedor",  usuario:"Ana Paula", data:"2026-05-05T08:30:00", ref:"NF-001234" },
  { id:2, tipo:"saida",   sku:"CAL-WDL-PRT-M", produto:"Calça Wide Leg – Preto M",qtd:3, saldo:52, motivo:"Pedido #ML-84921",  usuario:"Sistema",   data:"2026-05-05T08:12:00", ref:"#ML-84921" },
  { id:3, tipo:"reserva", sku:"BLU-CRP-BRA-P", produto:"Blusa Cropped – Branco P",qtd:2, saldo:14, motivo:"Pedido #SHP-32104", usuario:"Sistema",   data:"2026-05-05T08:08:00", ref:"#SHP-32104"},
  { id:4, tipo:"ajuste",  sku:"VES-MDI-ROS-M", produto:"Vestido Midi – Rosa M",   qtd:-3,saldo:2,  motivo:"Inventário",        usuario:"Carlos",    data:"2026-05-04T17:00:00", ref:"AJU-0041"  },
];

// ─── Provider ─────────────────────────────────────────────────────────────────
function AppProvider({ children }) {
  const [pedidos,    setPedidos]    = useState(PEDIDOS_INICIAIS);
  const [estoque,    setEstoque]    = useState(ESTOQUE_INICIAL);
  const [produtos,   setProdutos]   = useState(PRODUTOS_INICIAIS);
  const [clientes,   setClientes]   = useState(CLIENTES_INICIAIS);
  const [movs,       setMovs]       = useState(MOVS_INICIAIS);
  const [referencias,setReferencias]= useState(REFERENCIAS_INICIAIS);
  const [vendedores, setVendedores] = useState(VENDEDORES_INICIAIS);
  const [notifs,     setNotifs]     = useState([]);
  const [alertas,    setAlertas]    = useState([]);
  const [alertasLidos, setAlertasLidos] = useState(new Set());

  // ── Motor de alertas automáticos ──────────────────────────────────
  const gerarAlertas = useCallback((est, peds) => {
    const novos = [];

    // 1. Estoque crítico / zerado
    est.forEach(e => {
      const disp = e.total - e.reservado;
      const nv   = nivelEstoque(e);
      if (nv === "zerado") {
        novos.push({ id:`alerta-zero-${e.id}`, tipo:"error", categoria:"estoque",
          titulo:"Estoque Zerado", msg:`${e.produto} – ${e.variacao} (${e.sku}) está sem estoque disponível.`,
          acao:"ir-estoque", acaoLabel:"Ver Estoque", ts: Date.now() });
      } else if (nv === "critico") {
        novos.push({ id:`alerta-crit-${e.id}`, tipo:"warning", categoria:"estoque",
          titulo:"Estoque Crítico", msg:`${e.produto} – ${e.variacao}: ${disp} un. disponíveis (mín: ${e.minimo}).`,
          acao:"ir-estoque", acaoLabel:"Ver Estoque", ts: Date.now() });
      }
    });

    // 2. Pedidos atacado parados há muito tempo (status financeiro)
    const pedidosParados = peds.filter(p =>
      p.canal === "Atacado" && p.status === "financeiro" &&
      (Date.now() - new Date(p.data).getTime()) > 2 * 24 * 60 * 60 * 1000
    );
    pedidosParados.forEach(p => {
      novos.push({ id:`alerta-parado-${p.id}`, tipo:"warning", categoria:"pedidos",
        titulo:"Pedido Aguardando Pagamento", msg:`${p.id} de ${p.cliente} está aguardando pagamento há mais de 2 dias.`,
        acao:"ir-pedidos", acaoLabel:"Ver Pedidos", ts: Date.now() });
    });

    // 3. Pedidos e-commerce sem movimentação (pago, mas não enviado)
    const semEnvio = peds.filter(p =>
      p.canal !== "Atacado" && p.status === "pago" &&
      (Date.now() - new Date(p.data).getTime()) > 1 * 24 * 60 * 60 * 1000
    );
    semEnvio.forEach(p => {
      novos.push({ id:`alerta-envio-${p.id}`, tipo:"info", categoria:"pedidos",
        titulo:"Pedido Pago Sem Envio", msg:`${p.id} (${p.canal}) pago há mais de 1 dia e ainda não foi enviado.`,
        acao:"ir-pedidos", acaoLabel:"Ver Pedidos", ts: Date.now() });
    });

    // 4. Resumo geral positivo se tudo OK
    if (novos.length === 0) {
      novos.push({ id:"alerta-ok", tipo:"success", categoria:"geral",
        titulo:"Tudo em Ordem!", msg:"Estoque, pedidos e operações sem alertas pendentes.",
        acao:null, acaoLabel:null, ts: Date.now() });
    }

    setAlertas(novos);
  }, []);

  // Gerar alertas ao montar e quando estoque/pedidos mudam
  useEffect(() => {
    gerarAlertas(ESTOQUE_INICIAL, PEDIDOS_INICIAIS);
  }, []);

  const kpis = useMemo(() => {
    const ativos         = pedidos.filter(p => p.status !== "cancelado");
    const receitaHoje    = ativos.filter(p => p.data.startsWith("2026-05-05")).reduce((s,p)=>s+p.valor,0);
    const pedidosHoje    = ativos.filter(p => p.data.startsWith("2026-05-05")).length;
    const aExpedir       = pedidos.filter(p => p.canal === "Atacado" && !["aprovado","cancelado"].includes(p.status)).length;
    const estoquesCrit   = estoque.filter(e => (e.total-e.reservado) < e.minimo).length;
    const receitaTotal   = ativos.reduce((s,p)=>s+p.valor,0);
    const receitaPorCanal= ativos.reduce((acc,p)=>{ acc[p.canal]=(acc[p.canal]||0)+p.valor; return acc; },{});
    const totalProdutos  = produtos.length;
    const totalSkus      = estoque.length;
    return { receitaHoje, pedidosHoje, aExpedir, estoquesCrit, receitaTotal, receitaPorCanal, totalProdutos, totalSkus, totalClientes: clientes.length };
  }, [pedidos, estoque, produtos, clientes]);

  const addNotif = useCallback((msg, tipo="info", titulo="") => {
    const id = Date.now() + Math.random();
    setNotifs(prev => [...prev, { id, msg, tipo, titulo }]);
    setTimeout(() => setNotifs(prev => prev.filter(n => n.id !== id)), 5000);
  }, []);

  const removeNotif = useCallback((id) => {
    setNotifs(prev => prev.filter(n => n.id !== id));
  }, []);

  const marcarAlertaLido = useCallback((id) => {
    setAlertasLidos(prev => new Set([...prev, id]));
  }, []);

  const marcarTodosLidos = useCallback(() => {
    setAlertasLidos(new Set(alertas.map(a => a.id)));
  }, [alertas]);

  const alertasNaoLidos = useMemo(() =>
    alertas.filter(a => !alertasLidos.has(a.id) && a.tipo !== "success"),
  [alertas, alertasLidos]);

  const atualizarStatusPedido = useCallback((pedidoId, novoStatus) => {
    setPedidos(prev => prev.map(p => p.id !== pedidoId ? p : { ...p, status: novoStatus }));
    addNotif(`Pedido ${pedidoId} atualizado para "${novoStatus}"`, "success");
  }, [addNotif]);

  const adicionarPedido = useCallback((pedido) => {
    const isAtacado = pedido.canal === "Atacado";
    const novo = { ...pedido, id: isAtacado?`ATK-${Date.now()}`:`#NEW-${Date.now()}`, data:new Date().toISOString(), status: isAtacado?"financeiro":"pago" };
    setPedidos(prev => [novo, ...prev]);
    setEstoque(prev => prev.map(e => {
      const item = novo.itens?.find(i => i.sku === e.sku);
      return item ? { ...e, reservado: e.reservado + item.qtd } : e;
    }));
    addNotif(`Novo pedido ${novo.id} criado!`, "success", "Pedido Criado");
    return novo;
  }, [addNotif]);

  const movimentarEstoque = useCallback(({ estoqueId, tipo, qtd, motivo, ref }) => {
    let skuMov = ""; let prodMov = "";
    setEstoque(prev => prev.map(e => {
      if (e.id !== estoqueId) return e;
      skuMov  = e.sku;
      prodMov = `${e.produto} – ${e.variacao}`;
      const novoTotal = tipo === "entrada" ? e.total + qtd : Math.max(0, e.total - qtd);
      const novoRes   = tipo === "reserva" ? e.reservado + qtd : e.reservado;
      return { ...e, total: novoTotal, reservado: novoRes };
    }));
    setMovs(prev => [{ id:Date.now(), tipo, sku:skuMov, produto:prodMov, qtd:tipo==="saida"?-qtd:qtd, saldo:0, motivo, usuario:"Você", data:new Date().toISOString(), ref:ref||"—" }, ...prev]);
    addNotif(`Estoque: ${tipo} de ${qtd} un. em ${skuMov}`, "success", "Movimentação");
  }, [addNotif]);

  const adicionarProduto = useCallback((produto) => {
    const novo = { ...produto, id: Date.now(), status:"ativo", imagens:0 };
    setProdutos(prev => [novo, ...prev]);
    addNotif(`Produto "${produto.nome}" cadastrado!`, "success", "Novo Produto");
  }, [addNotif]);

  const adicionarVendedor = useCallback((v) => {
    setVendedores(prev => [...prev, { ...v, id: Date.now() }]);
    addNotif(`Vendedor "${v.nome}" cadastrado!`, "success");
  }, [addNotif]);

  const adicionarReferencia = useCallback((ref) => {
    setReferencias(prev => [{ ...ref, id: Date.now() }, ...prev]);
    addNotif(`Referência "${ref.nome}" cadastrada!`, "success");
  }, [addNotif]);

  return (
    <AppContext.Provider value={{ pedidos, estoque, produtos, clientes, movs, referencias, vendedores, kpis, receitaMensal:RECEITA_MENSAL, atualizarStatusPedido, adicionarPedido, movimentarEstoque, adicionarProduto, adicionarReferencia, adicionarVendedor, addNotif, removeNotif, notifs, alertas, alertasNaoLidos, marcarAlertaLido, marcarTodosLidos }}>
      {children}
    </AppContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 2. HELPERS & SHARED CONFIG
// ═══════════════════════════════════════════════════════════════════
const fmtBRL  = v => `R$ ${Number(v).toLocaleString("pt-BR",{minimumFractionDigits:2})}`;
const fmtDate = d => new Date(d).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
const fmtShort= v => v>=1000?`${(v/1000).toFixed(0)}k`:String(v);

const CANAL_CFG = {
  ML:      { label:"Mercado Livre", bg:"#fffbeb", text:"#92400e", border:"#fcd34d", dot:"#f59e0b", cor:"#f59e0b", icon:"🛍️" },
  Shopee:  { label:"Shopee",        bg:"#fff7ed", text:"#9a3412", border:"#fb923c", dot:"#f97316", cor:"#f97316", icon:"🟠" },
  TikTok:  { label:"TikTok Shop",   bg:"#f5f3ff", text:"#5b21b6", border:"#c4b5fd", dot:"#8b5cf6", cor:"#8b5cf6", icon:"🎵" },
  Atacado: { label:"Atacado",       bg:"#fefce8", text:"#854d0e", border:"#fde047", dot:"#eab308", cor:"#eab308", icon:"🏭" },
};

const STATUS_CFG = {
  // ── E-commerce (sem fluxo interno) ──
  pago:      { label:"Pago",      bg:"#f0fdf4", text:"#15803d", border:"#86efac", dot:"#22c55e" },
  enviado:   { label:"Enviado",   bg:"#eff6ff", text:"#1d4ed8", border:"#93c5fd", dot:"#3b82f6" },
  entregue:  { label:"Entregue",  bg:"#f5f3ff", text:"#5b21b6", border:"#c4b5fd", dot:"#8b5cf6" },
  cancelado: { label:"Cancelado", bg:"#fafafa", text:"#71717a", border:"#d4d4d8", dot:"#a1a1aa" },
  // ── Atacado — fluxo de produção ──
  financeiro: { label:"Financeiro", bg:"#fefce8", text:"#854d0e", border:"#fde047", dot:"#eab308", atacado:true },
  corte:      { label:"Corte",      bg:"#fff7ed", text:"#9a3412", border:"#fdba74", dot:"#f97316", atacado:true },
  costura:    { label:"Costura",    bg:"#fdf4ff", text:"#6b21a8", border:"#e879f9", dot:"#a855f7", atacado:true },
  embalagem:  { label:"Embalagem",  bg:"#eff6ff", text:"#1e40af", border:"#93c5fd", dot:"#3b82f6", atacado:true },
  expedicao:  { label:"Expedição",  bg:"#fef2f2", text:"#dc2626", border:"#fca5a5", dot:"#ef4444", atacado:true },
  aprovado:   { label:"Enviado",    bg:"#f0fdf4", text:"#15803d", border:"#86efac", dot:"#22c55e", atacado:true },
  // legacy
  expedir:   { label:"Expedir",   bg:"#fef2f2", text:"#dc2626", border:"#fca5a5", dot:"#ef4444" },
};

// Fluxo ordenado do atacado
const FLUXO_ATACADO = ["financeiro","corte","costura","embalagem","expedicao","aprovado"];
const FLUXO_ATACADO_CFG = [
  { key:"financeiro", label:"Financeiro", icon:"💰" },
  { key:"corte",      label:"Corte",      icon:"✂️"  },
  { key:"costura",    label:"Costura",    icon:"🧵"  },
  { key:"embalagem",  label:"Embalagem",  icon:"📦"  },
  { key:"expedicao",  label:"Expedição",  icon:"🚚"  },
  { key:"aprovado",   label:"Enviado",    icon:"✅"  },
];

const TIPO_MOV_CFG = {
  entrada:      { label:"Entrada",       bg:"#f0fdf4", text:"#15803d", border:"#86efac", icon:"↓" },
  saida:        { label:"Saída",         bg:"#fef2f2", text:"#dc2626", border:"#fca5a5", icon:"↑" },
  reserva:      { label:"Reserva",       bg:"#eff6ff", text:"#1d4ed8", border:"#93c5fd", icon:"🔒"},
  ajuste:       { label:"Ajuste",        bg:"#fefce8", text:"#854d0e", border:"#fde047", icon:"⚙" },
  transferencia:{ label:"Transferência", bg:"#f5f3ff", text:"#5b21b6", border:"#c4b5fd", icon:"⇄" },
};

const CORES_PADRAO = [
  {nome:"Rosa",hex:"#ec4899"},{nome:"Branco",hex:"#f5f5f5"},{nome:"Preto",hex:"#1a1a1a"},
  {nome:"Azul",hex:"#3b82f6"},{nome:"Bege",hex:"#d4a97a"}, {nome:"Verde",hex:"#22c55e"},
  {nome:"Amarelo",hex:"#eab308"},{nome:"Cinza",hex:"#9ca3af"},{nome:"Lilás",hex:"#a78bfa"},
];
const TAMANHOS = ["PP","P","M","G","GG","XGG"];
const CATEGORIAS = ["Blusas","Calças","Vestidos","Shorts","Saias","Conjuntos","Moda Praia"];

// ─── Sistema de Grades ────────────────────────────────────────────
const GRADES = {
  infantil: {
    label:"Infantil", icon:"🧒",
    tamanhos:["4","6","8"],
    proporcoes:[1,1,1],
    cor:{ bg:"#eff6ff", text:"#1d4ed8", border:"#93c5fd" },
  },
  juvenil: {
    label:"Juvenil", icon:"🧑",
    tamanhos:["10","12","14","16"],
    proporcoes:[1,1,1,1],
    cor:{ bg:"#f5f3ff", text:"#5b21b6", border:"#c4b5fd" },
  },
  adulto: {
    label:"Adulto", icon:"👤",
    tamanhos:["P","M","G","GG"],
    proporcoes:[1,2,2,1],
    cor:{ bg:"#f0fdf4", text:"#15803d", border:"#86efac" },
  },
  plus: {
    label:"Plus Size", icon:"✨",
    tamanhos:["G1","G2","G3"],
    proporcoes:[1,1,1],
    cor:{ bg:"#fef9c3", text:"#854d0e", border:"#fde68a" },
  },
};

// Total de unidades de 1 grade (soma das proporções)
const gradeTotalUnidades = (gradeKey) => {
  const g = GRADES[gradeKey]; if(!g) return 0;
  return g.proporcoes.reduce((s,p)=>s+p, 0);
};

// Distribui nPecas proporcionalmente. Retorna [{tamanho, qtd}]
// A unidade base é: nPecas / somaProporcoes * proporcaoDoTamanho
const distribuirGrade = (gradeKey, nPecas) => {
  const g = GRADES[gradeKey]; if(!g || !nPecas) return [];
  const somaProps = g.proporcoes.reduce((s,p)=>s+p, 0);
  return g.tamanhos.map((tam,i) => ({
    tamanho: tam,
    qtd: Math.round((nPecas / somaProps) * g.proporcoes[i]),
  }));
};

// Verifica se nPecas é múltiplo exato da grade
const gradeExata = (gradeKey, nPecas) => {
  const g = GRADES[gradeKey]; if(!g || !nPecas) return false;
  const somaProps = g.proporcoes.reduce((s,p)=>s+p, 0);
  return nPecas % somaProps === 0;
};

// Número de grades inteiras em nPecas
const numGrades = (gradeKey, nPecas) => {
  const g = GRADES[gradeKey]; if(!g || !nPecas) return 0;
  const somaProps = g.proporcoes.reduce((s,p)=>s+p, 0);
  return Math.floor(nPecas / somaProps);
};


const nivelEstoque = e => {
  const disp = e.total - e.reservado;
  if (e.total === 0) return "zerado";
  if (disp <= 0 || disp < e.minimo * 0.5) return "critico";
  if (disp < e.minimo) return "baixo";
  return "ok";
};
const NIVEL_CFG = {
  ok:     { label:"OK",      bg:"#f0fdf4", text:"#15803d", bar:"#22c55e" },
  baixo:  { label:"Baixo",   bg:"#fefce8", text:"#854d0e", bar:"#eab308" },
  critico:{ label:"Crítico", bg:"#fef2f2", text:"#dc2626", bar:"#ef4444" },
  zerado: { label:"Zerado",  bg:"#fafafa", text:"#71717a", bar:"#d4d4d8" },
};

const Badge = ({ cfg, small, children }) => (
  <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:small?"2px 7px":"4px 10px",borderRadius:6,border:`1px solid ${cfg.border}`,background:cfg.bg,color:cfg.text,fontSize:small?11:12,fontWeight:700,whiteSpace:"nowrap" }}>
    {cfg.dot && <span style={{ width:6,height:6,borderRadius:"50%",background:cfg.dot,flexShrink:0 }}/>}
    {children}
  </span>
);

// ═══════════════════════════════════════════════════════════════════
// 3. SIDEBAR + TOPBAR + TOASTS
// ═══════════════════════════════════════════════════════════════════
const NAV = [
  { key:"dashboard",    icon:"⊞",  label:"Dashboard"   },
  { key:"pedidos",      icon:"🛒", label:"Pedidos"      },
  { key:"produtos",     icon:"📦", label:"Produtos"     },
  { key:"estoque",      icon:"🗃️", label:"Estoque"      },
  { key:"marketplaces", icon:"🔗", label:"Marketplaces" },
  { key:"clientes",     icon:"👥", label:"Clientes"     },
  { key:"relatorios",   icon:"📊", label:"Relatórios"   },
];

function Sidebar({ page, setPage, collapsed, setCollapsed }) {
  const { kpis } = useApp();
  return (
    <div style={{ width:collapsed?64:220,background:"#0f172a",display:"flex",flexDirection:"column",transition:"width 0.25s",flexShrink:0,height:"100vh",position:"sticky",top:0 }}>
      <div style={{ padding:"22px 16px 16px",borderBottom:"1px solid #1e293b",display:"flex",alignItems:"center",gap:10 }}>
        <div style={{ width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#f97316,#fb923c)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0 }}>🌊</div>
        {!collapsed&&<div><div style={{ color:"#fff",fontWeight:900,fontSize:14 }}>Dona Onda</div><div style={{ color:"#475569",fontSize:11 }}>Hub de Gestão</div></div>}
      </div>
      <div style={{ flex:1,padding:"10px 8px",display:"flex",flexDirection:"column",gap:2,overflowY:"auto" }}>
        {NAV.map(n => {
          const active = page===n.key;
          const badge  = n.key==="pedidos"?kpis.aExpedir:n.key==="estoque"?kpis.estoquesCrit:0;
          return (
            <button key={n.key} onClick={()=>setPage(n.key)} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,border:"none",cursor:"pointer",width:"100%",background:active?"#1e293b":"transparent",color:active?"#f97316":"#94a3b8",fontSize:13,fontWeight:active?700:400,transition:"all 0.15s" }}>
              <span style={{ fontSize:16,flexShrink:0 }}>{n.icon}</span>
              {!collapsed&&<span>{n.label}</span>}
              {badge>0&&<span style={{ marginLeft:"auto",minWidth:18,height:18,borderRadius:9,background:"#ef4444",color:"#fff",fontSize:10,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 4px" }}>{badge}</span>}
            </button>
          );
        })}
      </div>
      {!collapsed&&(
        <div style={{ padding:"12px 16px",borderTop:"1px solid #1e293b" }}>
          <div style={{ color:"#475569",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8 }}>Canais Online</div>
          {[{n:"Mercado Livre",c:"#3b82f6"},{n:"Shopee",c:"#f97316"},{n:"TikTok Shop",c:"#8b5cf6"}].map(ch=>(
            <div key={ch.n} style={{ display:"flex",alignItems:"center",gap:8,marginBottom:5 }}>
              <div style={{ width:7,height:7,borderRadius:"50%",background:ch.c,boxShadow:`0 0 6px ${ch.c}` }}/>
              <span style={{ color:"#64748b",fontSize:11 }}>{ch.n}</span>
              <span style={{ marginLeft:"auto",color:"#22c55e",fontSize:10 }}>●</span>
            </div>
          ))}
        </div>
      )}
      <button onClick={()=>setCollapsed(c=>!c)} style={{ margin:8,padding:8,borderRadius:8,border:"none",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:13 }}>
        {collapsed?"▶":"◀"}
      </button>
    </div>
  );
}

function Topbar({ page, notifs }) {
  const label = NAV.find(n=>n.key===page)?.label||"";
  const [showUserMenu,   setShowUserMenu]   = useState(false);
  const [showAlertPanel, setShowAlertPanel] = useState(false);
  const { alertas, alertasNaoLidos, marcarAlertaLido, marcarTodosLidos } = useApp();

  const ALERTA_CFG = {
    error:   { cor:"#ef4444", bg:"#fef2f2", border:"#fca5a5", icon:"🔴" },
    warning: { cor:"#f59e0b", bg:"#fefce8", border:"#fde047", icon:"🟡" },
    info:    { cor:"#3b82f6", bg:"#eff6ff", border:"#93c5fd", icon:"🔵" },
    success: { cor:"#22c55e", bg:"#f0fdf4", border:"#86efac", icon:"🟢" },
  };

  return (
    <div style={{ background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"14px 28px", display:"flex", alignItems:"center", gap:16, position:"sticky", top:0, zIndex:10 }}>
      <div>
        <h1 style={{ fontSize:18, fontWeight:900, color:"#0f172a", margin:0 }}>{label}</h1>
        <p style={{ fontSize:11, color:"#94a3b8", margin:0 }}>{new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}</p>
      </div>
      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:12 }}>

        {/* ── Sino de Alertas ── */}
        <div style={{ position:"relative" }}>
          <div onClick={()=>{ setShowAlertPanel(p=>!p); setShowUserMenu(false); }}
            style={{ width:36, height:36, borderRadius:10, background:"#f8fafc", border:"1px solid #e2e8f0", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, cursor:"pointer", position:"relative" }}>
            🔔
            {alertasNaoLidos.length>0&&(
              <div style={{ position:"absolute", top:-4, right:-4, minWidth:16, height:16, borderRadius:8, background:"#ef4444", color:"#fff", fontSize:9, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px" }}>
                {alertasNaoLidos.length}
              </div>
            )}
          </div>

          {showAlertPanel&&(
            <div style={{ position:"absolute", right:0, top:"calc(100% + 10px)", width:360, background:"#fff", borderRadius:16, border:"1px solid #e2e8f0", boxShadow:"0 16px 48px rgba(0,0,0,0.15)", zIndex:50, overflow:"hidden" }} onClick={e=>e.stopPropagation()}>
              <div style={{ padding:"14px 18px", background:"#0f172a", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, color:"#fff" }}>🔔 Central de Alertas</div>
                  <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>{alertasNaoLidos.length} não lido(s) · {alertas.length} total</div>
                </div>
                {alertasNaoLidos.length>0&&(
                  <button onClick={marcarTodosLidos} style={{ fontSize:11, color:"#64748b", background:"none", border:"1px solid #1e293b", borderRadius:6, padding:"4px 10px", cursor:"pointer", fontWeight:600 }}>
                    Marcar todos
                  </button>
                )}
              </div>
              <div style={{ maxHeight:380, overflowY:"auto" }}>
                {alertas.length===0?(
                  <div style={{ padding:"32px", textAlign:"center", color:"#94a3b8", fontSize:13 }}>Nenhum alerta</div>
                ):alertas.map(a=>{
                  const cfg = ALERTA_CFG[a.tipo]||ALERTA_CFG.info;
                  const lido = !alertasNaoLidos.find(n=>n.id===a.id);
                  return (
                    <div key={a.id} onClick={()=>marcarAlertaLido(a.id)}
                      style={{ padding:"12px 16px", borderBottom:"1px solid #f1f5f9", background:lido?"#fff":cfg.bg, display:"flex", gap:10, cursor:"pointer", transition:"background 0.15s" }}
                      onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                      onMouseLeave={e=>e.currentTarget.style.background=lido?"#fff":cfg.bg}>
                      <span style={{ fontSize:18, flexShrink:0, marginTop:2 }}>{cfg.icon}</span>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:6 }}>
                          <span style={{ fontSize:12, fontWeight:800, color:"#0f172a" }}>{a.titulo}</span>
                          {!lido&&<span style={{ width:7, height:7, borderRadius:"50%", background:cfg.cor, flexShrink:0, marginTop:3 }}/>}
                        </div>
                        <div style={{ fontSize:11, color:"#64748b", marginTop:3, lineHeight:1.4 }}>{a.msg}</div>
                        {a.acaoLabel&&(
                          <button onClick={e=>{e.stopPropagation();marcarAlertaLido(a.id);setShowAlertPanel(false);}}
                            style={{ marginTop:6, fontSize:11, fontWeight:700, color:cfg.cor, background:"none", border:`1px solid ${cfg.border}`, borderRadius:5, padding:"3px 10px", cursor:"pointer" }}>
                            {a.acaoLabel} →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ padding:"10px 16px", background:"#f8fafc", borderTop:"1px solid #f1f5f9", fontSize:11, color:"#94a3b8", textAlign:"center" }}>
                Alertas gerados automaticamente pelo sistema
              </div>
            </div>
          )}
        </div>

        {/* ── Avatar ── */}
        <div style={{ position:"relative" }}>
          <div onClick={()=>setShowUserMenu(p=>!p)} style={{ display:"flex", alignItems:"center", gap:8, background:"#f8fafc", borderRadius:10, padding:"6px 12px", border:"1px solid #e2e8f0", cursor:"pointer" }}>
            <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#f97316,#fb923c)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:12, fontWeight:900 }}>DO</div>
            <span style={{ fontSize:13, fontWeight:700, color:"#334155" }}>Admin</span>
            <span style={{ fontSize:10, color:"#94a3b8" }}>▾</span>
          </div>
          {showUserMenu&&(
            <div style={{ position:"absolute", right:0, top:"calc(100% + 8px)", background:"#fff", borderRadius:12, border:"1px solid #e2e8f0", boxShadow:"0 8px 24px rgba(0,0,0,0.12)", width:180, zIndex:50, overflow:"hidden" }}>
              <div style={{ padding:"12px 14px", borderBottom:"1px solid #f1f5f9" }}>
                <div style={{ fontSize:13, fontWeight:800, color:"#0f172a" }}>Dona Onda</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>admin@donaonda.com.br</div>
              </div>
              {[{icon:"⚙️",label:"Configurações"},{icon:"📊",label:"Meu perfil"}].map(item=>(
                <div key={item.label} onClick={()=>setShowUserMenu(false)} style={{ display:"flex", gap:10, alignItems:"center", padding:"10px 14px", cursor:"pointer", fontSize:13, color:"#475569" }}
                  onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                  onMouseLeave={e=>e.currentTarget.style.background="#fff"}>
                  <span>{item.icon}</span><span>{item.label}</span>
                </div>
              ))}
              <div style={{ borderTop:"1px solid #f1f5f9" }}>
                <div onClick={()=>{ setShowUserMenu(false); }} style={{ display:"flex", gap:10, alignItems:"center", padding:"10px 14px", cursor:"pointer", fontSize:13, color:"#dc2626", fontWeight:600 }}
                  onMouseEnter={e=>e.currentTarget.style.background="#fef2f2"}
                  onMouseLeave={e=>e.currentTarget.style.background="#fff"}>
                  <span>🚪</span><span>Sair</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fechar ao clicar fora */}
      {(showAlertPanel||showUserMenu)&&(
        <div style={{ position:"fixed", inset:0, zIndex:9 }} onClick={()=>{ setShowAlertPanel(false); setShowUserMenu(false); }}/>
      )}
    </div>
  );
}

function Toasts({ notifs }) {
  const { removeNotif } = useApp();
  const CFG = {
    success: { cor:"#22c55e", bg:"#f0fdf4", border:"#86efac", icon:"✅" },
    info:    { cor:"#3b82f6", bg:"#eff6ff", border:"#93c5fd", icon:"ℹ️" },
    warning: { cor:"#f59e0b", bg:"#fefce8", border:"#fde047", icon:"⚠️" },
    error:   { cor:"#ef4444", bg:"#fef2f2", border:"#fca5a5", icon:"❌" },
  };
  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:1000, display:"flex", flexDirection:"column", gap:10, maxWidth:340 }}>
      {notifs.map(n => {
        const cfg = CFG[n.tipo] || CFG.info;
        return (
          <div key={n.id} style={{ background:"#0f172a", borderRadius:14, boxShadow:"0 8px 32px rgba(0,0,0,0.35)", borderLeft:`4px solid ${cfg.cor}`, overflow:"hidden",
            animation:"slideIn 0.25s ease" }}>
            <div style={{ padding:"12px 14px 12px 16px", display:"flex", gap:10, alignItems:"flex-start" }}>
              <span style={{ fontSize:16, flexShrink:0, marginTop:1 }}>{cfg.icon}</span>
              <div style={{ flex:1, minWidth:0 }}>
                {n.titulo && <div style={{ fontSize:12, fontWeight:800, color:"#fff", marginBottom:2 }}>{n.titulo}</div>}
                <div style={{ fontSize:12, color:"#94a3b8", lineHeight:1.4 }}>{n.msg}</div>
              </div>
              <button onClick={()=>removeNotif(n.id)} style={{ background:"none", border:"none", color:"#475569", cursor:"pointer", fontSize:14, padding:"0 2px", flexShrink:0, lineHeight:1 }}>✕</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 4. DASHBOARD
// ═══════════════════════════════════════════════════════════════════
const CANAL_SHARE = [{name:"Atacado",value:38,color:"#f59e0b"},{name:"Mercado Livre",value:27,color:"#3b82f6"},{name:"Shopee",value:20,color:"#f97316"},{name:"TikTok Shop",value:15,color:"#8b5cf6"}];

const CustomTip = ({ active, payload, label }) => {
  if (!active||!payload?.length) return null;
  return (
    <div style={{ background:"#0f172a",border:"1px solid #1e293b",borderRadius:10,padding:"10px 14px" }}>
      <div style={{ fontSize:11,color:"#64748b",marginBottom:6,fontWeight:700 }}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{ display:"flex",alignItems:"center",gap:8,marginBottom:3 }}>
          <div style={{ width:8,height:8,borderRadius:2,background:p.color }}/>
          <span style={{ fontSize:12,color:"#94a3b8" }}>{p.name}:</span>
          <span style={{ fontSize:12,fontWeight:700,color:"#fff" }}>{p.value>999?fmtBRL(p.value):p.value}</span>
        </div>
      ))}
    </div>
  );
};

function KpiCard({ label, value, sub, icon, accent, highlight }) {
  return (
    <div style={{ background:"#fff",borderRadius:16,padding:"20px 22px",border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)",borderTop:`3px solid ${accent||"#f97316"}` }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10 }}>
        <span style={{ fontSize:12,fontWeight:600,color:"#94a3b8" }}>{label}</span>
        <span style={{ fontSize:22 }}>{icon}</span>
      </div>
      <div style={{ fontSize:26,fontWeight:900,color:highlight||"#0f172a",letterSpacing:"-0.8px",marginBottom:4 }}>{value}</div>
      <div style={{ fontSize:12,color:"#94a3b8" }}>{sub}</div>
    </div>
  );
}

function DashboardPage({ setPage }) {
  const { kpis, pedidos, estoque, receitaMensal } = useApp();
  const alertas = estoque.filter(e=>nivelEstoque(e)!=="ok");
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16 }}>
        <KpiCard label="Receita Hoje"         value={fmtBRL(kpis.receitaHoje)}  sub={`${kpis.pedidosHoje} pedidos hoje`}         icon="💰" accent="#22c55e"/>
        <KpiCard label="Atacado em Produção"  value={kpis.aExpedir}              sub="pedidos no fluxo de produção"              icon="🏭" accent="#f97316" highlight={kpis.aExpedir>0?"#ea580c":undefined}/>
        <KpiCard label="SKUs em Estoque"      value={kpis.totalSkus}             sub={`${kpis.estoquesCrit} críticos`}            icon="🗃️" accent="#f97316"/>
        <KpiCard label="Clientes Ativos"      value={kpis.totalClientes}         sub="cadastrados no sistema"                    icon="👥" accent="#8b5cf6"/>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr",gap:16 }}>
        <div style={{ background:"#fff",borderRadius:16,padding:22,border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18 }}>
            <div><div style={{ fontSize:14,fontWeight:800,color:"#0f172a" }}>Evolução de Receita</div><div style={{ fontSize:12,color:"#94a3b8" }}>Últimos 7 meses</div></div>
            <div style={{ display:"flex",gap:10 }}>
              {[{l:"ML",c:"#3b82f6"},{l:"Shopee",c:"#f97316"},{l:"TikTok",c:"#8b5cf6"},{l:"Atacado",c:"#f59e0b"}].map(c=>(
                <div key={c.l} style={{ display:"flex",alignItems:"center",gap:5 }}><div style={{ width:8,height:8,borderRadius:2,background:c.c }}/><span style={{ fontSize:11,color:"#64748b" }}>{c.l}</span></div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={receitaMensal}>
              <defs>
                {[{id:"ml",c:"#3b82f6"},{id:"sh",c:"#f97316"},{id:"tk",c:"#8b5cf6"},{id:"at",c:"#f59e0b"}].map(g=>(
                  <linearGradient key={g.id} id={`g${g.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={g.c} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={g.c} stopOpacity={0.02}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
              <XAxis dataKey="mes" tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:"#94a3b8"}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}k`}/>
              <Tooltip content={<CustomTip/>}/>
              <Area type="monotone" dataKey="ml"      name="ML"      stroke="#3b82f6" fill="url(#gml)" strokeWidth={2} dot={false}/>
              <Area type="monotone" dataKey="shopee"  name="Shopee"  stroke="#f97316" fill="url(#gsh)" strokeWidth={2} dot={false}/>
              <Area type="monotone" dataKey="tiktok"  name="TikTok"  stroke="#8b5cf6" fill="url(#gtk)" strokeWidth={2} dot={false}/>
              <Area type="monotone" dataKey="atacado" name="Atacado" stroke="#f59e0b" fill="url(#gat)" strokeWidth={2} dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:"#fff",borderRadius:16,padding:22,border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize:14,fontWeight:800,color:"#0f172a",marginBottom:4 }}>Mix de Canais</div>
          <div style={{ fontSize:12,color:"#94a3b8",marginBottom:14 }}>Participação na receita</div>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart><Pie data={CANAL_SHARE} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={3}>
              {CANAL_SHARE.map((e,i)=><Cell key={i} fill={e.color}/>)}
            </Pie><Tooltip formatter={v=>`${v}%`} contentStyle={{borderRadius:8,border:"none",background:"#0f172a",color:"#fff",fontSize:12}}/></PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex",flexDirection:"column",gap:6,marginTop:8 }}>
            {CANAL_SHARE.map(c=>(
              <div key={c.name} style={{ display:"flex",alignItems:"center",gap:8 }}>
                <div style={{ width:10,height:10,borderRadius:3,background:c.color,flexShrink:0 }}/>
                <span style={{ fontSize:11,color:"#475569",flex:1 }}>{c.name}</span>
                <span style={{ fontSize:12,fontWeight:800,color:"#0f172a" }}>{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alertas de estoque */}
      {alertas.length > 0 && (
        <div style={{ background:"#fff",borderRadius:16,border:"1px solid #e8ecf0",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ padding:"14px 22px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div style={{ fontSize:14,fontWeight:800,color:"#0f172a" }}>⚠️ Alertas de Estoque</div>
            <button onClick={()=>setPage("estoque")} style={{ fontSize:12,color:"#f97316",border:"none",background:"none",cursor:"pointer",fontWeight:700 }}>Ver estoque →</button>
          </div>
          <div style={{ padding:"12px 22px",display:"flex",flexDirection:"column",gap:8 }}>
            {alertas.slice(0,4).map(e=>{
              const n=nivelEstoque(e); const nc=NIVEL_CFG[n];
              const disp=Math.max(0,e.total-e.reservado);
              return (
                <div key={e.id} style={{ display:"flex",alignItems:"center",gap:14,padding:"10px 14px",borderRadius:10,background:n==="zerado"?"#fafafa":"#fff9f9",border:`1px solid ${nc.bar}33` }}>
                  <div style={{ flex:1 }}><div style={{ fontSize:13,fontWeight:600,color:"#0f172a" }}>{e.produto}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{e.variacao} · {e.sku}</div></div>
                  <span style={{ padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:700,background:nc.bg,color:nc.text }}>{nc.label}</span>
                  <div style={{ textAlign:"right" }}><div style={{ fontSize:16,fontWeight:900,color:nc.text }}>{disp}</div><div style={{ fontSize:10,color:"#94a3b8" }}>mín:{e.minimo}</div></div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pedidos recentes */}
      <div style={{ background:"#fff",borderRadius:16,border:"1px solid #e8ecf0",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
        <div style={{ padding:"14px 22px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div style={{ fontSize:14,fontWeight:800,color:"#0f172a" }}>Pedidos Recentes</div>
          <button onClick={()=>setPage("pedidos")} style={{ fontSize:12,color:"#f97316",border:"none",background:"none",cursor:"pointer",fontWeight:700 }}>Ver todos →</button>
        </div>
        <div style={{ padding:"12px 22px",display:"flex",flexDirection:"column",gap:8 }}>
          {pedidos.slice(0,5).map(o=>{
            const cc=CANAL_CFG[o.canal]||CANAL_CFG.ML; const sc=STATUS_CFG[o.status]||STATUS_CFG.pago;
            return (
              <div key={o.id} style={{ display:"flex",alignItems:"center",gap:14,padding:"10px 12px",borderRadius:10,background:"#f8fafc" }}>
                <div style={{ width:8,height:8,borderRadius:"50%",background:cc.dot,flexShrink:0 }}/>
                <div style={{ flex:1 }}><div style={{ fontSize:13,fontWeight:700,color:"#0f172a" }}>{o.id}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{o.cliente}</div></div>
                <Badge cfg={cc} small>{cc.icon} {cc.label}</Badge>
                <Badge cfg={sc} small>{sc.label}</Badge>
                <div style={{ fontSize:13,fontWeight:800,color:"#0f172a",flexShrink:0 }}>{fmtBRL(o.valor)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 5. PEDIDOS
// ═══════════════════════════════════════════════════════════════════
// ─── Gerador de Relatório de Pedido Atacado ──────────────────────
function gerarRelatorioPedido(pedido) {
  const dataFormatada = new Date(pedido.data || Date.now()).toLocaleDateString("pt-BR", {
    weekday:"long", year:"numeric", month:"long", day:"numeric"
  });
  const horaFormatada = new Date(pedido.data || Date.now()).toLocaleTimeString("pt-BR", {
    hour:"2-digit", minute:"2-digit"
  });

  // Agrupa itens por referência (nome sem o " – Tam. X")
  const refsMap = {};
  pedido.itens.forEach(item => {
    const nomeRef = item.nome.split(" – Tam.")[0].trim();
    const skuBase = item.sku.split("-").slice(0,2).join("-");
    const key = nomeRef;
    if (!refsMap[key]) refsMap[key] = { nomeRef, skuBase, preco: item.preco, tamanhos: [] };
    refsMap[key].tamanhos.push({ tamanho: item.sku.split("-").pop(), qtd: item.qtd });
  });
  const refs = Object.values(refsMap);

  const totalPecas = pedido.itens.reduce((s,i)=>s+i.qtd,0);
  const totalValor = pedido.valor || pedido.itens.reduce((s,i)=>s+i.qtd*i.preco,0);

  const rows = refs.map((ref, idx) => {
    const qtdTotal = ref.tamanhos.reduce((s,t)=>s+t.qtd,0);
    const subtotal = qtdTotal * ref.preco;
    const tamCells = ref.tamanhos.map(t =>
      `<td style="padding:10px 14px;text-align:center;border:1px solid #e2e8f0;">
        <div style="font-size:11px;color:#64748b;font-weight:700;">${t.tamanho}</div>
        <div style="font-size:18px;font-weight:900;color:#0f172a;">${t.qtd}</div>
      </td>`
    ).join("");
    return `
      <tr style="background:${idx%2===0?"#fff":"#f8fafc"};">
        <td style="padding:12px 16px;border:1px solid #e2e8f0;vertical-align:middle;">
          <div style="font-weight:800;font-size:14px;color:#0f172a;">${ref.nomeRef}</div>
          <code style="font-size:10px;background:#f1f5f9;padding:1px 6px;border-radius:4px;color:#475569;">${ref.skuBase}</code>
        </td>
        ${tamCells}
        <td style="padding:12px 16px;border:1px solid #e2e8f0;text-align:center;font-weight:800;font-size:15px;color:#0f172a;">${qtdTotal}</td>
        <td style="padding:12px 16px;border:1px solid #e2e8f0;text-align:right;font-size:13px;color:#475569;">${ref.preco?`R$ ${ref.preco.toFixed(2).replace(".",",")}`:"-"}</td>
        <td style="padding:12px 16px;border:1px solid #e2e8f0;text-align:right;font-weight:700;font-size:13px;color:#0f172a;">${subtotal?`R$ ${subtotal.toFixed(2).replace(".",",")}`:"-"}</td>
      </tr>`;
  }).join("");

  // Monta os cabeçalhos de tamanho dinâmicos
  const allTamanhos = [...new Set(pedido.itens.map(i=>i.sku.split("-").pop()))];
  const tamHeaders = allTamanhos.map(t =>
    `<th style="padding:10px 14px;background:#0f172a;color:#fff;font-size:11px;text-align:center;border:1px solid #1e293b;">${t}</th>`
  ).join("");

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Pedido Atacado – ${pedido.id} – ${pedido.cliente}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#f1f5f9;color:#0f172a;padding:24px}
    @media print{
      body{background:#fff;padding:0}
      .no-print{display:none!important}
      .page{box-shadow:none!important;border-radius:0!important;margin:0!important}
    }
    .page{background:#fff;max-width:900px;margin:0 auto;border-radius:16px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.12)}
    .header{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:32px 40px;color:#fff}
    .header-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px}
    .logo{font-size:28px;font-weight:900;letter-spacing:-1px}
    .logo span{color:#eab308}
    .badge{background:rgba(234,179,8,0.2);color:#eab308;border:1px solid rgba(234,179,8,0.4);padding:4px 14px;border-radius:20px;font-size:12px;font-weight:700}
    .pedido-id{font-size:13px;color:#94a3b8;margin-top:4px}
    .header-info{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;border-top:1px solid rgba(255,255,255,0.1);padding-top:20px}
    .info-block label{font-size:10px;text-transform:uppercase;letter-spacing:0.7px;color:#64748b;font-weight:700}
    .info-block p{font-size:14px;color:#fff;font-weight:600;margin-top:3px}
    .body{padding:32px 40px}
    .section-title{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #f1f5f9}
    .cliente-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;background:#f8fafc;border-radius:12px;padding:20px;border:1px solid #e2e8f0;margin-bottom:28px}
    .campo label{font-size:10px;text-transform:uppercase;letter-spacing:0.5px;color:#94a3b8;font-weight:700}
    .campo p{font-size:13px;color:#0f172a;font-weight:600;margin-top:3px}
    table{width:100%;border-collapse:collapse;margin-bottom:28px}
    thead th{padding:11px 16px;background:#0f172a;color:#fff;font-size:11px;font-weight:700;text-align:left;border:1px solid #1e293b}
    .totais{display:flex;justify-content:flex-end;gap:24px;margin-bottom:28px}
    .total-box{background:#0f172a;color:#fff;border-radius:12px;padding:16px 24px;text-align:center}
    .total-box .label{font-size:10px;text-transform:uppercase;letter-spacing:0.7px;color:#94a3b8;font-weight:700}
    .total-box .valor{font-size:26px;font-weight:900;margin-top:4px;letter-spacing:-1px}
    .total-box.destaque{background:linear-gradient(135deg,#eab308,#f97316)}
    .obs{background:#fefce8;border:1px solid #fde047;border-radius:12px;padding:16px 20px;margin-bottom:28px}
    .obs label{font-size:10px;font-weight:800;text-transform:uppercase;color:#854d0e;letter-spacing:0.5px}
    .obs p{font-size:13px;color:#713f12;margin-top:6px;line-height:1.6}
    .assinaturas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:32px;margin-top:40px;padding-top:20px;border-top:1px solid #e2e8f0}
    .assin-campo{text-align:center}
    .assin-linha{border-top:1px solid #94a3b8;margin-bottom:8px;padding-top:4px}
    .assin-label{font-size:10px;color:#94a3b8;font-weight:700;text-transform:uppercase}
    .footer{background:#f8fafc;padding:16px 40px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8}
    .print-btn{position:fixed;bottom:32px;right:32px;padding:14px 28px;background:linear-gradient(135deg,#eab308,#f97316);color:#fff;border:none;border-radius:14px;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(234,179,8,0.4)}
  </style>
</head>
<body>
  <div class="page">
    <!-- Cabeçalho -->
    <div class="header">
      <div class="header-top">
        <div>
          <div class="logo">Dona <span>Onda</span></div>
          <div class="pedido-id">Pedido de Atacado · Emitido em ${dataFormatada} às ${horaFormatada}</div>
        </div>
        <div style="text-align:right">
          <div class="badge">🏭 ATACADO</div>
          <div style="font-size:22px;font-weight:900;color:#fff;margin-top:8px;">${pedido.id}</div>
        </div>
      </div>
      <div class="header-info">
        ${pedido.vendedor?`<div class="info-block"><label>Vendedor</label><p>🤝 ${typeof pedido.vendedor==="object"?pedido.vendedor.nome:pedido.vendedor}</p></div>`:""}
        ${pedido.pagamento?`<div class="info-block"><label>Pagamento</label><p>${pedido.pagamento}</p></div>`:""}
        ${pedido.prazoEntrega?`<div class="info-block"><label>Prazo de Entrega</label><p>${pedido.prazoEntrega}</p></div>`:""}
        <div class="info-block"><label>Status</label><p>✅ Aprovado</p></div>
      </div>
    </div>

    <div class="body">
      <!-- Dados do cliente -->
      <div class="section-title">📋 Dados do Cliente</div>
      <div class="cliente-grid">
        <div class="campo" style="grid-column:1/-1"><label>Empresa</label><p style="font-size:17px;font-weight:900;">${pedido.cliente}</p></div>
        ${pedido.clienteInfo?.cnpj?`<div class="campo"><label>CNPJ</label><p>${pedido.clienteInfo.cnpj}</p></div>`:""}
        ${pedido.clienteInfo?.contato?`<div class="campo"><label>Contato</label><p>${pedido.clienteInfo.contato}</p></div>`:""}
        ${pedido.clienteInfo?.telefone?`<div class="campo"><label>Telefone / WhatsApp</label><p>${pedido.clienteInfo.telefone}</p></div>`:""}
        ${pedido.clienteInfo?.email?`<div class="campo"><label>E-mail</label><p>${pedido.clienteInfo.email}</p></div>`:""}
        ${(pedido.clienteInfo?.cidade||pedido.clienteInfo?.uf)?`<div class="campo"><label>Cidade / UF</label><p>${[pedido.clienteInfo?.cidade,pedido.clienteInfo?.uf].filter(Boolean).join(" – ")}</p></div>`:""}
      </div>

      <!-- Tabela de itens -->
      <div class="section-title">👗 Referências do Pedido</div>
      <table>
        <thead>
          <tr>
            <th style="text-align:left;min-width:200px">Referência</th>
            ${tamHeaders}
            <th style="text-align:center">Total Peças</th>
            <th style="text-align:right">Preço Unit.</th>
            <th style="text-align:right">Subtotal</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <!-- Totais -->
      <div class="totais">
        <div class="total-box">
          <div class="label">Total de Peças</div>
          <div class="valor">${totalPecas}</div>
        </div>
        ${totalValor>0?`<div class="total-box destaque">
          <div class="label">Valor Total</div>
          <div class="valor">R$ ${totalValor.toFixed(2).replace(".",",")}</div>
        </div>`:""}
      </div>

      <!-- Observações -->
      ${pedido.obs?`<div class="obs"><label>📝 Observações / Instruções</label><p>${pedido.obs}</p></div>`:""}

      <!-- Assinaturas -->
      <div class="assinaturas">
        <div class="assin-campo">
          <div style="height:40px"></div>
          <div class="assin-linha"></div>
          <div class="assin-label">Financeiro / Lançamento</div>
        </div>
        <div class="assin-campo">
          <div style="height:40px"></div>
          <div class="assin-linha"></div>
          <div class="assin-label">Expedição / Separação</div>
        </div>
        <div class="assin-campo">
          <div style="height:40px"></div>
          <div class="assin-linha"></div>
          <div class="assin-label">Cliente / Conferência</div>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Dona Onda Confecções · Sistema de Gestão Interno</span>
      <span>${pedido.id} · ${dataFormatada}</span>
    </div>
  </div>

  <button class="print-btn no-print" onclick="window.print()">🖨️ Imprimir Pedido</button>
</body>
</html>`;

  // Abre em nova aba e dispara impressão
  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 600);
}

// ─── Modal: Novo Pedido Atacado (com sistema de grades) ──────────
function NovoPedidoAtacadoModal({ onClose, onSalvar, clienteInicial }) {
  const { referencias } = useApp();

  // Dados do cliente — pré-preenchidos se vier do CRM
  const [nomeEmpresa,  setNomeEmpresa]  = useState(clienteInicial?.nome  || "");
  const [nomeVendedor, setNomeVendedor] = useState("");
  const [cnpj,         setCnpj]         = useState("");
  const [contato,      setContato]      = useState("");
  const [email,        setEmail]        = useState(clienteInicial?.email  || "");
  const [telefone,     setTelefone]     = useState("");
  const [cidade,       setCidade]       = useState(clienteInicial?.cidade || "");
  const [uf,           setUf]           = useState(clienteInicial?.uf     || "");

  // Linhas do pedido: { id, refId, nPecas, precoUnit, distribuicao, editando }
  const [linhas, setLinhas] = useState([{ id:Date.now(), refId:"", nPecas:"", precoUnit:"", distribuicao:[] }]);

  // Info adicionais
  const [obs,          setObs]          = useState("");
  const [pagamento,    setPagamento]    = useState("");
  const [prazoEntrega, setPrazoEntrega] = useState("");

  // Validação inline (substitui alert())
  const [erroEmpresa,    setErroEmpresa]    = useState("");
  const [erroReferencia, setErroReferencia] = useState("");

  const inputStyle = { width:"100%", padding:"9px 12px", borderRadius:8, border:"1px solid #e2e8f0", fontSize:13, outline:"none", background:"#f8fafc", boxSizing:"border-box", color:"#0f172a", fontFamily:"inherit" };
  const labelStyle = { fontSize:11, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, marginBottom:4, display:"block" };

  const sectionTitle = (icon, title) => (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14, paddingBottom:8, borderBottom:"1px solid #f1f5f9" }}>
      <span style={{ fontSize:16 }}>{icon}</span>
      <span style={{ fontSize:13, fontWeight:800, color:"#0f172a" }}>{title}</span>
    </div>
  );

  // Recalcula distribuição ao mudar ref ou nPecas
  const calcDistribuicao = (refId, nPecas) => {
    const ref = referencias.find(r => r.id === Number(refId));
    if (!ref || !ref.grade || !nPecas || Number(nPecas) <= 0) return [];
    return distribuirGrade(ref.grade, Number(nPecas));
  };

  const addLinha = () => setLinhas(prev => [...prev, { id:Date.now(), refId:"", nPecas:"", precoUnit:"", distribuicao:[] }]);
  const removeLinha = (id) => setLinhas(prev => prev.filter(l => l.id !== id));

  const updateLinha = (id, field, val) => {
    setLinhas(prev => prev.map(l => {
      if (l.id !== id) return l;
      const updated = { ...l, [field]: val };
      // Recalcula distribuicao sempre que refId ou nPecas muda
      if (field === "refId" || field === "nPecas") {
        const rId = field === "refId" ? val : l.refId;
        const np  = field === "nPecas" ? val : l.nPecas;
        updated.distribuicao = calcDistribuicao(rId, np);
      }
      return updated;
    }));
    // Limpa erro de referência se o usuário está preenchendo
    if (field === "refId" && val) setErroReferencia("");
  };

  // Permite editar manualmente uma quantidade de tamanho específico
  const updateDistribuicao = (linhaId, tamIdx, novaQtd) => {
    setLinhas(prev => prev.map(l => {
      if (l.id !== linhaId) return l;
      const dist = [...l.distribuicao];
      dist[tamIdx] = { ...dist[tamIdx], qtd: Number(novaQtd) || 0 };
      return { ...l, distribuicao: dist };
    }));
  };

  const totalPecas = linhas.reduce((s, l) => s + l.distribuicao.reduce((ss,d)=>ss+d.qtd,0), 0);
  const totalValor = linhas.reduce((s, l) => {
    const qtd = l.distribuicao.reduce((ss,d)=>ss+d.qtd,0);
    return s + qtd * (Number(l.precoUnit)||0);
  }, 0);

  const handleSalvar = (comRelatorio = false) => {
    // Validações inline — sem alert() que podem travar em iframes
    let valido = true;

    if (!nomeEmpresa.trim()) {
      setErroEmpresa("Informe o nome da empresa.");
      valido = false;
    } else {
      setErroEmpresa("");
    }

    const linhasValidas = linhas.filter(l => l.refId && l.distribuicao.some(d=>d.qtd>0));
    if (!linhasValidas.length) {
      setErroReferencia("Adicione pelo menos uma referência com peças.");
      valido = false;
    } else {
      setErroReferencia("");
    }

    if (!valido) return;

    const ref2nome = (refId) => referencias.find(r=>r.id===Number(refId))?.nome || refId;

    const itens = linhasValidas.flatMap(l =>
      l.distribuicao.filter(d=>d.qtd>0).map(d => ({
        sku: `${referencias.find(r=>r.id===Number(l.refId))?.skuBase||"REF"}-${d.tamanho}`,
        nome: `${ref2nome(l.refId)} – Tam. ${d.tamanho}`,
        qtd: d.qtd,
        preco: Number(l.precoUnit)||0,
      }))
    );
    const valor = itens.reduce((s,i)=>s+i.qtd*i.preco,0);
    const novoPedido = {
      canal:"Atacado", canalNome:"Atacado", cliente:nomeEmpresa,
      clienteInfo:{ cnpj, contato, email, telefone, cidade, uf },
      vendedor: nomeVendedor.trim() || null,
      valor, itens, obs, pagamento, prazoEntrega, prioridade:false,
    };

    // Salva o pedido — adicionarPedido retorna o objeto criado com id e status
    const pedidoCriado = onSalvar(novoPedido);

    // Gera relatório com o id real criado pelo provider
    if (comRelatorio) {
      const pedidoParaImpressao = {
        ...novoPedido,
        id: pedidoCriado?.id || `ATK-${Date.now()}`,
        data: pedidoCriado?.data || new Date().toISOString(),
      };
      gerarRelatorioPedido(pedidoParaImpressao);
    }

    // Fecha o modal — sempre executado após salvar com sucesso
    onClose();
  };

  const UF_LIST = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];
  const PGTO_OPC = ["À vista","30 dias","60 dias","30/60 dias","30/60/90 dias","Boleto","PIX","Transferência"];

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.65)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(5px)" }} onClick={onClose}>
      <div style={{ background:"#fff", borderRadius:20, width:720, maxHeight:"93vh", overflow:"auto", boxShadow:"0 30px 80px rgba(0,0,0,0.35)", display:"flex", flexDirection:"column" }} onClick={e=>e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding:"20px 26px 16px", borderBottom:"1px solid #f1f5f9", display:"flex", justifyContent:"space-between", alignItems:"center", position:"sticky", top:0, background:"#fff", zIndex:10, borderRadius:"20px 20px 0 0" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:11, background:"linear-gradient(135deg,#eab308,#f97316)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🏭</div>
            <div>
              <div style={{ fontSize:16, fontWeight:900, color:"#0f172a" }}>Novo Pedido Atacado</div>
              <div style={{ fontSize:11, color:"#94a3b8" }}>Peças distribuídas automaticamente pela grade</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:9, border:"1px solid #e2e8f0", background:"#f8fafc", cursor:"pointer", fontSize:15, color:"#64748b" }}>✕</button>
        </div>

        <div style={{ padding:"22px 26px", display:"flex", flexDirection:"column", gap:24, overflowY:"auto" }}>

          {/* ── 1. Dados do Cliente ── */}
          <div>
            {sectionTitle("🏢", "Dados do Cliente / Empresa")}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <div style={{ gridColumn:"1/-1" }}>
                <label style={labelStyle}>Nome da Empresa *</label>
                <input value={nomeEmpresa} onChange={e=>{ setNomeEmpresa(e.target.value); if(e.target.value.trim()) setErroEmpresa(""); }} placeholder="Ex: Boutique Norte Ltda." style={{...inputStyle, borderColor: erroEmpresa ? "#ef4444" : "#e2e8f0"}}/>
                {erroEmpresa && <div style={{ fontSize:11, color:"#ef4444", marginTop:4, fontWeight:600 }}>⚠️ {erroEmpresa}</div>}
              </div>
              <div style={{ gridColumn:"1/-1" }}>
                <label style={labelStyle}>Vendedor Responsável</label>
                <input
                  value={nomeVendedor}
                  onChange={e=>setNomeVendedor(e.target.value)}
                  placeholder="Nome do vendedor que realizou a venda"
                  style={inputStyle}
                />
              </div>
              <div><label style={labelStyle}>CNPJ</label><input value={cnpj} onChange={e=>setCnpj(e.target.value)} placeholder="00.000.000/0000-00" style={inputStyle}/></div>
              <div><label style={labelStyle}>Contato / Responsável</label><input value={contato} onChange={e=>setContato(e.target.value)} placeholder="Nome do comprador" style={inputStyle}/></div>
              <div><label style={labelStyle}>E-mail</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email@empresa.com" style={inputStyle}/></div>
              <div><label style={labelStyle}>Telefone / WhatsApp</label><input value={telefone} onChange={e=>setTelefone(e.target.value)} placeholder="(00) 00000-0000" style={inputStyle}/></div>
              <div><label style={labelStyle}>Cidade</label><input value={cidade} onChange={e=>setCidade(e.target.value)} placeholder="Ex: Fortaleza" style={inputStyle}/></div>
              <div>
                <label style={labelStyle}>UF</label>
                <select value={uf} onChange={e=>setUf(e.target.value)} style={{...inputStyle,cursor:"pointer"}}>
                  <option value="">Selecione</option>
                  {UF_LIST.map(u=><option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* ── 2. Referências + Grades ── */}
          <div>
            {sectionTitle("👗", "Referências e Grades")}

            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {linhas.map((linha, idx) => {
                const ref = referencias.find(r=>r.id===Number(linha.refId));
                const grade = ref ? GRADES[ref.grade] : null;
                const somaProps = grade ? grade.proporcoes.reduce((s,p)=>s+p,0) : 0;
                const exata = ref && linha.nPecas ? gradeExata(ref.grade, Number(linha.nPecas)) : true;
                const qtdLinha = linha.distribuicao.reduce((s,d)=>s+d.qtd,0);
                const nGrades = ref && linha.nPecas ? numGrades(ref.grade, Number(linha.nPecas)) : 0;

                return (
                  <div key={linha.id} style={{ background:"#f8fafc", borderRadius:14, border:"1px solid #e2e8f0", overflow:"hidden" }}>

                    {/* Linha: Ref + Qtd + Preço + Remove */}
                    <div style={{ padding:"14px 16px", display:"grid", gridTemplateColumns:"1fr 120px 130px 36px", gap:10, alignItems:"end" }}>
                      <div>
                        <label style={labelStyle}>Referência</label>
                        <select value={linha.refId} onChange={e=>updateLinha(linha.id,"refId",e.target.value)} style={{...inputStyle,background:"#fff",cursor:"pointer"}}>
                          <option value="">Selecione a referência...</option>
                          {referencias.map(r=>{
                            const g = GRADES[r.grade];
                            return <option key={r.id} value={r.id}>{r.nome} · {g?g.icon+" "+g.label:""}</option>;
                          })}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Total de Peças</label>
                        <input
                          value={linha.nPecas}
                          onChange={e=>updateLinha(linha.id,"nPecas",e.target.value.replace(/\D/g,""))}
                          placeholder={grade?`Múlt. de ${somaProps}`:"—"}
                          disabled={!linha.refId}
                          type="number" min="0"
                          style={{...inputStyle, background:linha.refId?"#fff":"#f1f5f9", textAlign:"center", fontWeight:700, fontSize:16}}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Preço Unit. (R$)</label>
                        <input
                          value={linha.precoUnit}
                          onChange={e=>updateLinha(linha.id,"precoUnit",e.target.value)}
                          placeholder={ref?`Sugerido: ${ref.precoAtacado}`:"0,00"}
                          disabled={!linha.refId}
                          type="number" min="0" step="0.01"
                          style={{...inputStyle,background:linha.refId?"#fff":"#f1f5f9"}}
                        />
                      </div>
                      <button onClick={()=>removeLinha(linha.id)} disabled={linhas.length===1}
                        style={{ width:32,height:32,borderRadius:8,border:"1px solid #fca5a5",background:linhas.length===1?"#f8fafc":"#fef2f2",color:linhas.length===1?"#cbd5e1":"#dc2626",cursor:linhas.length===1?"not-allowed":"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center",alignSelf:"flex-end" }}>✕</button>
                    </div>

                    {/* Badge da grade */}
                    {grade && (
                      <div style={{ padding:"0 16px 12px", display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                        <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:grade.cor.bg, color:grade.cor.text, border:`1px solid ${grade.cor.border}` }}>
                          {grade.icon} Grade {grade.label} · {grade.proporcoes.join("·")}
                        </span>
                        <span style={{ fontSize:11, color:"#64748b" }}>
                          {grade.tamanhos.join(" · ")} · {somaProps} peças por grade
                        </span>
                        {linha.nPecas && Number(linha.nPecas)>0 && (
                          <span style={{ fontSize:11, color:"#0f172a", fontWeight:700, background:"#f1f5f9", padding:"2px 8px", borderRadius:6 }}>
                            {nGrades} grade{nGrades!==1?"s":""} completa{nGrades!==1?"s":""}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Distribuição por tamanho */}
                    {linha.distribuicao.length > 0 && (
                      <div style={{ borderTop:"1px solid #e2e8f0", padding:"12px 16px", background:"#fff" }}>
                        <div style={{ fontSize:11, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, marginBottom:10 }}>
                          Distribuição por tamanho {!exata && <span style={{ color:"#f59e0b", marginLeft:6 }}>⚠️ Grade incompleta — ajuste manual disponível</span>}
                        </div>
                        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                          {linha.distribuicao.map((d, tamIdx) => (
                            <div key={d.tamanho} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, background:grade?.cor.bg||"#f8fafc", borderRadius:10, padding:"8px 10px", border:`1px solid ${grade?.cor.border||"#e2e8f0"}`, minWidth:60 }}>
                              <span style={{ fontSize:11, fontWeight:800, color:grade?.cor.text||"#0f172a" }}>{d.tamanho}</span>
                              <input
                                type="number" min="0"
                                value={d.qtd}
                                onChange={e=>updateDistribuicao(linha.id, tamIdx, e.target.value)}
                                style={{ width:52, textAlign:"center", fontSize:18, fontWeight:900, color:"#0f172a", border:"1px solid #e2e8f0", borderRadius:7, padding:"4px 0", outline:"none", background:"#fff" }}
                              />
                              <span style={{ fontSize:9, color:"#94a3b8" }}>prop. {grade?.proporcoes[tamIdx]}</span>
                            </div>
                          ))}
                        </div>

                        {/* Subtotal da linha */}
                        {qtdLinha > 0 && (
                          <div style={{ marginTop:10, display:"flex", gap:16, alignItems:"center" }}>
                            <span style={{ fontSize:12, color:"#64748b" }}>
                              <strong style={{ color:"#0f172a" }}>{qtdLinha}</strong> peças
                            </span>
                            {Number(linha.precoUnit)>0 && (
                              <span style={{ fontSize:12, color:"#64748b" }}>
                                Subtotal: <strong style={{ color:"#0f172a" }}>{fmtBRL(qtdLinha * Number(linha.precoUnit))}</strong>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Placeholder se não selecionou ref ainda */}
                    {!linha.refId && (
                      <div style={{ borderTop:"1px solid #e2e8f0", padding:"14px 16px", background:"#fff", textAlign:"center", color:"#94a3b8", fontSize:12 }}>
                        Selecione uma referência para ver a grade
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button onClick={addLinha} style={{ marginTop:12, padding:"10px 16px", borderRadius:9, border:"1px dashed #cbd5e1", background:"#f8fafc", color:"#64748b", fontSize:13, fontWeight:600, cursor:"pointer", width:"100%" }}>
              + Adicionar referência
            </button>

            {/* Erro de referência */}
            {erroReferencia && (
              <div style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:10, padding:"10px 14px", fontSize:12, color:"#dc2626", fontWeight:600 }}>
                ⚠️ {erroReferencia}
              </div>
            )}

            {/* Totalizador geral */}
            {totalPecas > 0 && (
              <div style={{ marginTop:14, background:"linear-gradient(135deg,#fefce8,#fff7ed)", borderRadius:14, padding:"14px 18px", border:"1px solid #fde047", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex", gap:28 }}>
                  <div>
                    <div style={{ fontSize:10, color:"#854d0e", fontWeight:700, textTransform:"uppercase" }}>Total de Peças</div>
                    <div style={{ fontSize:26, fontWeight:900, color:"#0f172a", letterSpacing:"-1px" }}>{totalPecas}</div>
                  </div>
                  {totalValor > 0 && (
                    <div>
                      <div style={{ fontSize:10, color:"#854d0e", fontWeight:700, textTransform:"uppercase" }}>Valor Total</div>
                      <div style={{ fontSize:26, fontWeight:900, color:"#0f172a", letterSpacing:"-1px" }}>{fmtBRL(totalValor)}</div>
                    </div>
                  )}
                </div>
                <div style={{ fontSize:28, opacity:0.6 }}>🏭</div>
              </div>
            )}
          </div>

          {/* ── 3. Informações Adicionais ── */}
          <div>
            {sectionTitle("📝", "Informações Adicionais")}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <div>
                <label style={labelStyle}>Forma de Pagamento</label>
                <select value={pagamento} onChange={e=>setPagamento(e.target.value)} style={{...inputStyle,cursor:"pointer"}}>
                  <option value="">Selecione</option>
                  {PGTO_OPC.map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Prazo de Entrega</label>
                <input value={prazoEntrega} onChange={e=>setPrazoEntrega(e.target.value)} placeholder="Ex: 7 dias úteis" style={inputStyle}/>
              </div>
              <div style={{ gridColumn:"1/-1" }}>
                <label style={labelStyle}>Observações / Descrição</label>
                <textarea value={obs} onChange={e=>setObs(e.target.value)} placeholder="Informações adicionais, instruções de entrega, condições especiais..." rows={3}
                  style={{...inputStyle, resize:"vertical", minHeight:80, lineHeight:1.5}}/>
              </div>
            </div>
          </div>
        </div>

        {/* Footer sticky */}
        <div style={{ padding:"16px 26px", borderTop:"1px solid #f1f5f9", display:"flex", gap:10, justifyContent:"space-between", alignItems:"center", background:"#fff", borderRadius:"0 0 20px 20px", position:"sticky", bottom:0 }}>
          <button onClick={onClose} style={{ padding:"10px 22px", borderRadius:9, border:"1px solid #e2e8f0", background:"#f8fafc", color:"#64748b", fontSize:13, fontWeight:600, cursor:"pointer" }}>
            Cancelar
          </button>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={()=>handleSalvar(false)} style={{ padding:"10px 22px", borderRadius:9, border:"1px solid #e2e8f0", background:"#f8fafc", color:"#0f172a", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              ✓ Só Criar
            </button>
            <button onClick={()=>handleSalvar(true)} style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 28px", borderRadius:9, border:"none", background:"linear-gradient(135deg,#eab308,#f97316)", color:"#fff", fontSize:13, fontWeight:800, cursor:"pointer", boxShadow:"0 4px 14px rgba(234,179,8,0.35)" }}>
              🖨️ Criar e Imprimir Pedido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
// ─── PedidosPage ────────────────────────────────────────────────────
function PedidosPage() {
  const { pedidos, atualizarStatusPedido, adicionarPedido } = useApp();
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [canalFilter,  setCanalFilter]  = useState("todos");
  const [sel,          setSel]          = useState(null);
  const [view,         setView]         = useState("lista");
  const [showNovoPedido, setShowNovoPedido] = useState(false);

  // Atacado em produção (exceto enviado)
  const atacadoAtivos = pedidos.filter(p => p.canal==="Atacado" && p.status!=="aprovado" && p.status!=="cancelado");
  // E-commerce: só histórico
  const ecommercePedidos = pedidos.filter(p => p.canal!=="Atacado");

  const filtered = useMemo(() => {
    let r = [...pedidos];
    if (search) r = r.filter(p => p.id.toLowerCase().includes(search.toLowerCase()) || p.cliente.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== "todos") r = r.filter(p => p.status === statusFilter);
    if (canalFilter  !== "todos") r = r.filter(p => p.canal  === canalFilter);
    return r.sort((a,b) => new Date(b.data) - new Date(a.data));
  }, [pedidos, search, statusFilter, canalFilter]);

  // Advance atacado pedido to next stage
  const avancarEtapa = (pedidoId) => {
    const p = pedidos.find(x => x.id === pedidoId);
    if (!p) return;
    const idx = FLUXO_ATACADO.indexOf(p.status);
    if (idx < FLUXO_ATACADO.length - 1) atualizarStatusPedido(pedidoId, FLUXO_ATACADO[idx + 1]);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

      {/* ── Stats ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { l:"Total Pedidos",        v: pedidos.length,                                                                          a:"#3b82f6" },
          { l:"Atacado em Produção",  v: atacadoAtivos.length, h: atacadoAtivos.length>0?"#f97316":undefined,                    a:"#f97316" },
          { l:"Receita Total",        v: fmtBRL(pedidos.filter(p=>p.status!=="cancelado").reduce((s,p)=>s+p.valor,0)),            a:"#22c55e" },
          { l:"E-commerce Hoje",      v: ecommercePedidos.filter(p=>p.data?.startsWith(new Date().toISOString().slice(0,10))).length, a:"#8b5cf6" },
        ].map(s => (
          <div key={s.l} style={{ background:"#fff", borderRadius:14, padding:"16px 20px", border:"1px solid #e8ecf0", borderTop:`3px solid ${s.a}`, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize:22, fontWeight:900, color:s.h||"#0f172a" }}>{s.v}</div>
            <div style={{ fontSize:12, color:"#94a3b8", marginTop:2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* ── Tabs + Novo Pedido ── */}
      <div style={{ background:"#fff", borderRadius:12, padding:"10px 16px", border:"1px solid #e8ecf0", display:"flex", gap:6, alignItems:"center" }}>
        {[
          { k:"lista",   l:"☰ Lista" },
          { k:"kanban",  l:`🏭 Produção Atacado${atacadoAtivos.length>0?` (${atacadoAtivos.length})`:""}` },
        ].map(v => (
          <button key={v.k} onClick={()=>setView(v.k)} style={{ padding:"8px 16px", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, background:view===v.k?"#0f172a":"transparent", color:view===v.k?"#fff":"#64748b" }}>{v.l}</button>
        ))}
        <div style={{ marginLeft:"auto" }}>
          <button onClick={()=>setShowNovoPedido(true)} style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 18px", borderRadius:9, border:"none", background:"linear-gradient(135deg,#eab308,#f97316)", color:"#fff", fontSize:13, fontWeight:800, cursor:"pointer", boxShadow:"0 4px 14px rgba(234,179,8,0.3)" }}>
            <span style={{ fontSize:15 }}>🏭</span> Novo Pedido Atacado
          </button>
        </div>
      </div>

      {/* ── VIEW: Lista ── */}
      {view==="lista" && (
        <>
          <div style={{ background:"#fff", borderRadius:12, padding:"12px 16px", border:"1px solid #e8ecf0", display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
            <div style={{ position:"relative", flex:"1 1 200px" }}>
              <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"#94a3b8" }}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar pedido ou cliente..." style={{ width:"100%", padding:"8px 12px 8px 34px", borderRadius:9, border:"1px solid #e2e8f0", fontSize:13, outline:"none", background:"#f8fafc", boxSizing:"border-box" }}/>
            </div>
            {/* Canal filter */}
            <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
              {["todos","ML","Shopee","TikTok","Atacado"].map(c => (
                <button key={c} onClick={()=>setCanalFilter(c)} style={{ padding:"6px 11px", borderRadius:7, fontSize:11, fontWeight:canalFilter===c?700:500, cursor:"pointer", border:`1px solid ${canalFilter===c?(CANAL_CFG[c]?.border||"#0f172a"):"#e2e8f0"}`, background:canalFilter===c?(CANAL_CFG[c]?.bg||"#0f172a"):"#f8fafc", color:canalFilter===c?(CANAL_CFG[c]?.text||"#fff"):"#64748b" }}>
                  {c==="todos"?"Todos":CANAL_CFG[c]?.icon+" "+CANAL_CFG[c]?.label}
                </button>
              ))}
            </div>
            {/* Status filter */}
            <div style={{ display:"flex", gap:5, flexWrap:"wrap", borderTop:"1px solid #f1f5f9", paddingTop:10, width:"100%" }}>
              <span style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:0.5, alignSelf:"center", marginRight:4 }}>Status:</span>
              {(canalFilter==="Atacado"
                ? ["todos","financeiro","corte","costura","embalagem","expedicao","aprovado","cancelado"]
                : ["todos","pago","enviado","entregue","cancelado"]
              ).map(s => {
                const cfg = STATUS_CFG[s];
                return (
                  <button key={s} onClick={()=>setStatusFilter(s)}
                    style={{ padding:"5px 10px", borderRadius:7, fontSize:11, fontWeight:statusFilter===s?700:500, cursor:"pointer",
                      border:`1px solid ${statusFilter===s?(cfg?.border||"#0f172a"):"#e2e8f0"}`,
                      background:statusFilter===s?(cfg?.bg||"#0f172a"):"#f8fafc",
                      color:statusFilter===s?(cfg?.text||"#fff"):"#64748b" }}>
                    {s==="todos"?"Todos":cfg?.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ background:"#fff", borderRadius:14, overflow:"hidden", border:"1px solid #e8ecf0" }}>
            <div style={{ display:"grid", gridTemplateColumns:"150px 1fr 150px 120px 130px 100px", padding:"11px 20px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", gap:12 }}>
              {["Pedido","Cliente","Canal","Valor","Status","Data"].map(h => (
                <span key={h} style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:0.7 }}>{h}</span>
              ))}
            </div>
            {filtered.length===0 && (
              <div style={{ padding:"40px", textAlign:"center", color:"#94a3b8", fontSize:13 }}>Nenhum pedido encontrado</div>
            )}
            {filtered.map((o, i) => {
              const cc = CANAL_CFG[o.canal] || CANAL_CFG.ML;
              const sc = STATUS_CFG[o.status] || STATUS_CFG.pago;
              return (
                <div key={o.id} onClick={()=>setSel(o)}
                  style={{ display:"grid", gridTemplateColumns:"150px 1fr 150px 120px 130px 100px", padding:"12px 20px", gap:12, alignItems:"center", borderBottom:i<filtered.length-1?"1px solid #f1f5f9":"none", cursor:"pointer" }}
                  onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                  onMouseLeave={e=>e.currentTarget.style.background="#fff"}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    {o.prioridade && <span>🔥</span>}
                    <span style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{o.id}</span>
                  </div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>{o.cliente}</div>
                    {o.vendedor && <div style={{ fontSize:11, color:"#64748b" }}>🤝 {o.vendedor}</div>}
                  </div>
                  <Badge cfg={cc} small>{cc.icon} {cc.label}</Badge>
                  <span style={{ fontSize:14, fontWeight:800, color:"#0f172a" }}>{fmtBRL(o.valor)}</span>
                  <Badge cfg={sc} small>{sc.label}</Badge>
                  <span style={{ fontSize:11, color:"#94a3b8" }}>{fmtDate(o.data)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── VIEW: Kanban Produção Atacado ── */}
      {view==="kanban" && (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div style={{ fontSize:12, color:"#64748b", fontWeight:600, padding:"0 4px" }}>
            Fluxo de produção — apenas pedidos de atacado. Arraste ou use os botões para avançar etapas.
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:10, overflowX:"auto", minWidth:900 }}>
            {FLUXO_ATACADO_CFG.map((etapa, etapaIdx) => {
              const pedidosEtapa = pedidos.filter(p => p.canal==="Atacado" && p.status===etapa.key);
              const isUltima = etapaIdx === FLUXO_ATACADO_CFG.length - 1;
              const cfg = STATUS_CFG[etapa.key] || STATUS_CFG.financeiro;
              return (
                <div key={etapa.key} style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {/* Coluna header */}
                  <div style={{ background:cfg.bg, border:`1px solid ${cfg.border}`, borderRadius:10, padding:"10px 12px", textAlign:"center" }}>
                    <div style={{ fontSize:18, marginBottom:2 }}>{etapa.icon}</div>
                    <div style={{ fontSize:12, fontWeight:800, color:cfg.text }}>{etapa.label}</div>
                    <div style={{ fontSize:18, fontWeight:900, color:cfg.text, marginTop:2 }}>{pedidosEtapa.length}</div>
                  </div>
                  {/* Cards */}
                  <div style={{ display:"flex", flexDirection:"column", gap:8, minHeight:60 }}>
                    {pedidosEtapa.map(p => (
                      <div key={p.id} style={{ background:"#fff", borderRadius:10, border:`1px solid ${cfg.border}`, padding:"10px 12px", cursor:"pointer", boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                          <span style={{ fontSize:11, fontWeight:800, color:"#0f172a" }}>{p.id}</span>
                          <span style={{ fontSize:9, background:cfg.bg, color:cfg.text, border:`1px solid ${cfg.border}`, padding:"1px 5px", borderRadius:4, fontWeight:700 }}>{etapa.label}</span>
                        </div>
                        <div style={{ fontSize:12, fontWeight:700, color:"#0f172a", marginBottom:2 }}>{p.cliente}</div>
                        {p.vendedor && <div style={{ fontSize:10, color:"#64748b", marginBottom:4 }}>🤝 {p.vendedor}</div>}
                        <div style={{ fontSize:11, color:"#64748b", marginBottom:8 }}>
                          {p.itens.reduce((s,i)=>s+i.qtd,0)} peças · {fmtBRL(p.valor)}
                        </div>
                        <div style={{ display:"flex", gap:5 }}>
                          <button onClick={()=>setSel(p)} style={{ flex:1, padding:"5px 0", borderRadius:6, border:"1px solid #e2e8f0", background:"#f8fafc", color:"#475569", fontSize:11, cursor:"pointer", fontWeight:600 }}>
                            👁 Ver
                          </button>
                          {!isUltima && (
                            <button onClick={()=>avancarEtapa(p.id)} style={{ flex:2, padding:"5px 0", borderRadius:6, border:"none", background:cfg.text, color:"#fff", fontSize:11, cursor:"pointer", fontWeight:700 }}>
                              → {FLUXO_ATACADO_CFG[etapaIdx+1]?.icon} {FLUXO_ATACADO_CFG[etapaIdx+1]?.label}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    {pedidosEtapa.length===0 && (
                      <div style={{ padding:"16px 8px", textAlign:"center", color:"#cbd5e1", fontSize:11, border:"1px dashed #e2e8f0", borderRadius:8 }}>Vazio</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Detalhe do Pedido (Modal) ── */}
      {sel && (
        <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.55)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)" }} onClick={()=>setSel(null)}>
          <div style={{ background:"#fff", borderRadius:20, width:520, maxHeight:"90vh", overflow:"auto", boxShadow:"0 25px 60px rgba(0,0,0,0.25)" }} onClick={e=>e.stopPropagation()}>

            {/* Header */}
            <div style={{ padding:"22px 26px 18px", borderBottom:"1px solid #f1f5f9", display:"flex", justifyContent:"space-between" }}>
              <div>
                <div style={{ display:"flex", gap:8, marginBottom:6, alignItems:"center" }}>
                  <span style={{ fontSize:18, fontWeight:900, color:"#0f172a" }}>{sel.id}</span>
                  {sel.prioridade && <span style={{ background:"#fef2f2", color:"#dc2626", border:"1px solid #fca5a5", fontSize:10, fontWeight:800, padding:"2px 7px", borderRadius:5 }}>🔥 URGENTE</span>}
                </div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  <Badge cfg={CANAL_CFG[sel.canal]||CANAL_CFG.ML} small>{(CANAL_CFG[sel.canal]||CANAL_CFG.ML).icon} {sel.canalNome}</Badge>
                  <Badge cfg={STATUS_CFG[sel.status]||STATUS_CFG.pago} small>{(STATUS_CFG[sel.status]||STATUS_CFG.pago).label}</Badge>
                </div>
              </div>
              <button onClick={()=>setSel(null)} style={{ width:30, height:30, borderRadius:8, border:"1px solid #e2e8f0", background:"#f8fafc", cursor:"pointer", fontSize:14, color:"#64748b" }}>✕</button>
            </div>

            {/* Fluxo visual (só atacado) */}
            {sel.canal==="Atacado" && (
              <div style={{ padding:"14px 26px", borderBottom:"1px solid #f1f5f9", background:"#f8fafc" }}>
                <div style={{ fontSize:10, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, marginBottom:10 }}>Fluxo de Produção</div>
                <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                  {FLUXO_ATACADO_CFG.map((etapa, i) => {
                    const idx = FLUXO_ATACADO.indexOf(sel.status);
                    const done  = i < idx;
                    const atual = i === idx;
                    const cfg   = STATUS_CFG[etapa.key];
                    return (
                      <React.Fragment key={etapa.key}>
                        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
                          <div style={{ width:32, height:32, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, background: done?"#0f172a": atual? cfg.bg:"#f1f5f9", border: atual?`2px solid ${cfg.text}`:"2px solid transparent", boxShadow: atual?"0 0 0 3px "+cfg.border:"none" }}>
                            {done ? <span style={{ color:"#fff", fontSize:12 }}>✓</span> : etapa.icon}
                          </div>
                          <span style={{ fontSize:8, fontWeight: atual?800:500, color: done?"#0f172a": atual? cfg.text:"#94a3b8", textAlign:"center", whiteSpace:"nowrap" }}>{etapa.label}</span>
                        </div>
                        {i < FLUXO_ATACADO_CFG.length-1 && (
                          <div style={{ flex:1, height:2, background: done?"#0f172a":"#e2e8f0", minWidth:8 }}/>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ padding:"20px 26px", display:"flex", flexDirection:"column", gap:14 }}>
              {/* Cliente */}
              <div style={{ background:"#f8fafc", borderRadius:12, padding:"14px 16px" }}>
                <div style={{ fontSize:10, color:"#94a3b8", fontWeight:700, textTransform:"uppercase", marginBottom:6 }}>Cliente</div>
                <div style={{ fontSize:14, fontWeight:700, color:"#0f172a" }}>{sel.cliente}</div>
                {sel.clienteInfo?.cnpj     && <div style={{ fontSize:12, color:"#64748b", marginTop:2 }}>CNPJ: {sel.clienteInfo.cnpj}</div>}
                {sel.clienteInfo?.contato  && <div style={{ fontSize:12, color:"#64748b" }}>Contato: {sel.clienteInfo.contato}</div>}
                {sel.clienteInfo?.email    && <div style={{ fontSize:12, color:"#64748b" }}>{sel.clienteInfo.email}</div>}
                {sel.clienteInfo?.telefone && <div style={{ fontSize:12, color:"#64748b" }}>{sel.clienteInfo.telefone}</div>}
                {(sel.clienteInfo?.cidade||sel.clienteInfo?.uf) && <div style={{ fontSize:12, color:"#64748b" }}>{[sel.clienteInfo.cidade,sel.clienteInfo.uf].filter(Boolean).join(" – ")}</div>}
                {sel.vendedor && (
                  <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:6, padding:"6px 10px", background:"#f0fdf4", borderRadius:7, border:"1px solid #86efac" }}>
                    <span>🤝</span>
                    <span style={{ fontSize:12, fontWeight:700, color:"#15803d" }}>Vendedor: {sel.vendedor}</span>
                  </div>
                )}
                <div style={{ fontSize:12, color:"#64748b", marginTop:4 }}>{fmtDate(sel.data)}</div>
              </div>

              {/* Itens */}
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {sel.itens.map((it, i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:"#f8fafc", borderRadius:10 }}>
                    <div style={{ width:32, height:32, borderRadius:8, background:"#e2e8f0", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>👗</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>{it.nome}</div>
                      <div style={{ fontSize:11, color:"#94a3b8" }}>{it.sku}</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:13, fontWeight:700 }}>{fmtBRL(it.preco)}</div>
                      <div style={{ fontSize:11, color:"#94a3b8" }}>×{it.qtd}</div>
                    </div>
                  </div>
                ))}
              </div>

              {sel.pagamento && (
                <div style={{ background:"#f8fafc", borderRadius:10, padding:"10px 14px", fontSize:12, color:"#475569" }}>
                  💳 <strong>Pagamento:</strong> {sel.pagamento}
                  {sel.prazoEntrega && <> &nbsp;·&nbsp; 📅 <strong>Prazo:</strong> {sel.prazoEntrega}</>}
                </div>
              )}
              {sel.obs && (
                <div style={{ background:"#fefce8", borderRadius:10, padding:"10px 14px", border:"1px solid #fde047", fontSize:12, color:"#713f12" }}>
                  <div style={{ fontWeight:700, marginBottom:4 }}>📝 Observações</div>
                  <div style={{ lineHeight:1.6 }}>{sel.obs}</div>
                </div>
              )}

              {/* Total */}
              <div style={{ display:"flex", justifyContent:"flex-end", paddingTop:10, borderTop:"1px solid #e2e8f0" }}>
                <div style={{ fontSize:18, fontWeight:900, color:"#0f172a" }}>Total: {fmtBRL(sel.valor)}</div>
              </div>

              {/* Ações */}
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {/* Atacado: botão avançar etapa */}
                {sel.canal==="Atacado" && FLUXO_ATACADO.indexOf(sel.status) < FLUXO_ATACADO.length-1 && (() => {
                  const idx     = FLUXO_ATACADO.indexOf(sel.status);
                  const proxima = FLUXO_ATACADO_CFG[idx+1];
                  const cfg     = STATUS_CFG[proxima.key];
                  return (
                    <button onClick={()=>{ avancarEtapa(sel.id); setSel(prev=>({ ...prev, status: FLUXO_ATACADO[idx+1] })); }}
                      style={{ flex:1, padding:"10px 0", borderRadius:9, border:"none", background:cfg.text, color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                      {proxima.icon} Avançar para {proxima.label}
                    </button>
                  );
                })()}
                {/* E-commerce: Marcar como Enviado */}
                {sel.canal!=="Atacado" && sel.status==="pago" && (
                  <button onClick={()=>{ atualizarStatusPedido(sel.id,"enviado"); setSel(prev=>({...prev,status:"enviado"})); }}
                    style={{ flex:1, padding:"10px 0", borderRadius:9, border:"none", background:"#3b82f6", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                    📦 Marcar como Enviado
                  </button>
                )}
                {/* E-commerce: Marcar como Entregue */}
                {sel.canal!=="Atacado" && sel.status==="enviado" && (
                  <button onClick={()=>{ atualizarStatusPedido(sel.id,"entregue"); setSel(prev=>({...prev,status:"entregue"})); }}
                    style={{ flex:1, padding:"10px 0", borderRadius:9, border:"none", background:"#8b5cf6", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                    ✅ Marcar como Entregue
                  </button>
                )}
                {/* Imprimir (atacado) */}
                {sel.canal==="Atacado" && (
                  <button onClick={()=>gerarRelatorioPedido(sel)} style={{ padding:"10px 14px", borderRadius:9, border:"1px solid #e2e8f0", background:"#f8fafc", color:"#0f172a", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                    🖨️ Imprimir
                  </button>
                )}
                {/* Cancelar */}
                {sel.status!=="cancelado" && sel.status!=="aprovado" && sel.status!=="entregue" && (
                  <button onClick={()=>{ atualizarStatusPedido(sel.id,"cancelado"); setSel(null); }}
                    style={{ padding:"10px 14px", borderRadius:9, border:"1px solid #fca5a5", background:"#fef2f2", color:"#dc2626", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                    ✕ Cancelar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Novo Pedido Atacado */}
      {showNovoPedido && (
        <NovoPedidoAtacadoModal
          onClose={()=>setShowNovoPedido(false)}
          onSalvar={adicionarPedido}
        />
      )}
    </div>
  );
}
// ═══════════════════════════════════════════════════════════════════
// 8. MARKETPLACES — completo com conexão, sync, anúncios, logs e config
// ═══════════════════════════════════════════════════════════════════
// ─── Marketplace: estrutura com múltiplas contas por canal ──────
const MKT_CANAIS_CFG = {
  ml:     { label:"Mercado Livre", emoji:"🛍️", cor:"#f5c518", corDark:"#c9a400", bg:"#fffbeb", border:"#fcd34d" },
  shopee: { label:"Shopee",        emoji:"🟠", cor:"#f97316", corDark:"#ea6c0a", bg:"#fff7ed", border:"#fb923c" },
  tiktok: { label:"TikTok Shop",   emoji:"🎵", cor:"#8b5cf6", corDark:"#7c3aed", bg:"#f5f3ff", border:"#c4b5fd" },
};

const CONTAS_MKT_INIT = [
  // Mercado Livre
  { id:"ml-1", canal:"ml", nome:"Dona Onda Oficial",    conta:"donaonda_oficial",  email:"oficial@donaonda.com.br",  cnpj:"12.345.678/0001-01", seguidores:"4.2k",  conectada:true,  metricas:{ anuncios:312, ativos:287, pausados:25, vendas30d:847,  receita30d:67420, reputacao:98, conversao:3.8 }, sync:{ status:"ok",    pendentes:0, ultima:"2026-05-05T09:48:00", intervalo:5  }, token:{ expiraDias:87, renovadoEm:"2026-02-07" }, config:{ syncEstoque:true,  pausarZero:true,  importarPedidos:true,  syncPrecos:false, notifErros:true } },
  { id:"ml-2", canal:"ml", nome:"Dona Onda Plus",        conta:"donaonda_plus",     email:"plus@donaonda.com.br",     cnpj:"12.345.678/0002-02", seguidores:"1.8k",  conectada:true,  metricas:{ anuncios:145, ativos:132, pausados:13, vendas30d:310,  receita30d:24800, reputacao:95, conversao:3.2 }, sync:{ status:"ok",    pendentes:0, ultima:"2026-05-05T09:46:00", intervalo:5  }, token:{ expiraDias:55, renovadoEm:"2026-03-11" }, config:{ syncEstoque:true,  pausarZero:true,  importarPedidos:true,  syncPrecos:false, notifErros:true } },
  { id:"ml-3", canal:"ml", nome:"Onda Kids",             conta:"onda_kids_oficial", email:"kids@donaonda.com.br",     cnpj:"12.345.678/0003-03", seguidores:"890",   conectada:false, metricas:null, sync:null, token:null, config:{ syncEstoque:false, pausarZero:false, importarPedidos:false, syncPrecos:false, notifErros:false } },
  // Shopee
  { id:"sh-1", canal:"shopee", nome:"DonaOnda Shop",     conta:"DonaOndaOficial",   email:"shopee@donaonda.com.br",   cnpj:"12.345.678/0001-01", seguidores:"12.8k", conectada:true,  metricas:{ anuncios:198, ativos:176, pausados:22, vendas30d:634,  receita30d:44180, reputacao:96, conversao:4.2 }, sync:{ status:"ok",    pendentes:0, ultima:"2026-05-05T09:50:00", intervalo:5  }, token:{ expiraDias:42, renovadoEm:"2026-03-24" }, config:{ syncEstoque:true,  pausarZero:true,  importarPedidos:true,  syncPrecos:true,  notifErros:true } },
  { id:"sh-2", canal:"shopee", nome:"Onda Atacado Shop", conta:"onda_atacado",       email:"atacado@donaonda.com.br",  cnpj:"12.345.678/0002-02", seguidores:"3.1k",  conectada:true,  metricas:{ anuncios:87,  ativos:80,  pausados:7,  vendas30d:198,  receita30d:15640, reputacao:93, conversao:3.6 }, sync:{ status:"alerta", pendentes:2, ultima:"2026-05-05T09:30:00", intervalo:10 }, token:{ expiraDias:18, renovadoEm:"2026-04-17" }, config:{ syncEstoque:true,  pausarZero:true,  importarPedidos:true,  syncPrecos:true,  notifErros:true } },
  { id:"sh-3", canal:"shopee", nome:"Onda Kids Shopee",  conta:"onda_kids",          email:"kids.shopee@donaonda.com.br", cnpj:"12.345.678/0003-03", seguidores:"—", conectada:false, metricas:null, sync:null, token:null, config:{ syncEstoque:false, pausarZero:false, importarPedidos:false, syncPrecos:false, notifErros:false } },
  // TikTok
  { id:"tk-1", canal:"tiktok", nome:"@donaonda",         conta:"@donaonda",          email:"tiktok@donaonda.com.br",   cnpj:"12.345.678/0001-01", seguidores:"38.4k", conectada:true,  metricas:{ anuncios:94,  ativos:89,  pausados:5,  vendas30d:412,  receita30d:31290, reputacao:94, conversao:5.1 }, sync:{ status:"alerta", pendentes:3, ultima:"2026-05-05T09:45:00", intervalo:10 }, token:{ expiraDias:12, renovadoEm:"2026-04-23" }, config:{ syncEstoque:false, pausarZero:true,  importarPedidos:true,  syncPrecos:false, notifErros:true } },
  { id:"tk-2", canal:"tiktok", nome:"@donaondaplus",     conta:"@donaondaplus",      email:"tiktok.plus@donaonda.com.br", cnpj:"12.345.678/0002-02", seguidores:"11.2k", conectada:true,  metricas:{ anuncios:42, ativos:40, pausados:2, vendas30d:189, receita30d:14220, reputacao:91, conversao:4.7 }, sync:{ status:"ok", pendentes:0, ultima:"2026-05-05T09:40:00", intervalo:10 }, token:{ expiraDias:28, renovadoEm:"2026-04-07" }, config:{ syncEstoque:false, pausarZero:true,  importarPedidos:true,  syncPrecos:false, notifErros:true } },
  { id:"tk-3", canal:"tiktok", nome:"@ondakids",         conta:"@ondakids",          email:"kids.tiktok@donaonda.com.br", cnpj:"12.345.678/0003-03", seguidores:"—",   conectada:false, metricas:null, sync:null, token:null, config:{ syncEstoque:false, pausarZero:false, importarPedidos:false, syncPrecos:false, notifErros:false } },
];

const ANUNCIOS_MKT_INIT = [
  { id:"MLB-1001", contaId:"ml-1", canal:"ml", titulo:"Blusa Cropped Onda – Rosa",   sku:"BLU-CRP-ROS", preco:89.90,  vendas7d:28, status:"ativo",   visitas:412,  categoria:"Blusas",   estoqueSincronizado:true  },
  { id:"MLB-1002", contaId:"ml-1", canal:"ml", titulo:"Calça Wide Leg Mar – Preto",  sku:"CAL-WDL-PRT", preco:159.90, vendas7d:14, status:"ativo",   visitas:298,  categoria:"Calças",   estoqueSincronizado:true  },
  { id:"MLB-1003", contaId:"ml-1", canal:"ml", titulo:"Short Surf Vibes – Branco",   sku:"SHT-SRF-BRA", preco:79.90,  vendas7d:41, status:"ativo",   visitas:601,  categoria:"Shorts",   estoqueSincronizado:true  },
  { id:"MLB-1004", contaId:"ml-1", canal:"ml", titulo:"Vestido Midi Praiana – Azul", sku:"VES-MDI-AZL", preco:199.90, vendas7d:0,  status:"pausado", visitas:89,   categoria:"Vestidos", estoqueSincronizado:false },
  { id:"MLB-2001", contaId:"ml-2", canal:"ml", titulo:"Blusa Cropped Plus – Rosa",   sku:"BLU-CRP-ROS", preco:99.90,  vendas7d:18, status:"ativo",   visitas:280,  categoria:"Blusas",   estoqueSincronizado:true  },
  { id:"MLB-2002", contaId:"ml-2", canal:"ml", titulo:"Calça Wide Leg Plus",         sku:"CAL-WDL-PRT", preco:169.90, vendas7d:9,  status:"ativo",   visitas:190,  categoria:"Calças",   estoqueSincronizado:true  },
  { id:"SHP-1001", contaId:"sh-1", canal:"shopee", titulo:"Blusa Cropped Onda Rosa",    sku:"BLU-CRP-ROS", preco:84.90,  vendas7d:31, status:"ativo",   visitas:528,  categoria:"Blusas",   estoqueSincronizado:true  },
  { id:"SHP-1002", contaId:"sh-1", canal:"shopee", titulo:"Short Surf Vibes Branco",    sku:"SHT-SRF-BRA", preco:75.90,  vendas7d:52, status:"ativo",   visitas:710,  categoria:"Shorts",   estoqueSincronizado:true  },
  { id:"SHP-1003", contaId:"sh-1", canal:"shopee", titulo:"Vestido Midi Praiana Azul",  sku:"VES-MDI-AZL", preco:189.90, vendas7d:0,  status:"pausado", visitas:102,  categoria:"Vestidos", estoqueSincronizado:false },
  { id:"SHP-2001", contaId:"sh-2", canal:"shopee", titulo:"Short Surf Atacado",         sku:"SHT-SRF-BRA", preco:72.00,  vendas7d:24, status:"ativo",   visitas:310,  categoria:"Shorts",   estoqueSincronizado:true  },
  { id:"SHP-2002", contaId:"sh-2", canal:"shopee", titulo:"Blusa Cropped Atacado",      sku:"BLU-CRP-ROS", preco:78.00,  vendas7d:19, status:"ativo",   visitas:248,  categoria:"Blusas",   estoqueSincronizado:false },
  { id:"TKT-1001", contaId:"tk-1", canal:"tiktok", titulo:"Blusa Cropped Onda 🌊",      sku:"BLU-CRP-ROS", preco:79.90,  vendas7d:44, status:"ativo",   visitas:2840, categoria:"Blusas",   estoqueSincronizado:true  },
  { id:"TKT-1002", contaId:"tk-1", canal:"tiktok", titulo:"Short Surf Verão ☀️",        sku:"SHT-SRF-BRA", preco:72.90,  vendas7d:61, status:"ativo",   visitas:4110, categoria:"Shorts",   estoqueSincronizado:false },
  { id:"TKT-1003", contaId:"tk-1", canal:"tiktok", titulo:"Vestido Midi Praiana 🏖️",    sku:"VES-MDI-AZL", preco:184.90, vendas7d:0,  status:"pausado", visitas:390,  categoria:"Vestidos", estoqueSincronizado:false },
  { id:"TKT-2001", contaId:"tk-2", canal:"tiktok", titulo:"Blusa Plus Onda 🌊",          sku:"BLU-CRP-ROS", preco:89.90,  vendas7d:21, status:"ativo",   visitas:1420, categoria:"Blusas",   estoqueSincronizado:true  },
  { id:"TKT-2002", contaId:"tk-2", canal:"tiktok", titulo:"Calça Wide Plus ☀️",          sku:"CAL-WDL-PRT", preco:155.90, vendas7d:12, status:"ativo",   visitas:890,  categoria:"Calças",   estoqueSincronizado:true  },
];

const LOGS_MKT_INIT = [
  { id:1, contaId:"ml-1", canal:"ml",     tipo:"sync",   ok:true,  msg:"Estoque sincronizado: 287 anúncios atualizados",           data:"2026-05-05T09:48:00" },
  { id:2, contaId:"sh-1", canal:"shopee", tipo:"pedido", ok:true,  msg:"Novo pedido recebido: #SHP-32104 — R$ 154,50",             data:"2026-05-05T09:08:00" },
  { id:3, contaId:"tk-1", canal:"tiktok", tipo:"erro",   ok:false, msg:"Falha na sync de estoque: TKT-1002 (timeout na API)",      data:"2026-05-05T09:45:00" },
  { id:4, contaId:"tk-1", canal:"tiktok", tipo:"erro",   ok:false, msg:"Token expira em 12 dias — renovação recomendada",           data:"2026-05-05T09:00:00" },
  { id:5, contaId:"sh-2", canal:"shopee", tipo:"erro",   ok:false, msg:"Token expira em 18 dias — renovação recomendada",           data:"2026-05-05T08:50:00" },
  { id:6, contaId:"ml-1", canal:"ml",     tipo:"anuncio",ok:true,  msg:"Anúncio MLB-1004 pausado automaticamente (estoque zero)",   data:"2026-05-05T08:30:00" },
  { id:7, contaId:"sh-1", canal:"shopee", tipo:"anuncio",ok:true,  msg:"Anúncio SHP-1003 pausado automaticamente (estoque zero)",   data:"2026-05-05T08:30:00" },
  { id:8, contaId:"ml-2", canal:"ml",     tipo:"sync",   ok:true,  msg:"Preços atualizados em 22 anúncios com sucesso",             data:"2026-05-04T22:00:00" },
  { id:9, contaId:"tk-2", canal:"tiktok", tipo:"sync",   ok:true,  msg:"Sync completa: 40 anúncios ativos verificados",             data:"2026-05-04T21:00:00" },
];

// ─── MarketplacesPage ─────────────────────────────────────────────
function ProdutosPage() {
  const { produtos, estoque, adicionarProduto } = useApp();
  const [search, setSearch]       = useState("");
  const [catFilter, setCatFilter] = useState("todas");
  const [showForm, setShowForm]   = useState(false);
  const [selProd, setSelProd]     = useState(null);
  // Form state
  const [nome, setNome]           = useState("");
  const [categoria, setCategoria] = useState("");
  const [skuBase, setSkuBase]     = useState("");
  const [preco, setPreco]         = useState("");
  const [custo, setCusto]         = useState("");
  const [coresSel, setCoresSel]   = useState([]);
  const [tamsSel,  setTamsSel]    = useState([]);

  const filtered = useMemo(()=>{
    let r=[...produtos];
    if(search) r=r.filter(p=>p.nome.toLowerCase().includes(search.toLowerCase())||p.skuBase.toLowerCase().includes(search.toLowerCase()));
    if(catFilter!=="todas") r=r.filter(p=>p.categoria===catFilter);
    return r;
  },[produtos,search,catFilter]);

  const getEstoqueProduto = (skuBase) => estoque.filter(e=>e.sku.startsWith(skuBase)).reduce((s,e)=>s+e.total,0);
  const margem = custo&&preco ? (((preco-custo)/preco)*100).toFixed(1) : null;

  const handleSave = () => {
    if(!nome||!categoria||!skuBase||!preco) return;
    adicionarProduto({ nome, categoria, skuBase, preco:parseFloat(preco), custo:parseFloat(custo||0), cores:coresSel, tamanhos:tamsSel });
    setShowForm(false); setNome(""); setCategoria(""); setSkuBase(""); setPreco(""); setCusto(""); setCoresSel([]); setTamsSel([]);
  };

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
      {/* Stats */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14 }}>
        {[
          {l:"Total Produtos",  v:produtos.length,                                           a:"#3b82f6"},
          {l:"SKUs em Estoque", v:estoque.length,                                            a:"#f97316"},
          {l:"Ativos",          v:produtos.filter(p=>p.status==="ativo").length,             a:"#22c55e"},
          {l:"Em Rascunho",     v:produtos.filter(p=>p.status==="rascunho").length,          a:"#f59e0b"},
        ].map(s=>(
          <div key={s.l} style={{ background:"#fff",borderRadius:14,padding:"16px 20px",border:"1px solid #e8ecf0",borderTop:`3px solid ${s.a}`,boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize:22,fontWeight:900,color:"#0f172a" }}>{s.v}</div>
            <div style={{ fontSize:12,color:"#94a3b8",marginTop:2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ background:"#fff",borderRadius:12,padding:"12px 16px",border:"1px solid #e8ecf0",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap" }}>
        <div style={{ position:"relative",flex:"1 1 200px" }}>
          <span style={{ position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"#94a3b8" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar produto ou SKU..." style={{ width:"100%",padding:"8px 12px 8px 34px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box" }}/>
        </div>
        <div style={{ display:"flex",gap:6 }}>
          {["todas",...CATEGORIAS.slice(0,5)].map(c=>(
            <button key={c} onClick={()=>setCatFilter(c)} style={{ padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:catFilter===c?700:500,cursor:"pointer",border:`1px solid ${catFilter===c?"#f97316":"#e2e8f0"}`,background:catFilter===c?"#fff7ed":"#f8fafc",color:catFilter===c?"#c2410c":"#64748b" }}>
              {c==="todas"?"Todas":c}
            </button>
          ))}
        </div>
        <button onClick={()=>setShowForm(true)} style={{ marginLeft:"auto",padding:"8px 18px",borderRadius:9,border:"none",background:"#f97316",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer" }}>+ Novo Produto</button>
      </div>

      {/* Grid */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:16 }}>
        {filtered.map(p=>{
          const estoqueTotal = getEstoqueProduto(p.skuBase);
          const skus = p.cores.length * p.tamanhos.length;
          const statusCfg = p.status==="ativo"?{bg:"#f0fdf4",text:"#15803d",border:"#86efac"}:{bg:"#fafafa",text:"#71717a",border:"#e2e8f0"};
          return (
            <div key={p.id} onClick={()=>setSelProd(p)} style={{ background:"#fff",borderRadius:16,overflow:"hidden",border:"1px solid #e2e8f0",boxShadow:"0 1px 4px rgba(0,0,0,0.05)",transition:"all 0.15s",cursor:"pointer" }}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,0.1)"}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 1px 4px rgba(0,0,0,0.05)"}}>
              <div style={{ height:150,background:"linear-gradient(135deg,#f8fafc,#e8ecf4)",display:"flex",alignItems:"center",justifyContent:"center",position:"relative" }}>
                <span style={{ fontSize:44 }}>👗</span>
                <div style={{ position:"absolute",top:10,right:10 }}>
                  <span style={{ padding:"3px 9px",borderRadius:6,fontSize:11,fontWeight:700,background:statusCfg.bg,color:statusCfg.text,border:`1px solid ${statusCfg.border}` }}>{p.status==="ativo"?"Ativo":"Rascunho"}</span>
                </div>
              </div>
              <div style={{ padding:"14px 16px" }}>
                <div style={{ fontSize:14,fontWeight:800,color:"#0f172a",marginBottom:2 }}>{p.nome}</div>
                <div style={{ fontSize:12,color:"#94a3b8",marginBottom:10 }}>{p.categoria} · <code style={{ background:"#f1f5f9",padding:"1px 5px",borderRadius:4,color:"#475569" }}>{p.skuBase}</code></div>
                <div style={{ display:"flex",gap:4,marginBottom:10 }}>
                  {p.cores.map(c=>{const obj=CORES_PADRAO.find(x=>x.nome===c);return <span key={c} title={c} style={{ width:14,height:14,borderRadius:"50%",background:obj?.hex||"#ccc",border:"1.5px solid rgba(0,0,0,0.1)",display:"inline-block" }}/>;})
                  }
                  <span style={{ fontSize:11,color:"#94a3b8",alignSelf:"center",marginLeft:4 }}>{p.tamanhos.join("·")}</span>
                </div>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:16,fontWeight:900,color:"#0f172a" }}>{fmtBRL(p.preco)}</div>
                    <div style={{ fontSize:11,color:"#94a3b8" }}>{estoqueTotal} un · {skus} SKUs</div>
                  </div>
                  {estoqueTotal<10&&<span style={{ padding:"3px 8px",borderRadius:6,fontSize:10,fontWeight:700,background:"#fef2f2",color:"#dc2626",border:"1px solid #fca5a5" }}>Estoque baixo</span>}
                </div>
              </div>
            </div>
          );
        })}
        <div onClick={()=>setShowForm(true)} style={{ border:"2px dashed #e2e8f0",borderRadius:16,minHeight:280,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",gap:8,transition:"all 0.15s" }}
          onMouseEnter={e=>{e.currentTarget.style.borderColor="#f97316";e.currentTarget.style.background="#fff7ed"}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor="#e2e8f0";e.currentTarget.style.background="transparent"}}>
          <div style={{ width:44,height:44,borderRadius:12,background:"#f1f5f9",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22 }}>+</div>
          <span style={{ fontSize:13,fontWeight:700,color:"#64748b" }}>Novo Produto</span>
        </div>
      </div>

      {/* ── Drawer de detalhe do produto ── */}
      {selProd&&(
        <div style={{ position:"fixed",inset:0,zIndex:100,display:"flex" }} onClick={()=>setSelProd(null)}>
          <div style={{ flex:1,background:"rgba(15,23,42,0.4)",backdropFilter:"blur(3px)" }}/>
          <div style={{ width:480,background:"#fff",height:"100vh",overflow:"auto",boxShadow:"-20px 0 60px rgba(0,0,0,0.2)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ background:"#0f172a",padding:"22px 26px" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14 }}>
                <div>
                  <div style={{ fontSize:19,fontWeight:900,color:"#fff",marginBottom:4 }}>{selProd.nome}</div>
                  <code style={{ fontSize:11,color:"#64748b",background:"#1e293b",padding:"2px 8px",borderRadius:5 }}>{selProd.skuBase}</code>
                </div>
                <button onClick={()=>setSelProd(null)} style={{ width:30,height:30,borderRadius:8,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:14 }}>✕</button>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10 }}>
                {[
                  {l:"Preço Varejo",v:fmtBRL(selProd.preco)},
                  {l:"Custo",v:fmtBRL(selProd.custo)},
                  {l:"Margem",v:selProd.custo>0?`${(((selProd.preco-selProd.custo)/selProd.preco)*100).toFixed(1)}%`:"—"},
                ].map(s=>(
                  <div key={s.l} style={{ background:"#1e293b",borderRadius:10,padding:"10px 12px" }}>
                    <div style={{ fontSize:14,fontWeight:900,color:"#fff" }}>{s.v}</div>
                    <div style={{ fontSize:10,color:"#64748b" }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding:"22px 26px",display:"flex",flexDirection:"column",gap:16 }}>
              {/* Cores e tamanhos */}
              <div style={{ background:"#f8fafc",borderRadius:12,padding:"14px 16px" }}>
                <div style={{ fontSize:11,color:"#94a3b8",fontWeight:700,textTransform:"uppercase",marginBottom:8 }}>Cores</div>
                <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                  {selProd.cores.map(c=>{const obj=CORES_PADRAO.find(x=>x.nome===c);return(<span key={c} style={{ display:"flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:6,background:"#fff",border:"1px solid #e2e8f0",fontSize:12 }}><span style={{ width:10,height:10,borderRadius:"50%",background:obj?.hex||"#ccc",display:"inline-block" }}/>{c}</span>);})}
                </div>
                <div style={{ fontSize:11,color:"#94a3b8",fontWeight:700,textTransform:"uppercase",marginTop:12,marginBottom:8 }}>Tamanhos</div>
                <div style={{ display:"flex",gap:6 }}>
                  {selProd.tamanhos.map(t=><span key={t} style={{ padding:"4px 10px",borderRadius:6,background:"#0f172a",color:"#fff",fontSize:12,fontWeight:700 }}>{t}</span>)}
                </div>
              </div>
              {/* SKUs em estoque */}
              <div>
                <div style={{ fontSize:12,fontWeight:700,color:"#0f172a",marginBottom:10 }}>SKUs em Estoque</div>
                <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                  {estoque.filter(e=>e.sku.startsWith(selProd.skuBase)).map(e=>{
                    const nv=nivelEstoque(e); const nc=NIVEL_CFG[nv];
                    const disp=Math.max(0,e.total-e.reservado);
                    return (
                      <div key={e.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"8px 12px",background:"#f8fafc",borderRadius:8,border:"1px solid #f1f5f9" }}>
                        <code style={{ fontSize:10,color:"#475569",background:"#e2e8f0",padding:"1px 5px",borderRadius:4 }}>{e.sku}</code>
                        <span style={{ fontSize:12,color:"#64748b",flex:1 }}>{e.variacao}</span>
                        <span style={{ fontSize:13,fontWeight:800,color:"#0f172a" }}>{disp}</span>
                        <span style={{ padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:nc.bg,color:nc.text }}>{nc.label}</span>
                      </div>
                    );
                  })}
                  {estoque.filter(e=>e.sku.startsWith(selProd.skuBase)).length===0&&(
                    <div style={{ textAlign:"center",padding:"20px",color:"#94a3b8",fontSize:12 }}>Nenhum SKU em estoque</div>
                  )}
                </div>
              </div>
              {/* Status */}
              <div style={{ display:"flex",gap:8 }}>
                <div style={{ fontSize:11,fontWeight:700,color:"#64748b",alignSelf:"center" }}>Status:</div>
                {["ativo","rascunho"].map(s=>(
                  <div key={s} style={{ padding:"6px 14px",borderRadius:8,fontSize:12,fontWeight:selProd.status===s?700:500,cursor:"default",border:`1px solid ${selProd.status===s?"#f97316":"#e2e8f0"}`,background:selProd.status===s?"#fff7ed":"#f8fafc",color:selProd.status===s?"#c2410c":"#64748b" }}>
                    {s==="ativo"?"✅ Ativo":"📝 Rascunho"}
                  </div>
                ))}
              </div>
              <div style={{ background:"#fefce8",borderRadius:10,padding:"12px 14px",border:"1px solid #fde047",fontSize:12,color:"#713f12" }}>
                💡 Para editar produto, preço ou status, utilize a gestão completa na versão com backend (Passo 5+).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm&&(
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.6)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(5px)" }} onClick={()=>setShowForm(false)}>
          <div style={{ background:"#fff",borderRadius:20,width:560,maxHeight:"90vh",overflow:"auto",boxShadow:"0 30px 70px rgba(0,0,0,0.25)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ padding:"22px 26px 18px",background:"#0f172a",borderRadius:"20px 20px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div><div style={{ fontSize:17,fontWeight:900,color:"#fff" }}>Novo Produto</div><div style={{ fontSize:12,color:"#64748b" }}>Preencha as informações</div></div>
              <button onClick={()=>setShowForm(false)} style={{ width:30,height:30,borderRadius:7,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:14 }}>✕</button>
            </div>
            <div style={{ padding:"22px 26px",display:"flex",flexDirection:"column",gap:16 }}>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
                {[{label:"Nome do Produto *",value:nome,set:setNome,placeholder:"Ex: Blusa Cropped Verão",col:"1/-1"},{label:"SKU Base *",value:skuBase,set:setSkuBase,placeholder:"Ex: BLU-CRP"},{label:"Preço Varejo (R$) *",value:preco,set:setPreco,placeholder:"0,00",type:"number"},{label:"Custo (R$)",value:custo,set:setCusto,placeholder:"0,00",type:"number"}].map(f=>(
                  <div key={f.label} style={{ gridColumn:f.col }}>
                    <label style={{ fontSize:12,fontWeight:700,color:"#374151",display:"block",marginBottom:5 }}>{f.label}</label>
                    <input value={f.value} onChange={e=>f.set(e.target.value)} type={f.type||"text"} placeholder={f.placeholder} style={{ width:"100%",padding:"9px 12px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:13,outline:"none",boxSizing:"border-box" }} onFocus={e=>e.target.style.borderColor="#f97316"} onBlur={e=>e.target.style.borderColor="#e2e8f0"}/>
                  </div>
                ))}
                <div style={{ gridColumn:"1/-1" }}>
                  <label style={{ fontSize:12,fontWeight:700,color:"#374151",display:"block",marginBottom:5 }}>Categoria *</label>
                  <select value={categoria} onChange={e=>setCategoria(e.target.value)} style={{ width:"100%",padding:"9px 12px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:13,background:"#fff" }}>
                    <option value="">Selecione...</option>
                    {CATEGORIAS.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              {margem&&(
                <div style={{ background:"#eff6ff",borderRadius:10,padding:"12px 16px",display:"flex",gap:20,border:"1px solid #93c5fd" }}>
                  <div style={{ textAlign:"center" }}><div style={{ fontSize:18,fontWeight:900,color:"#1d4ed8" }}>{margem}%</div><div style={{ fontSize:11,color:"#3b82f6" }}>Margem</div></div>
                  <div style={{ textAlign:"center" }}><div style={{ fontSize:18,fontWeight:900,color:"#1d4ed8" }}>{fmtBRL(preco-custo)}</div><div style={{ fontSize:11,color:"#3b82f6" }}>Lucro bruto</div></div>
                </div>
              )}
              <div>
                <div style={{ fontSize:12,fontWeight:700,color:"#374151",marginBottom:8 }}>Cores</div>
                <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
                  {CORES_PADRAO.map(c=>{const sel=coresSel.includes(c.nome);return(<button key={c.nome} onClick={()=>setCoresSel(p=>sel?p.filter(x=>x!==c.nome):[...p,c.nome])} style={{ display:"flex",alignItems:"center",gap:6,padding:"6px 12px",borderRadius:9,border:`2px solid ${sel?"#f97316":"#e2e8f0"}`,background:sel?"#fff7ed":"#fff",cursor:"pointer",fontSize:12,fontWeight:sel?700:400 }}><span style={{ width:12,height:12,borderRadius:"50%",background:c.hex,border:"1px solid rgba(0,0,0,0.1)",display:"inline-block" }}/>{c.nome}{sel&&" ✓"}</button>);})}
                </div>
              </div>
              <div>
                <div style={{ fontSize:12,fontWeight:700,color:"#374151",marginBottom:8 }}>Tamanhos</div>
                <div style={{ display:"flex",gap:8 }}>
                  {TAMANHOS.map(t=>{const sel=tamsSel.includes(t);return(<button key={t} onClick={()=>setTamsSel(p=>sel?p.filter(x=>x!==t):[...p,t])} style={{ width:50,height:50,borderRadius:10,border:`2px solid ${sel?"#f97316":"#e2e8f0"}`,background:sel?"#f97316":"#fff",color:sel?"#fff":"#475569",fontSize:13,fontWeight:800,cursor:"pointer" }}>{t}</button>);})}
                </div>
              </div>
              {coresSel.length>0&&tamsSel.length>0&&(
                <div style={{ background:"#f0fdf4",border:"1px solid #86efac",borderRadius:10,padding:"12px 16px" }}>
                  <div style={{ fontSize:13,fontWeight:700,color:"#15803d" }}>✅ {coresSel.length*tamsSel.length} variações serão criadas</div>
                  <div style={{ fontSize:12,color:"#166534",marginTop:2 }}>{coresSel.join(", ")} × {tamsSel.join(", ")}</div>
                </div>
              )}
              <div style={{ display:"flex",gap:10,paddingTop:4 }}>
                <button onClick={()=>setShowForm(false)} style={{ flex:1,padding:"10px 0",borderRadius:10,border:"1px solid #e2e8f0",background:"#fff",color:"#475569",fontSize:13,fontWeight:600,cursor:"pointer" }}>Cancelar</button>
                <button onClick={handleSave} style={{ flex:2,padding:"10px 0",borderRadius:10,border:"none",background:nome&&categoria&&skuBase&&preco?"#f97316":"#e2e8f0",color:nome&&categoria&&skuBase&&preco?"#fff":"#94a3b8",fontSize:13,fontWeight:700,cursor:"pointer" }}>✓ Cadastrar Produto</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 7. ESTOQUE — integrado ao estado global
// ═══════════════════════════════════════════════════════════════════

function EstoquePage() {
  const { estoque, movs, movimentarEstoque, referencias, adicionarReferencia } = useApp();
  const [tab, setTab]           = useState("estoque");
  const [search, setSearch]     = useState("");
  const [catFilter, setCatFilter]=useState("todas");
  const [movModal, setMovModal] = useState(null);
  const [mTipo, setMTipo]       = useState("entrada");
  const [mQtd,  setMQtd]        = useState("");
  const [mMotivo, setMMotivo]   = useState("");
  const [showRefModal, setShowRefModal] = useState(false);
  const [rNome,    setRNome]    = useState("");
  const [rSkuBase, setRSkuBase] = useState("");
  const [rCat,     setRCat]     = useState("");
  const [rGrade,   setRGrade]   = useState("");
  const [rPreco,   setRPreco]   = useState("");

  const handleSaveRef = () => {
    if (!rNome || !rSkuBase || !rGrade || !rCat) return;
    adicionarReferencia({ skuBase:rSkuBase, nome:rNome, categoria:rCat, grade:rGrade, precoAtacado:parseFloat(rPreco||0) });
    setShowRefModal(false);
    setRNome(""); setRSkuBase(""); setRCat(""); setRGrade(""); setRPreco("");
  };

  const alertas = estoque.filter(e=>nivelEstoque(e)!=="ok");
  const cats    = ["todas",...new Set(estoque.map(e=>e.categoria))];

  const filtered = useMemo(()=>{
    let r=[...estoque];
    if(search) r=r.filter(e=>e.sku.toLowerCase().includes(search.toLowerCase())||e.produto.toLowerCase().includes(search.toLowerCase()));
    if(catFilter!=="todas") r=r.filter(e=>e.categoria===catFilter);
    return r;
  },[estoque,search,catFilter]);

  const handleMov = () => {
    if(!mQtd||!mMotivo||!movModal) return;
    movimentarEstoque({ estoqueId:movModal.id, tipo:mTipo, qtd:Number(mQtd), motivo:mMotivo });
    setMovModal(null); setMQtd(""); setMMotivo(""); setMTipo("entrada");
  };

  const stats = {
    total: estoque.reduce((s,e)=>s+e.total,0),
    disp:  estoque.reduce((s,e)=>s+Math.max(0,e.total-e.reservado),0),
    res:   estoque.reduce((s,e)=>s+e.reservado,0),
    valor: estoque.reduce((s,e)=>s+e.total*e.custo,0),
  };

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
      {/* KPIs */}
      <div style={{ background:"#0f172a",borderRadius:16,padding:"18px 22px",display:"flex",gap:0 }}>
        {[{l:"Total em Estoque",v:stats.total,i:"📦",c:"#fff"},{l:"Disponível",v:stats.disp,i:"✅",c:"#22c55e"},{l:"Reservado",v:stats.res,i:"🔒",c:"#60a5fa"},{l:"SKUs Críticos",v:alertas.length,i:"⚠️",c:"#f87171"},{l:"Valor em Estoque",v:fmtBRL(stats.valor),i:"💰",c:"#fbbf24"}].map((s,i)=>(
          <div key={s.l} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 22px",borderRight:i<4?"1px solid #1e293b":"none" }}>
            <span style={{ fontSize:18 }}>{s.i}</span>
            <div><div style={{ fontSize:20,fontWeight:900,color:s.c,letterSpacing:"-0.5px" }}>{s.v}</div><div style={{ fontSize:10,color:"#475569" }}>{s.l}</div></div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ background:"#fff",borderRadius:12,padding:"10px 16px",border:"1px solid #e8ecf0",display:"flex",gap:4 }}>
        {[{k:"estoque",l:"📦 Estoque por SKU"},{k:"movimentacoes",l:"📋 Movimentações"},{k:"alertas",l:`⚠️ Alertas (${alertas.length})`},{k:"referencias",l:`📋 Referências (${referencias.length})`}].map(t=>(
          <button key={t.k} onClick={()=>setTab(t.k)} style={{ padding:"8px 16px",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:tab===t.k?700:500,background:tab===t.k?"#0f172a":"transparent",color:tab===t.k?"#fff":"#64748b" }}>{t.l}</button>
        ))}
      </div>

      {tab==="estoque"&&(
        <>
          <div style={{ background:"#fff",borderRadius:12,padding:"12px 16px",border:"1px solid #e8ecf0",display:"flex",gap:10,flexWrap:"wrap",alignItems:"center" }}>
            <div style={{ position:"relative",flex:"1 1 200px" }}>
              <span style={{ position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"#94a3b8" }}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar SKU ou produto..." style={{ width:"100%",padding:"8px 12px 8px 34px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box" }}/>
            </div>
            <div style={{ display:"flex",gap:6 }}>
              {cats.map(c=><button key={c} onClick={()=>setCatFilter(c)} style={{ padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:catFilter===c?700:500,cursor:"pointer",border:`1px solid ${catFilter===c?"#f97316":"#e2e8f0"}`,background:catFilter===c?"#fff7ed":"#f8fafc",color:catFilter===c?"#c2410c":"#64748b" }}>{c==="todas"?"Todas":c}</button>)}
            </div>
            <button onClick={()=>{
              const rows=[["SKU","Produto","Variação","Localização","Total","Reservado","Disponível","Mínimo","Nível"],...filtered.map(e=>[e.sku,e.produto,e.variacao,e.localizacao,e.total,e.reservado,Math.max(0,e.total-e.reservado),e.minimo,nivelEstoque(e)])];
              const csv=rows.map(r=>r.join(";")).join("\n");
              const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
              const url=URL.createObjectURL(blob);
              const a=document.createElement("a"); a.href=url; a.download="estoque_donaonda.csv"; a.click();
              URL.revokeObjectURL(url);
            }} style={{ padding:"7px 14px",borderRadius:8,border:"none",background:"#0f172a",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",marginLeft:"auto" }}>⬇ Exportar</button>
          </div>
          <div style={{ background:"#fff",borderRadius:14,overflow:"hidden",border:"1px solid #e8ecf0" }}>
            <div style={{ display:"grid",gridTemplateColumns:"160px 2fr 1fr 70px 70px 70px 90px 90px 110px",padding:"10px 20px",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",gap:10 }}>
              {["SKU","Produto","Local","Total","Reserv.","Disp.","Nível","Barra","Ação"].map(h=><span key={h} style={{ fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7 }}>{h}</span>)}
            </div>
            {filtered.map((e,i)=>{
              const nv=nivelEstoque(e); const nc=NIVEL_CFG[nv];
              const disp=Math.max(0,e.total-e.reservado);
              const pct=Math.min(100,Math.round((disp/Math.max(e.minimo,1))*100));
              return (
                <div key={e.id} style={{ display:"grid",gridTemplateColumns:"160px 2fr 1fr 70px 70px 70px 90px 90px 110px",padding:"12px 20px",gap:10,alignItems:"center",borderBottom:i<filtered.length-1?"1px solid #f1f5f9":"none",background:nv==="critico"||nv==="zerado"?"#fffafa":"#fff" }}>
                  <code style={{ fontSize:10,background:"#f1f5f9",padding:"2px 6px",borderRadius:5,color:"#475569" }}>{e.sku}</code>
                  <div><div style={{ fontSize:12,fontWeight:600,color:"#0f172a" }}>{e.produto}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{e.variacao}</div></div>
                  <span style={{ fontSize:11,color:"#64748b",background:"#f8fafc",padding:"2px 7px",borderRadius:5,border:"1px solid #e2e8f0",fontWeight:600 }}>{e.localizacao}</span>
                  <span style={{ fontSize:14,fontWeight:800,color:"#0f172a" }}>{e.total}</span>
                  <span style={{ fontSize:12,color:"#3b82f6",fontWeight:600 }}>{e.reservado}</span>
                  <span style={{ fontSize:14,fontWeight:800,color:disp<=0?"#dc2626":disp<e.minimo?"#d97706":"#15803d" }}>{disp}</span>
                  <span style={{ padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:700,background:nc.bg,color:nc.text }}>{nc.label}</span>
                  <div><div style={{ height:5,background:"#f1f5f9",borderRadius:3,overflow:"hidden" }}><div style={{ height:"100%",width:`${pct}%`,background:nc.bar,borderRadius:3 }}/></div><div style={{ fontSize:9,color:"#94a3b8",marginTop:2 }}>{pct}%</div></div>
                  <button onClick={()=>setMovModal(e)} style={{ padding:"6px 10px",borderRadius:7,border:"1px solid #e2e8f0",background:"#f8fafc",color:"#475569",fontSize:11,fontWeight:600,cursor:"pointer",whiteSpace:"nowrap" }}>+ Movimentar</button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab==="movimentacoes"&&(
        <div style={{ background:"#fff",borderRadius:14,overflow:"hidden",border:"1px solid #e8ecf0" }}>
          <div style={{ display:"grid",gridTemplateColumns:"36px 100px 180px 2fr 70px 80px 120px 100px",padding:"10px 20px",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",gap:10 }}>
            {["","Tipo","SKU","Produto / Motivo","Qtd","Saldo","Usuário","Data"].map(h=><span key={h} style={{ fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7 }}>{h}</span>)}
          </div>
          {movs.map((m,i)=>{
            const cfg=TIPO_MOV_CFG[m.tipo]||TIPO_MOV_CFG.ajuste;
            return (
              <div key={m.id} style={{ display:"grid",gridTemplateColumns:"36px 100px 180px 2fr 70px 80px 120px 100px",padding:"11px 20px",gap:10,alignItems:"center",borderBottom:i<movs.length-1?"1px solid #f1f5f9":"none",background:i%2===0?"#fff":"#fafbfc" }}>
                <div style={{ width:26,height:26,borderRadius:6,background:cfg.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12 }}>{cfg.icon}</div>
                <span style={{ padding:"2px 7px",borderRadius:5,fontSize:11,fontWeight:700,background:cfg.bg,color:cfg.text,border:`1px solid ${cfg.border}` }}>{cfg.label}</span>
                <code style={{ fontSize:10,background:"#f1f5f9",padding:"2px 6px",borderRadius:5,color:"#475569" }}>{m.sku}</code>
                <div><div style={{ fontSize:12,fontWeight:600,color:"#0f172a" }}>{m.produto}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{m.motivo}</div></div>
                <span style={{ fontSize:13,fontWeight:900,color:m.qtd>0?"#15803d":"#dc2626" }}>{m.qtd>0?"+":""}{m.qtd}</span>
                <span style={{ fontSize:13,fontWeight:700,color:"#0f172a" }}>{m.saldo}</span>
                <span style={{ fontSize:12,color:"#475569" }}>{m.usuario}</span>
                <span style={{ fontSize:11,color:"#94a3b8" }}>{fmtDate(m.data)}</span>
              </div>
            );
          })}
        </div>
      )}

      {tab==="alertas"&&(
        <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14 }}>
            {[{nv:"zerado",l:"Zerados"},{nv:"critico",l:"Críticos"},{nv:"baixo",l:"Baixos"}].map(b=>{
              const nc=NIVEL_CFG[b.nv]; const cnt=estoque.filter(e=>nivelEstoque(e)===b.nv).length;
              return <div key={b.nv} style={{ background:nc.bg,borderRadius:14,padding:"18px 22px",border:`1px solid ${nc.bar}44` }}><div style={{ fontSize:28,fontWeight:900,color:nc.text }}>{cnt}</div><div style={{ fontSize:13,color:"#64748b" }}>SKUs {b.l}</div></div>;
            })}
          </div>
          <div style={{ background:"#fff",borderRadius:14,overflow:"hidden",border:"1px solid #e8ecf0" }}>
            <div style={{ padding:"14px 22px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"center",background:"#fafbfc" }}>
              <span style={{ fontSize:14,fontWeight:800,color:"#0f172a" }}>⚠️ SKUs que precisam de atenção</span>
            </div>
            {alertas.length===0?(
              <div style={{ textAlign:"center",padding:"40px",color:"#94a3b8" }}><div style={{ fontSize:32,marginBottom:8 }}>🎉</div><div>Nenhum alerta!</div></div>
            ):alertas.map((e,i)=>{
              const nv=nivelEstoque(e); const nc=NIVEL_CFG[nv];
              const disp=Math.max(0,e.total-e.reservado);
              const falta=Math.max(0,e.minimo-disp);
              return (
                <div key={e.id} style={{ display:"grid",gridTemplateColumns:"8px 160px 2fr 80px 80px 90px 1fr 110px",padding:"13px 22px",gap:10,alignItems:"center",borderBottom:i<alertas.length-1?"1px solid #f1f5f9":"none",background:nv==="zerado"?"#fafafa":"#fff9f9" }}>
                  <div style={{ width:6,height:6,borderRadius:"50%",background:nc.bar }}/>
                  <code style={{ fontSize:10,background:"#f1f5f9",padding:"2px 6px",borderRadius:5,color:"#475569" }}>{e.sku}</code>
                  <div><div style={{ fontSize:12,fontWeight:600,color:"#0f172a" }}>{e.produto}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{e.variacao}</div></div>
                  <div style={{ textAlign:"center" }}><div style={{ fontSize:16,fontWeight:900,color:disp===0?"#71717a":"#dc2626" }}>{disp}</div><div style={{ fontSize:9,color:"#94a3b8" }}>Disponível</div></div>
                  <div style={{ textAlign:"center" }}><div style={{ fontSize:13,fontWeight:700,color:"#64748b" }}>{e.minimo}</div><div style={{ fontSize:9,color:"#94a3b8" }}>Mínimo</div></div>
                  <span style={{ padding:"3px 8px",borderRadius:6,fontSize:11,fontWeight:700,background:nc.bg,color:nc.text,textAlign:"center" }}>{nc.label}</span>
                  <div><div style={{ fontSize:11,color:"#94a3b8",marginBottom:4 }}>Comprar: <strong style={{ color:"#f97316" }}>{falta} un.</strong></div><div style={{ height:4,background:"#f1f5f9",borderRadius:2 }}><div style={{ height:"100%",width:`${Math.min(100,(disp/e.minimo)*100)}%`,background:nc.bar,borderRadius:2 }}/></div></div>
                  <button onClick={()=>{setMovModal(e);setMTipo("entrada");setTab("estoque");}} style={{ padding:"6px 12px",borderRadius:8,border:"1px solid #e2e8f0",background:"#fff",color:"#475569",fontSize:11,fontWeight:600,cursor:"pointer" }}>+ Entrada</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mov Modal */}
      {movModal&&(
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(5px)" }} onClick={()=>setMovModal(null)}>
          <div style={{ background:"#fff",borderRadius:20,width:460,boxShadow:"0 30px 70px rgba(0,0,0,0.25)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ padding:"20px 24px 16px",background:"#0f172a",borderRadius:"20px 20px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div><div style={{ fontSize:15,fontWeight:900,color:"#fff" }}>Nova Movimentação</div><code style={{ fontSize:11,color:"#64748b",background:"#1e293b",padding:"2px 7px",borderRadius:5 }}>{movModal.sku}</code></div>
              <button onClick={()=>setMovModal(null)} style={{ width:28,height:28,borderRadius:7,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:13 }}>✕</button>
            </div>
            <div style={{ padding:"20px 24px",display:"flex",flexDirection:"column",gap:16 }}>
              <div style={{ background:"#f8fafc",borderRadius:10,padding:"12px 14px",display:"flex",justifyContent:"space-between" }}>
                <div><div style={{ fontSize:13,fontWeight:700,color:"#0f172a" }}>{movModal.produto}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{movModal.variacao}</div></div>
                <div style={{ textAlign:"right" }}><div style={{ fontSize:18,fontWeight:900,color:"#0f172a" }}>{movModal.total}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{Math.max(0,movModal.total-movModal.reservado)} disp.</div></div>
              </div>
              <div>
                <div style={{ fontSize:12,fontWeight:700,color:"#374151",marginBottom:8 }}>Tipo</div>
                <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
                  {Object.entries(TIPO_MOV_CFG).map(([k,v])=>(
                    <button key={k} onClick={()=>setMTipo(k)} style={{ padding:"6px 12px",borderRadius:8,border:`1.5px solid ${mTipo===k?v.border:"#e2e8f0"}`,background:mTipo===k?v.bg:"#f8fafc",color:mTipo===k?v.text:"#64748b",fontSize:12,fontWeight:mTipo===k?700:500,cursor:"pointer" }}>
                      {v.icon} {v.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                <div>
                  <label style={{ fontSize:12,fontWeight:700,color:"#374151",display:"block",marginBottom:5 }}>Quantidade *</label>
                  <input type="number" value={mQtd} onChange={e=>setMQtd(e.target.value)} placeholder="0" style={{ width:"100%",padding:"10px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:16,fontWeight:800,textAlign:"center",outline:"none",boxSizing:"border-box" }} onFocus={e=>e.target.style.borderColor="#f97316"} onBlur={e=>e.target.style.borderColor="#e2e8f0"}/>
                </div>
                <div>
                  <label style={{ fontSize:12,fontWeight:700,color:"#374151",display:"block",marginBottom:5 }}>Motivo *</label>
                  <input value={mMotivo} onChange={e=>setMMotivo(e.target.value)} placeholder="Ex: Compra NF-001" style={{ width:"100%",padding:"10px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:13,outline:"none",boxSizing:"border-box" }} onFocus={e=>e.target.style.borderColor="#f97316"} onBlur={e=>e.target.style.borderColor="#e2e8f0"}/>
                </div>
              </div>
              {mQtd&&(
                <div style={{ background:"#f8fafc",borderRadius:10,padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                  <span style={{ fontSize:12,color:"#64748b" }}>Saldo após movimentação</span>
                  <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <span style={{ fontSize:14,fontWeight:700,color:"#94a3b8" }}>{movModal.total}</span>
                    <span style={{ color:"#94a3b8" }}>→</span>
                    <span style={{ fontSize:20,fontWeight:900,color:(mTipo==="entrada"?movModal.total+Number(mQtd):movModal.total-Number(mQtd))<movModal.minimo?"#dc2626":"#15803d" }}>
                      {mTipo==="entrada"?movModal.total+Number(mQtd):Math.max(0,movModal.total-Number(mQtd))}
                    </span>
                  </div>
                </div>
              )}
              <div style={{ display:"flex",gap:8 }}>
                <button onClick={()=>setMovModal(null)} style={{ flex:1,padding:"10px",borderRadius:10,border:"1px solid #e2e8f0",background:"#fff",color:"#475569",fontSize:13,fontWeight:600,cursor:"pointer" }}>Cancelar</button>
                <button onClick={handleMov} style={{ flex:2,padding:"10px",borderRadius:10,border:"none",background:mQtd&&mMotivo?"#f97316":"#e2e8f0",color:mQtd&&mMotivo?"#fff":"#94a3b8",fontSize:13,fontWeight:700,cursor:"pointer" }}>Registrar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Referências ── */}
      {tab==="referencias"&&(
        <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
          <div style={{ background:"#fff",borderRadius:12,padding:"12px 16px",border:"1px solid #e8ecf0",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <span style={{ fontSize:13,fontWeight:700,color:"#0f172a" }}>📋 Referências cadastradas — base para o sistema de grades</span>
            <button onClick={()=>setShowRefModal(true)} style={{ padding:"8px 18px",borderRadius:9,border:"none",background:"linear-gradient(135deg,#eab308,#f97316)",color:"#fff",fontSize:13,fontWeight:800,cursor:"pointer" }}>
              + Nova Referência
            </button>
          </div>
          <div style={{ background:"#fff",borderRadius:14,overflow:"hidden",border:"1px solid #e8ecf0" }}>
            <div style={{ display:"grid",gridTemplateColumns:"2fr 130px 130px 130px 110px",padding:"10px 20px",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",gap:12 }}>
              {["Referência / SKU","Categoria","Grade","Tamanhos","Preço Atacado"].map(h=>(
                <span key={h} style={{ fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7 }}>{h}</span>
              ))}
            </div>
            {referencias.map((ref,i)=>{
              const g = GRADES[ref.grade];
              return (
                <div key={ref.id} style={{ display:"grid",gridTemplateColumns:"2fr 130px 130px 130px 110px",padding:"13px 20px",gap:12,alignItems:"center",borderBottom:i<referencias.length-1?"1px solid #f1f5f9":"none",background:i%2===0?"#fff":"#fafbfc" }}>
                  <div>
                    <div style={{ fontSize:13,fontWeight:700,color:"#0f172a" }}>{ref.nome}</div>
                    <code style={{ fontSize:10,background:"#f1f5f9",padding:"1px 6px",borderRadius:4,color:"#475569" }}>{ref.skuBase}</code>
                  </div>
                  <span style={{ fontSize:12,color:"#475569" }}>{ref.categoria}</span>
                  {g ? (
                    <span style={{ padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:g.cor.bg,color:g.cor.text,border:`1px solid ${g.cor.border}`,display:"inline-flex",alignItems:"center",gap:4 }}>
                      {g.icon} {g.label}
                    </span>
                  ) : <span style={{ color:"#94a3b8",fontSize:12 }}>—</span>}
                  <div style={{ display:"flex",gap:4,flexWrap:"wrap" }}>
                    {g ? g.tamanhos.map(t=>(
                      <span key={t} style={{ padding:"1px 7px",borderRadius:5,fontSize:11,fontWeight:700,background:g.cor.bg,color:g.cor.text,border:`1px solid ${g.cor.border}` }}>{t}</span>
                    )) : <span style={{ color:"#94a3b8",fontSize:12 }}>—</span>}
                  </div>
                  <span style={{ fontSize:13,fontWeight:800,color:"#0f172a" }}>{ref.precoAtacado?fmtBRL(ref.precoAtacado):"—"}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12 }}>
            {Object.entries(GRADES).map(([key,g])=>(
              <div key={key} style={{ background:g.cor.bg,borderRadius:12,padding:"14px 16px",border:`1px solid ${g.cor.border}` }}>
                <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:8 }}>
                  <span style={{ fontSize:18 }}>{g.icon}</span>
                  <span style={{ fontSize:13,fontWeight:800,color:g.cor.text }}>{g.label}</span>
                </div>
                <div style={{ fontSize:12,color:"#475569",marginBottom:4 }}>Proporção: <strong>{g.proporcoes.join(" · ")}</strong></div>
                <div style={{ display:"flex",gap:4,flexWrap:"wrap" }}>
                  {g.tamanhos.map((t,i)=>(
                    <span key={t} style={{ padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:700,background:"#fff",color:g.cor.text,border:`1px solid ${g.cor.border}` }}>
                      {t}<span style={{ fontSize:9,opacity:0.7 }}> ×{g.proporcoes[i]}</span>
                    </span>
                  ))}
                </div>
                <div style={{ marginTop:8,fontSize:11,color:g.cor.text,fontWeight:600 }}>{g.proporcoes.reduce((s,p)=>s+p,0)} peças = 1 grade completa</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal nova referência */}
      {showRefModal&&(
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(5px)" }} onClick={()=>setShowRefModal(false)}>
          <div style={{ background:"#fff",borderRadius:20,width:500,boxShadow:"0 30px 70px rgba(0,0,0,0.25)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ padding:"20px 24px 16px",background:"#0f172a",borderRadius:"20px 20px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div>
                <div style={{ fontSize:16,fontWeight:900,color:"#fff" }}>Nova Referência</div>
                <div style={{ fontSize:11,color:"#64748b" }}>Selecione a grade correta — ela será usada nos pedidos de atacado</div>
              </div>
              <button onClick={()=>setShowRefModal(false)} style={{ width:28,height:28,borderRadius:7,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:13 }}>✕</button>
            </div>
            <div style={{ padding:"22px 24px",display:"flex",flexDirection:"column",gap:14 }}>
              {[
                {label:"Nome da Referência *",value:rNome,set:setRNome,placeholder:"Ex: Blusa Cropped Verão 2026"},
                {label:"SKU Base *",value:rSkuBase,set:setRSkuBase,placeholder:"Ex: BLU-CRP-V26"},
                {label:"Preço Atacado (R$)",value:rPreco,set:setRPreco,placeholder:"0,00",type:"number"},
              ].map(f=>(
                <div key={f.label}>
                  <label style={{ fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5 }}>{f.label}</label>
                  <input value={f.value} onChange={e=>f.set(e.target.value)} placeholder={f.placeholder} type={f.type||"text"}
                    style={{ width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box" }}/>
                </div>
              ))}
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5 }}>Categoria *</label>
                <select value={rCat} onChange={e=>setRCat(e.target.value)} style={{ width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box",cursor:"pointer" }}>
                  <option value="">Selecione</option>
                  {CATEGORIAS.map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:8 }}>Grade *</label>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8 }}>
                  {Object.entries(GRADES).map(([key,g])=>(
                    <button key={key} onClick={()=>setRGrade(key)}
                      style={{ padding:"12px 14px",borderRadius:10,border:`2px solid ${rGrade===key?g.cor.text:g.cor.border}`,background:rGrade===key?g.cor.bg:"#f8fafc",cursor:"pointer",textAlign:"left" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:4 }}>
                        <span style={{ fontSize:16 }}>{g.icon}</span>
                        <span style={{ fontSize:13,fontWeight:800,color:g.cor.text }}>{g.label}</span>
                      </div>
                      <div style={{ fontSize:11,color:"#475569" }}>{g.tamanhos.join(" · ")}</div>
                      <div style={{ fontSize:10,color:g.cor.text,fontWeight:700,marginTop:2 }}>Proporção: {g.proporcoes.join("·")}</div>
                    </button>
                  ))}
                </div>
              </div>
              {rGrade&&(
                <div style={{ background:GRADES[rGrade].cor.bg,borderRadius:10,padding:"12px 14px",border:`1px solid ${GRADES[rGrade].cor.border}` }}>
                  <div style={{ fontSize:11,fontWeight:700,color:GRADES[rGrade].cor.text,marginBottom:6 }}>✅ Preview: Grade {GRADES[rGrade].label}</div>
                  <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
                    {GRADES[rGrade].tamanhos.map((t,i)=>(
                      <span key={t} style={{ padding:"3px 10px",borderRadius:6,fontSize:12,fontWeight:800,background:"#fff",color:GRADES[rGrade].cor.text,border:`1px solid ${GRADES[rGrade].cor.border}` }}>
                        {t} <span style={{ fontSize:10,opacity:0.7 }}>×{GRADES[rGrade].proporcoes[i]}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display:"flex",gap:10,paddingTop:4 }}>
                <button onClick={()=>setShowRefModal(false)} style={{ flex:1,padding:"10px",borderRadius:9,border:"1px solid #e2e8f0",background:"#fff",color:"#475569",fontSize:13,fontWeight:600,cursor:"pointer" }}>Cancelar</button>
                <button onClick={handleSaveRef} style={{ flex:2,padding:"10px",borderRadius:9,border:"none",background:rNome&&rSkuBase&&rGrade&&rCat?"linear-gradient(135deg,#eab308,#f97316)":"#e2e8f0",color:rNome&&rSkuBase&&rGrade&&rCat?"#fff":"#94a3b8",fontSize:13,fontWeight:700,cursor:"pointer" }}>
                  ✓ Cadastrar Referência
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 8. MARKETPLACES — completo com conexão, sync, anúncios, logs e config
// ═══════════════════════════════════════════════════════════════════

function CRMPage() {
  const {clientes, pedidos, addNotif, adicionarPedido} = useApp();
  const [search, setSearch]           = useState("");
  const [tipoFilter, setTipoFilter]   = useState("todos");
  const [statusFilter,setStatusFilter]= useState("todos");
  const [sel, setSel]                 = useState(null);
  const [drawerTab, setDrawerTab]     = useState("perfil");
  const [nota, setNota]               = useState("");
  const [notas, setNotas]             = useState([
    {texto:"Cliente preferiu blusa rosa na última coleção.",autor:"Ana Paula",data:"2026-04-20"},
  ]);
  const [showNovoCliente,    setShowNovoCliente]    = useState(false);
  const [showContato,        setShowContato]        = useState(false);
  const [showNovoPedidoCRM,  setShowNovoPedidoCRM]  = useState(false);
  const [novoCliente, setNovoCliente] = useState({
    nome:"", email:"", tipo:"atacado", cidade:"", uf:"", status:"ativo",
    cnpj:"", cpf:"", telefone:"", whatsapp:"", contato:"",
    cep:"", endereco:"", bairro:"", complemento:"",
    vendedorResp:"", limiteCredito:"", condicaoPagamento:"",
    observacoes:"", tagInput:"", tags:[],
  });
  const [clientes2, setClientes2]     = useState([]);

  const todosClientes = useMemo(()=>[...clientes,...clientes2],[clientes,clientes2]);

  // pedidos reais vinculados ao cliente selecionado
  const pedidosCliente = useMemo(()=>{
    if(!sel) return [];
    return pedidos.filter(p=>p.cliente===sel.nome || p.cliente.includes(sel.nome.split(" ")[0]));
  },[pedidos,sel]);

  const receitaReal = useMemo(()=>{
    if(!sel) return 0;
    return pedidosCliente.filter(p=>p.status!=="cancelado").reduce((s,p)=>s+p.valor,0);
  },[pedidosCliente,sel]);

  const filtered = useMemo(()=>{
    let r=[...todosClientes];
    if(search) r=r.filter(c=>c.nome.toLowerCase().includes(search.toLowerCase())||c.email.toLowerCase().includes(search.toLowerCase()));
    if(tipoFilter!=="todos") r=r.filter(c=>c.tipo===tipoFilter);
    if(statusFilter!=="todos") r=r.filter(c=>c.status===statusFilter);
    return r.sort((a,b)=>b.valorTotal-a.valorTotal);
  },[todosClientes,search,tipoFilter,statusFilter]);

  const stats = {
    total:    todosClientes.length,
    atacado:  todosClientes.filter(c=>c.tipo==="atacado").length,
    ecom:     todosClientes.filter(c=>c.tipo==="ecommerce").length,
    inadim:   todosClientes.filter(c=>c.status==="inadimplente").length,
    receita:  todosClientes.reduce((s,c)=>s+(c.valorTotal||0),0),
  };

  const salvarNovoCliente = () => {
    if(!novoCliente.nome||!novoCliente.email) return;
    const novo = {
      id:Date.now(), ...novoCliente,
      totalCompras:0,
      valorTotal: novoCliente.limiteCredito ? 0 : 0,
      tags: novoCliente.tags||[],
    };
    // Remove campos de UI antes de salvar
    delete novo.tagInput;
    setClientes2(prev=>[...prev,novo]);
    setShowNovoCliente(false);
    setNovoCliente({
      nome:"", email:"", tipo:"atacado", cidade:"", uf:"", status:"ativo",
      cnpj:"", cpf:"", telefone:"", whatsapp:"", contato:"",
      cep:"", endereco:"", bairro:"", complemento:"",
      vendedorResp:"", limiteCredito:"", condicaoPagamento:"",
      observacoes:"", tagInput:"", tags:[],
    });
    addNotif(`Cliente "${novo.nome}" cadastrado com sucesso!`,"success");
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      {/* KPIs */}
      <div style={{background:"#0f172a",borderRadius:16,padding:"18px 24px",display:"flex",gap:0}}>
        {[
          {l:"Total Clientes",  v:stats.total,           i:"👥", c:"#fff"},
          {l:"Atacado",         v:stats.atacado,          i:"🏭", c:"#fbbf24"},
          {l:"E-commerce",      v:stats.ecom,             i:"🛍️", c:"#60a5fa"},
          {l:"Inadimplentes",   v:stats.inadim,           i:"⚠️", c:"#f87171"},
          {l:"Receita Acumulada",v:fmtBRL(stats.receita), i:"💰", c:"#34d399"},
        ].map((s,i)=>(
          <div key={s.l} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 22px",borderRight:i<4?"1px solid #1e293b":"none"}}>
            <span style={{fontSize:18}}>{s.i}</span>
            <div><div style={{fontSize:20,fontWeight:900,color:s.c,letterSpacing:"-0.5px"}}>{s.v}</div><div style={{fontSize:10,color:"#475569"}}>{s.l}</div></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{background:"#fff",borderRadius:12,padding:"12px 16px",border:"1px solid #e8ecf0",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:"1 1 200px"}}>
          <span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail..."
            style={{width:"100%",padding:"8px 12px 8px 34px",borderRadius:9,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
        </div>
        <div style={{display:"flex",gap:6}}>
          {["todos","atacado","ecommerce"].map(t=>{
            const cfg=t!=="todos"?TIPO_CLI[t]:null;
            return <button key={t} onClick={()=>setTipoFilter(t)} style={{padding:"6px 13px",borderRadius:8,fontSize:12,fontWeight:tipoFilter===t?700:500,cursor:"pointer",border:`1px solid ${tipoFilter===t?(cfg?.border||"#0f172a"):"#e2e8f0"}`,background:tipoFilter===t?(cfg?.bg||"#0f172a"):"#f8fafc",color:tipoFilter===t?(cfg?.text||"#fff"):"#64748b"}}>
              {t==="todos"?"Todos":cfg.icon+" "+cfg.label}
            </button>;
          })}
        </div>
        <div style={{display:"flex",gap:6,marginLeft:"auto"}}>
          {["todos","ativo","inadimplente"].map(s=>{
            const cfg=s!=="todos"?STATUS_CLI[s]:null;
            return <button key={s} onClick={()=>setStatusFilter(s)} style={{padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:statusFilter===s?700:500,cursor:"pointer",border:`1px solid ${statusFilter===s?(cfg?.border||"#0f172a"):"#e2e8f0"}`,background:statusFilter===s?(cfg?.bg||"#0f172a"):"#f8fafc",color:statusFilter===s?(cfg?.text||"#fff"):"#64748b"}}>
              {s==="todos"?"Todos":cfg.label}
            </button>;
          })}
        </div>
      </div>

      <div style={{fontSize:12,color:"#94a3b8",paddingLeft:2,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span>{filtered.length} cliente(s)</span>
        <button onClick={()=>setShowNovoCliente(true)} style={{padding:"8px 18px",borderRadius:9,border:"none",background:"#0f172a",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"}}>+ Novo Cliente</button>
      </div>

      {/* Table */}
      <div style={{background:"#fff",borderRadius:14,overflow:"hidden",border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 100px 120px 120px 90px 70px",padding:"11px 20px",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",gap:12}}>
          {["Cliente","Tipo","Localização","Pedidos","Total Gasto","Ticket Médio","Status",""].map(h=>(
            <span key={h} style={{fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7}}>{h}</span>
          ))}
        </div>
        {filtered.map((c,i)=>{
          const tipo  =TIPO_CLI[c.tipo];
          const status=STATUS_CLI[c.status]||STATUS_CLI.ativo;
          return (
            <div key={c.id} onClick={()=>{setSel(c);setDrawerTab("perfil");}} style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 100px 120px 120px 90px 70px",padding:"13px 20px",gap:12,alignItems:"center",borderBottom:i<filtered.length-1?"1px solid #f1f5f9":"none",cursor:"pointer",background:"#fff"}}
              onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
              onMouseLeave={e=>e.currentTarget.style.background="#fff"}>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{c.nome}</div>
                <div style={{fontSize:11,color:"#94a3b8",marginTop:1}}>{c.email}</div>
                <div style={{display:"flex",gap:4,marginTop:3,flexWrap:"wrap"}}>{c.tags.slice(0,2).map(t=><Tag key={t} tag={t}/>)}</div>
              </div>
              <span style={{padding:"3px 8px",borderRadius:6,fontSize:11,fontWeight:700,background:tipo.bg,color:tipo.text,border:`1px solid ${tipo.border}`,whiteSpace:"nowrap"}}>{tipo.icon} {tipo.label}</span>
              <span style={{fontSize:12,color:"#475569"}}>{c.cidade} – {c.uf}</span>
              <span style={{fontSize:13,fontWeight:700,color:"#0f172a",textAlign:"center"}}>{c.totalCompras}</span>
              <span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>{fmtBRL(c.valorTotal)}</span>
              <span style={{fontSize:13,color:"#475569"}}>{fmtBRL(Math.round(c.valorTotal/Math.max(1,c.totalCompras)))}</span>
              <div style={{display:"flex",alignItems:"center",gap:5}}>
                <div style={{width:7,height:7,borderRadius:"50%",background:status.dot}}/>
                <span style={{fontSize:12,fontWeight:600,color:status.text}}>{status.label}</span>
              </div>
              <button onClick={e=>{e.stopPropagation();setSel(c);setDrawerTab("perfil");}} style={{padding:"5px 12px",borderRadius:7,border:"1px solid #e2e8f0",background:"#f8fafc",color:"#475569",fontSize:12,cursor:"pointer",fontWeight:600}}>Ver →</button>
            </div>
          );
        })}
      </div>

      {/* Drawer lateral */}
      {sel&&(
        <div style={{position:"fixed",inset:0,zIndex:100,display:"flex"}} onClick={()=>setSel(null)}>
          <div style={{flex:1,background:"rgba(15,23,42,0.4)",backdropFilter:"blur(3px)"}}/>
          <div style={{width:500,background:"#fff",height:"100vh",overflow:"auto",boxShadow:"-20px 0 60px rgba(0,0,0,0.2)",display:"flex",flexDirection:"column"}} onClick={e=>e.stopPropagation()}>
            {/* Drawer Header */}
            <div style={{background:"#0f172a",padding:"22px 26px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                <div>
                  <div style={{display:"flex",gap:8,marginBottom:8}}>
                    <span style={{padding:"3px 9px",borderRadius:6,fontSize:11,fontWeight:700,background:TIPO_CLI[sel.tipo].bg,color:TIPO_CLI[sel.tipo].text,border:`1px solid ${TIPO_CLI[sel.tipo].border}`}}>{TIPO_CLI[sel.tipo].icon} {TIPO_CLI[sel.tipo].label}</span>
                    <span style={{padding:"3px 9px",borderRadius:6,fontSize:11,fontWeight:700,background:(STATUS_CLI[sel.status]||STATUS_CLI.ativo).bg,color:(STATUS_CLI[sel.status]||STATUS_CLI.ativo).text,border:`1px solid ${(STATUS_CLI[sel.status]||STATUS_CLI.ativo).border}`}}>{(STATUS_CLI[sel.status]||STATUS_CLI.ativo).label}</span>
                  </div>
                  <h2 style={{margin:0,fontSize:19,fontWeight:900,color:"#fff"}}>{sel.nome}</h2>
                  <div style={{fontSize:11,color:"#64748b",marginTop:3}}>{sel.email}</div>
                </div>
                <button onClick={()=>setSel(null)} style={{width:30,height:30,borderRadius:8,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:14}}>✕</button>
              </div>
              {/* Quick stats — dados reais */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                {[
                  {l:"Receita Real",v:fmtBRL(receitaReal)},
                  {l:"Pedidos Sistema",v:pedidosCliente.length},
                  {l:"Total Histórico",v:fmtBRL(sel.valorTotal)},
                ].map(s=>(
                  <div key={s.l} style={{background:"#1e293b",borderRadius:10,padding:"10px 12px"}}>
                    <div style={{fontSize:14,fontWeight:900,color:"#fff"}}>{s.v}</div>
                    <div style={{fontSize:10,color:"#64748b"}}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Drawer Tabs */}
            <div style={{display:"flex",borderBottom:"1px solid #e2e8f0",background:"#fafbfc"}}>
              {[{k:"perfil",l:"👤 Perfil"},{k:"pedidos",l:`🛒 Pedidos (${pedidosCliente.length})`},{k:"notas",l:"📝 Notas"}].map(t=>(
                <button key={t.k} onClick={()=>setDrawerTab(t.k)} style={{flex:1,padding:"12px 0",border:"none",background:"none",cursor:"pointer",borderBottom:`2px solid ${drawerTab===t.k?"#f97316":"transparent"}`,color:drawerTab===t.k?"#f97316":"#64748b",fontSize:12,fontWeight:drawerTab===t.k?700:500}}>{t.l}</button>
              ))}
            </div>

            <div style={{padding:"20px 26px",flex:1}}>
              {drawerTab==="perfil"&&(
                <div style={{display:"flex",flexDirection:"column",gap:14}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    {[{l:"Cidade / UF",v:`${sel.cidade} – ${sel.uf}`},{l:"Tipo",v:TIPO_CLI[sel.tipo].label},{l:"Total de Compras",v:sel.totalCompras},{l:"Status",v:(STATUS_CLI[sel.status]||STATUS_CLI.ativo).label}].map(f=>(
                      <div key={f.l} style={{background:"#f8fafc",borderRadius:10,padding:"10px 14px"}}>
                        <div style={{fontSize:10,color:"#94a3b8",fontWeight:700,textTransform:"uppercase",marginBottom:3,letterSpacing:0.5}}>{f.l}</div>
                        <div style={{fontSize:13,fontWeight:600,color:"#0f172a"}}>{f.v}</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{fontSize:11,color:"#94a3b8",fontWeight:700,textTransform:"uppercase",marginBottom:8}}>Etiquetas</div>
                    <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                      {sel.tags.map(t=><Tag key={t} tag={t}/>)}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8,marginTop:4}}>
                    <button
                      onClick={()=>{
                        if(sel?.tipo==="atacado"){
                          setShowNovoPedidoCRM(true);
                        } else {
                          addNotif("Pedido avulso disponível apenas para clientes Atacado.","info");
                        }
                      }}
                      style={{flex:1,padding:"10px 0",borderRadius:10,border:"none",background:"linear-gradient(135deg,#eab308,#f97316)",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",boxShadow:"0 4px 14px rgba(234,179,8,0.3)"}}>
                      🏭 + Novo Pedido
                    </button>
                    <button onClick={()=>setShowContato(true)} style={{padding:"10px 16px",borderRadius:10,border:"1px solid #e2e8f0",background:"#f8fafc",color:"#475569",fontSize:13,cursor:"pointer"}}>✉️</button>
                  </div>
                </div>
              )}

              {drawerTab==="pedidos"&&(
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  <div style={{fontSize:12,color:"#94a3b8",marginBottom:4}}>{pedidosCliente.length} pedido(s) no sistema</div>
                  {pedidosCliente.length===0?(
                    <div style={{textAlign:"center",padding:"40px 0",color:"#94a3b8"}}>
                      <div style={{fontSize:28,marginBottom:8}}>📭</div>
                      <div style={{fontSize:13}}>Nenhum pedido encontrado no sistema.</div>
                    </div>
                  ):pedidosCliente.map((p,i)=>{
                    const sc=STATUS_CFG[p.status]||STATUS_CFG.pago;
                    const cc=CANAL_CFG[p.canal]||CANAL_CFG.ML;
                    return (
                      <div key={p.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:"#f8fafc",borderRadius:12,border:"1px solid #e2e8f0"}}>
                        <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{p.id}</div><div style={{fontSize:11,color:"#94a3b8"}}>{fmtDate(p.data)}</div></div>
                        <Badge cfg={cc} small>{cc.icon} {cc.label}</Badge>
                        <Badge cfg={sc} small>{sc.label}</Badge>
                        <div style={{fontSize:14,fontWeight:900,color:"#0f172a"}}>{fmtBRL(p.valor)}</div>
                      </div>
                    );
                  })}
                  {pedidosCliente.length>0&&(
                    <div style={{textAlign:"right",paddingTop:10,borderTop:"1px solid #e2e8f0",fontSize:14,fontWeight:900,color:"#0f172a"}}>
                      Receita real: {fmtBRL(receitaReal)}
                    </div>
                  )}
                </div>
              )}

              {drawerTab==="notas"&&(
                <div style={{display:"flex",flexDirection:"column",gap:12}}>
                  {notas.map((n,i)=>(
                    <div key={i} style={{background:"#fefce8",border:"1px solid #fde047",borderRadius:12,padding:"12px 14px"}}>
                      <div style={{fontSize:13,color:"#0f172a",lineHeight:1.5}}>{n.texto}</div>
                      <div style={{fontSize:11,color:"#92400e",marginTop:6}}>{n.autor} · {n.data}</div>
                    </div>
                  ))}
                  <textarea value={nota} onChange={e=>setNota(e.target.value)} placeholder="Adicionar nota..."
                    rows={3} style={{width:"100%",padding:"10px 12px",borderRadius:10,border:"1px solid #e2e8f0",fontSize:13,resize:"none",fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}
                    onFocus={e=>e.target.style.borderColor="#f97316"} onBlur={e=>e.target.style.borderColor="#e2e8f0"}/>
                  <button onClick={()=>{if(nota.trim()){setNotas(p=>[...p,{texto:nota,autor:"Você",data:new Date().toLocaleDateString("pt-BR")}]);setNota("");addNotif("Nota salva!","success");}}} style={{padding:"9px 18px",borderRadius:9,border:"none",background:"#f97316",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",alignSelf:"flex-start"}}>Salvar Nota</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Novo Cliente — COMPLETO ── */}
      {showNovoCliente&&(
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.65)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(5px)"}} onClick={()=>setShowNovoCliente(false)}>
          <div style={{background:"#fff",borderRadius:20,width:680,maxHeight:"93vh",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 30px 80px rgba(0,0,0,0.35)"}} onClick={e=>e.stopPropagation()}>

            {/* Header */}
            <div style={{padding:"20px 26px 16px",background:"linear-gradient(135deg,#0f172a,#1e293b)",borderRadius:"20px 20px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:38,height:38,borderRadius:11,background:"linear-gradient(135deg,#3b82f6,#6366f1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>👥</div>
                <div>
                  <div style={{fontSize:16,fontWeight:900,color:"#fff"}}>Novo Cliente</div>
                  <div style={{fontSize:11,color:"#64748b"}}>Preencha os dados completos do cliente</div>
                </div>
              </div>
              <button onClick={()=>setShowNovoCliente(false)} style={{width:30,height:30,borderRadius:8,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:14}}>✕</button>
            </div>

            {/* Body scrollável */}
            <div style={{overflowY:"auto",flex:1,padding:"22px 26px",display:"flex",flexDirection:"column",gap:20}}>

              {/* Tipo */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>🏷️</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Tipo de Cliente</span>
                </div>
                <div style={{display:"flex",gap:10}}>
                  {["atacado","ecommerce"].map(t=>{
                    const cfg=TIPO_CLI[t];
                    const ativo=novoCliente.tipo===t;
                    return (
                      <button key={t} onClick={()=>setNovoCliente(p=>({...p,tipo:t}))}
                        style={{flex:1,padding:"14px 0",borderRadius:12,border:`2px solid ${ativo?cfg.text:cfg.border}`,background:ativo?cfg.bg:"#fff",color:cfg.text,fontWeight:800,fontSize:14,cursor:"pointer",textAlign:"center"}}>
                        <div style={{fontSize:22,marginBottom:4}}>{cfg.icon}</div>
                        <div>{cfg.label}</div>
                        <div style={{fontSize:10,fontWeight:500,marginTop:2,opacity:0.7}}>
                          {t==="atacado"?"CNPJ · Grades · Pedidos B2B":"CPF · Pedidos por canal"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dados Principais */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>🏢</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Dados Principais</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div style={{gridColumn:"1/-1"}}>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Nome / Empresa *</label>
                    <input value={novoCliente.nome} onChange={e=>setNovoCliente(p=>({...p,nome:e.target.value}))}
                      placeholder={novoCliente.tipo==="atacado"?"Ex: Boutique Norte Ltda.":"Ex: Maria Silva"}
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div style={{gridColumn:"1/-1"}}>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Nome do Contato / Responsável</label>
                    <input value={novoCliente.contato||""} onChange={e=>setNovoCliente(p=>({...p,contato:e.target.value}))}
                      placeholder="Ex: João da Silva"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>
                      {novoCliente.tipo==="atacado"?"CNPJ":"CPF"}
                    </label>
                    <input
                      value={novoCliente.tipo==="atacado"?(novoCliente.cnpj||""):(novoCliente.cpf||"")}
                      onChange={e=>setNovoCliente(p=>novoCliente.tipo==="atacado"?({...p,cnpj:e.target.value}):({...p,cpf:e.target.value}))}
                      placeholder={novoCliente.tipo==="atacado"?"00.000.000/0001-00":"000.000.000-00"}
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Status</label>
                    <select value={novoCliente.status} onChange={e=>setNovoCliente(p=>({...p,status:e.target.value}))}
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box",cursor:"pointer"}}>
                      <option value="ativo">Ativo</option>
                      <option value="inadimplente">Inadimplente</option>
                      <option value="inativo">Inativo</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Contato */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>📞</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Informações de Contato</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div style={{gridColumn:"1/-1"}}>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>E-mail *</label>
                    <input value={novoCliente.email} onChange={e=>setNovoCliente(p=>({...p,email:e.target.value}))}
                      placeholder="email@empresa.com.br" type="email"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Telefone</label>
                    <input value={novoCliente.telefone||""} onChange={e=>setNovoCliente(p=>({...p,telefone:e.target.value}))}
                      placeholder="(00) 0000-0000"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>WhatsApp</label>
                    <input value={novoCliente.whatsapp||""} onChange={e=>setNovoCliente(p=>({...p,whatsapp:e.target.value}))}
                      placeholder="(00) 00000-0000"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                </div>
              </div>

              {/* Endereço */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>📍</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Endereço</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>CEP</label>
                    <input value={novoCliente.cep||""} onChange={e=>setNovoCliente(p=>({...p,cep:e.target.value}))}
                      placeholder="00000-000"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div style={{gridColumn:"span 1"}}/>
                  <div style={{gridColumn:"1/-1"}}>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Endereço / Rua</label>
                    <input value={novoCliente.endereco||""} onChange={e=>setNovoCliente(p=>({...p,endereco:e.target.value}))}
                      placeholder="Ex: Rua das Flores, 123"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Bairro</label>
                    <input value={novoCliente.bairro||""} onChange={e=>setNovoCliente(p=>({...p,bairro:e.target.value}))}
                      placeholder="Ex: Centro"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Complemento</label>
                    <input value={novoCliente.complemento||""} onChange={e=>setNovoCliente(p=>({...p,complemento:e.target.value}))}
                      placeholder="Ex: Sala 01, Bloco B"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Cidade</label>
                    <input value={novoCliente.cidade} onChange={e=>setNovoCliente(p=>({...p,cidade:e.target.value}))}
                      placeholder="Ex: Fortaleza"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>UF</label>
                    <select value={novoCliente.uf} onChange={e=>setNovoCliente(p=>({...p,uf:e.target.value}))}
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box",cursor:"pointer"}}>
                      <option value="">Selecione</option>
                      {["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"].map(u=><option key={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Dados Comerciais */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>💼</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Dados Comerciais</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Vendedor Responsável</label>
                    <input value={novoCliente.vendedorResp||""} onChange={e=>setNovoCliente(p=>({...p,vendedorResp:e.target.value}))}
                      placeholder="Ex: Rafael Costa"
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Condição de Pagamento</label>
                    <select value={novoCliente.condicaoPagamento||""} onChange={e=>setNovoCliente(p=>({...p,condicaoPagamento:e.target.value}))}
                      style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box",cursor:"pointer"}}>
                      <option value="">Selecione</option>
                      {["À vista","30 dias","60 dias","30/60 dias","30/60/90 dias","Boleto","PIX","Transferência","Cartão"].map(p=><option key={p}>{p}</option>)}
                    </select>
                  </div>
                  {novoCliente.tipo==="atacado"&&(
                    <div style={{gridColumn:"1/-1"}}>
                      <label style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:5}}>Limite de Crédito (R$)</label>
                      <input value={novoCliente.limiteCredito||""} onChange={e=>setNovoCliente(p=>({...p,limiteCredito:e.target.value}))}
                        placeholder="Ex: 50000" type="number" min="0"
                        style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                      {novoCliente.limiteCredito&&Number(novoCliente.limiteCredito)>0&&(
                        <div style={{marginTop:4,fontSize:11,color:"#15803d",fontWeight:600}}>
                          Limite: {fmtBRL(novoCliente.limiteCredito)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Etiquetas */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>🏷️</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Etiquetas</span>
                </div>
                {(novoCliente.tags||[]).length>0&&(
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
                    {(novoCliente.tags||[]).map(t=>(
                      <span key={t} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"3px 10px",borderRadius:6,background:"#f1f5f9",border:"1px solid #e2e8f0",fontSize:12,fontWeight:600,color:"#475569"}}>
                        {t}
                        <button onClick={()=>setNovoCliente(p=>({...p,tags:(p.tags||[]).filter(x=>x!==t)}))}
                          style={{background:"none",border:"none",cursor:"pointer",color:"#94a3b8",fontSize:14,padding:0,lineHeight:1}}>×</button>
                      </span>
                    ))}
                  </div>
                )}
                <div style={{display:"flex",gap:8,marginBottom:8}}>
                  <input
                    value={novoCliente.tagInput||""}
                    onChange={e=>setNovoCliente(p=>({...p,tagInput:e.target.value}))}
                    onKeyDown={e=>{
                      if(e.key==="Enter"&&(novoCliente.tagInput||"").trim()){
                        e.preventDefault();
                        const tag=(novoCliente.tagInput||"").trim().toLowerCase().replace(/\s+/g,"-");
                        if(!(novoCliente.tags||[]).includes(tag))
                          setNovoCliente(p=>({...p,tags:[...(p.tags||[]),tag],tagInput:""}));
                        else setNovoCliente(p=>({...p,tagInput:""}));
                      }
                    }}
                    placeholder="Digite e pressione Enter para adicionar"
                    style={{flex:1,padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box"}}/>
                  <button onClick={()=>{
                    const tag=(novoCliente.tagInput||"").trim().toLowerCase().replace(/\s+/g,"-");
                    if(tag&&!(novoCliente.tags||[]).includes(tag))
                      setNovoCliente(p=>({...p,tags:[...(p.tags||[]),tag],tagInput:""}));
                    else setNovoCliente(p=>({...p,tagInput:""}));
                  }} style={{padding:"9px 16px",borderRadius:8,border:"1px solid #e2e8f0",background:"#f8fafc",color:"#475569",fontSize:13,cursor:"pointer",fontWeight:600,whiteSpace:"nowrap"}}>
                    + Adicionar
                  </button>
                </div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {["vip","grande-volume","recorrente","pagamento-em-dia","atraso-pagamento","tiktok","shopee"].filter(t=>!(novoCliente.tags||[]).includes(t)).map(t=>{
                    const cfg=TAG_CFG[t]||{bg:"#f1f5f9",text:"#475569",border:"#e2e8f0"};
                    return (
                      <button key={t} onClick={()=>setNovoCliente(p=>({...p,tags:[...(p.tags||[]),t]}))}
                        style={{padding:"3px 10px",borderRadius:6,fontSize:11,fontWeight:700,background:cfg.bg,color:cfg.text,border:`1px solid ${cfg.border}`,cursor:"pointer"}}>
                        + {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Observações */}
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:15}}>📝</span><span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>Observações</span>
                </div>
                <textarea value={novoCliente.observacoes||""} onChange={e=>setNovoCliente(p=>({...p,observacoes:e.target.value}))}
                  placeholder="Preferências, histórico relevante, instruções especiais..."
                  rows={3} style={{width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontSize:13,outline:"none",background:"#f8fafc",boxSizing:"border-box",resize:"vertical",minHeight:80,lineHeight:1.6,fontFamily:"inherit"}}/>
              </div>

              {/* Prévia */}
              {novoCliente.nome&&novoCliente.email&&(
                <div style={{background:"linear-gradient(135deg,#f0fdf4,#ecfdf5)",borderRadius:14,padding:"14px 18px",border:"1px solid #86efac"}}>
                  <div style={{fontSize:11,fontWeight:800,color:"#15803d",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>✅ Prévia do Cadastro</div>
                  <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                    <div><div style={{fontSize:10,color:"#64748b",fontWeight:700}}>NOME</div><div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{novoCliente.nome}</div></div>
                    <div><div style={{fontSize:10,color:"#64748b",fontWeight:700}}>E-MAIL</div><div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{novoCliente.email}</div></div>
                    <div><div style={{fontSize:10,color:"#64748b",fontWeight:700}}>TIPO</div><div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{TIPO_CLI[novoCliente.tipo]?.icon} {TIPO_CLI[novoCliente.tipo]?.label}</div></div>
                    {novoCliente.cidade&&<div><div style={{fontSize:10,color:"#64748b",fontWeight:700}}>CIDADE</div><div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{novoCliente.cidade}{novoCliente.uf?` – ${novoCliente.uf}`:""}</div></div>}
                    {(novoCliente.tags||[]).length>0&&(
                      <div>
                        <div style={{fontSize:10,color:"#64748b",fontWeight:700}}>TAGS</div>
                        <div style={{display:"flex",gap:4,marginTop:2}}>{(novoCliente.tags||[]).map(t=><Tag key={t} tag={t}/>)}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{padding:"16px 26px",borderTop:"1px solid #f1f5f9",display:"flex",gap:10,background:"#fff",borderRadius:"0 0 20px 20px",flexShrink:0}}>
              <button onClick={()=>setShowNovoCliente(false)} style={{flex:1,padding:"11px 0",borderRadius:10,border:"1px solid #e2e8f0",background:"#f8fafc",color:"#475569",fontSize:13,fontWeight:600,cursor:"pointer"}}>Cancelar</button>
              <button onClick={salvarNovoCliente} disabled={!novoCliente.nome.trim()||!novoCliente.email.trim()}
                style={{flex:2,padding:"11px 0",borderRadius:10,border:"none",background:novoCliente.nome&&novoCliente.email?"linear-gradient(135deg,#3b82f6,#6366f1)":"#e2e8f0",color:novoCliente.nome&&novoCliente.email?"#fff":"#94a3b8",fontSize:13,fontWeight:800,cursor:novoCliente.nome&&novoCliente.email?"pointer":"default",boxShadow:novoCliente.nome&&novoCliente.email?"0 4px 14px rgba(59,130,246,0.35)":"none"}}>
                ✓ Cadastrar Cliente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Contato ── */}
      {/* Modal Novo Pedido a partir do CRM */}
      {showNovoPedidoCRM&&sel&&(
        <NovoPedidoAtacadoModal
          clienteInicial={{ nome:sel.nome, email:sel.email, cidade:sel.cidade, uf:sel.uf }}
          onClose={()=>setShowNovoPedidoCRM(false)}
          onSalvar={(pedido)=>{
            const criado = adicionarPedido(pedido);
            setShowNovoPedidoCRM(false);
            // Troca a aba para mostrar o pedido recém-criado
            setDrawerTab("pedidos");
            return criado;
          }}
        />
      )}

      {showContato&&sel&&(
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(5px)"}} onClick={()=>setShowContato(false)}>
          <div style={{background:"#fff",borderRadius:20,width:420,boxShadow:"0 30px 70px rgba(0,0,0,0.25)"}} onClick={e=>e.stopPropagation()}>
            <div style={{padding:"20px 24px 16px",background:"#0f172a",borderRadius:"20px 20px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontSize:15,fontWeight:900,color:"#fff"}}>Contato — {sel.nome}</div><div style={{fontSize:11,color:"#64748b"}}>{sel.email}</div></div>
              <button onClick={()=>setShowContato(false)} style={{width:28,height:28,borderRadius:7,border:"1px solid #1e293b",background:"#1e293b",color:"#64748b",cursor:"pointer",fontSize:13}}>✕</button>
            </div>
            <div style={{padding:"22px 24px",display:"flex",flexDirection:"column",gap:12}}>
              <div style={{background:"#fefce8",borderRadius:10,padding:"12px 14px",border:"1px solid #fde047",fontSize:12,color:"#713f12"}}>
                💡 Na versão com backend, este modal enviará e-mail real ou mensagem WhatsApp para o cliente.
              </div>
              {[
                {icon:"📧",label:"Enviar e-mail",desc:sel.email,cor:"#3b82f6"},
                {icon:"💬",label:"Mensagem WhatsApp",desc:"Abre app de mensagens",cor:"#22c55e"},
              ].map(op=>(
                <button key={op.label} onClick={()=>{addNotif(`${op.label} para ${sel.nome} — integração em breve!`,"info");setShowContato(false);}}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderRadius:12,border:`1px solid ${op.cor}33`,background:`${op.cor}08`,cursor:"pointer",textAlign:"left"}}>
                  <span style={{fontSize:22}}>{op.icon}</span>
                  <div><div style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{op.label}</div><div style={{fontSize:11,color:"#64748b"}}>{op.desc}</div></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


function MarketplacesPage() {
  const { estoque, pedidos, addNotif } = useApp();
  const [contas,         setContas]        = useState(CONTAS_MKT_INIT);
  const [anuncios,       setAnuncios]      = useState(ANUNCIOS_MKT_INIT);
  const [logs,           setLogs]          = useState(LOGS_MKT_INIT);
  const [canalAtivo,     setCanalAtivo]    = useState("ml");
  const [contaAtiva,     setContaAtiva]    = useState("ml-1");
  const [tab,            setTab]           = useState("anuncios");
  const [search,         setSearch]        = useState("");
  const [statusFilter,   setStatusFilter]  = useState("todos");
  const [sincronizando,  setSincronizando] = useState(false);
  const [editPreco,      setEditPreco]     = useState(null);
  const [novoPreco,      setNovoPreco]     = useState("");
  const [showAddConta,   setShowAddConta]  = useState(false);
  const [showConectarModal, setShowConectarModal] = useState(false);
  const [novaConta,      setNovaConta]     = useState({ nome:"", conta:"", email:"", cnpj:"" });
  const [confirmarRemover, setConfirmarRemover] = useState(null);

  const cfgCanal   = MKT_CANAIS_CFG[canalAtivo];
  const contasCanal = contas.filter(c => c.canal === canalAtivo);
  const conta       = contas.find(c => c.id === contaAtiva) || contasCanal[0];

  const anunciosFiltrados = useMemo(() => {
    let r = anuncios.filter(a => a.contaId === contaAtiva);
    if (search)              r = r.filter(a => a.titulo.toLowerCase().includes(search.toLowerCase()) || a.sku.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== "todos") r = r.filter(a => a.status === statusFilter);
    return r;
  }, [anuncios, contaAtiva, search, statusFilter]);

  const getEstoqueSku = (skuBase) => estoque.filter(e => e.sku.startsWith(skuBase)).reduce((s,e) => s + Math.max(0, e.total - e.reservado), 0);
  const pedidosConta  = pedidos.filter(p => p.contaId === contaAtiva || (p.canal === {ml:"ML",shopee:"Shopee",tiktok:"TikTok"}[canalAtivo] && !p.contaId));
  const receitaConta  = pedidosConta.filter(p => p.status !== "cancelado").reduce((s,p) => s + p.valor, 0);
  const logsConta     = logs.filter(l => l.contaId === contaAtiva);

  // KPIs por canal (soma de todas as contas)
  const kpiCanal = useMemo(() => {
    const cs = contasCanal.filter(c => c.conectada && c.metricas);
    return {
      anuncios:   cs.reduce((s,c) => s + (c.metricas?.anuncios||0), 0),
      ativos:     cs.reduce((s,c) => s + (c.metricas?.ativos||0), 0),
      vendas30d:  cs.reduce((s,c) => s + (c.metricas?.vendas30d||0), 0),
      receita30d: cs.reduce((s,c) => s + (c.metricas?.receita30d||0), 0),
      contas:     cs.length,
    };
  }, [contas, canalAtivo]);

  const handleSync = () => {
    if (!conta?.conectada) return;
    setSincronizando(true);
    setTimeout(() => {
      setSincronizando(false);
      setContas(prev => prev.map(c => c.id !== contaAtiva ? c : { ...c, sync:{ ...c.sync, status:"ok", pendentes:0, ultima:new Date().toISOString() } }));
      const novoLog = { id:Date.now(), contaId:contaAtiva, canal:canalAtivo, tipo:"sync", ok:true, msg:`Sync concluída: ${conta?.metricas?.ativos||0} anúncios verificados`, data:new Date().toISOString() };
      setLogs(prev => [novoLog, ...prev]);
      addNotif(`${conta?.nome}: sincronização concluída!`, "success");
    }, 2000);
  };

  const toggleAnuncio = (id) => {
    setAnuncios(prev => prev.map(a => a.id !== id ? a : { ...a, status:a.status==="ativo"?"pausado":"ativo" }));
    const an = anuncios.find(a => a.id === id);
    addNotif(`Anúncio ${id} ${an?.status==="ativo"?"pausado":"ativado"}!`, "info");
  };

  const salvarPreco = (id) => {
    setAnuncios(prev => prev.map(a => a.id !== id ? a : { ...a, preco:parseFloat(novoPreco)||a.preco }));
    setEditPreco(null);
    addNotif("Preço atualizado!", "success");
  };

  const toggleConfig = (key) => {
    setContas(prev => prev.map(c => c.id !== contaAtiva ? c : { ...c, config:{ ...c.config, [key]:!c.config?.[key] } }));
    addNotif("Configuração salva!", "success");
  };

  const desconectar = () => {
    setContas(prev => prev.map(c => c.id !== contaAtiva ? c : { ...c, conectada:false, sync:null, token:null }));
    addNotif(`${conta?.nome} desconectada.`, "info");
  };

  const conectar = () => {
    setContas(prev => prev.map(c => c.id !== contaAtiva ? c : { ...c, conectada:true, sync:{ status:"ok", pendentes:0, ultima:new Date().toISOString(), intervalo:5 }, token:{ expiraDias:90, renovadoEm:new Date().toLocaleDateString("pt-BR") }, metricas:{ anuncios:0, ativos:0, pausados:0, vendas30d:0, receita30d:0, reputacao:100, conversao:0 } }));
    setShowConectarModal(false);
    addNotif(`${conta?.nome} conectada com sucesso!`, "success");
  };

  const adicionarConta = () => {
    if (!novaConta.nome || !novaConta.conta) return;
    const id = `${canalAtivo.slice(0,2)}-${Date.now()}`;
    setContas(prev => [...prev, { id, canal:canalAtivo, nome:novaConta.nome, conta:novaConta.conta, email:novaConta.email, cnpj:novaConta.cnpj, seguidores:"—", conectada:false, metricas:null, sync:null, token:null, config:{ syncEstoque:false, pausarZero:false, importarPedidos:false, syncPrecos:false, notifErros:false } }]);
    setNovaConta({ nome:"", conta:"", email:"", cnpj:"" });
    setShowAddConta(false);
    addNotif(`Conta "${novaConta.nome}" adicionada! Conecte para ativar.`, "success");
  };

  const removerConta = (id) => {
    const c = contas.find(c=>c.id===id);
    setContas(prev => prev.filter(c=>c.id!==id));
    if (contaAtiva === id) {
      const restantes = contas.filter(c=>c.canal===canalAtivo&&c.id!==id);
      setContaAtiva(restantes[0]?.id||"");
    }
    setConfirmarRemover(null);
    addNotif(`Conta "${c?.nome}" removida.`, "info");
  };

  const TIPO_LOG = { sync:{cor:"#3b82f6",icon:"↺"}, pedido:{cor:"#22c55e",icon:"🛒"}, erro:{cor:"#ef4444",icon:"✕"}, anuncio:{cor:"#f59e0b",icon:"📋"} };

  const inputStyle = { width:"100%", padding:"9px 12px", borderRadius:8, border:"1px solid #e2e8f0", fontSize:13, outline:"none", background:"#f8fafc", boxSizing:"border-box", fontFamily:"inherit" };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Cabeçalho: seletor de canal ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {Object.entries(MKT_CANAIS_CFG).map(([key, cfg]) => {
          const cs = contas.filter(c => c.canal === key);
          const ativas = cs.filter(c => c.conectada).length;
          const alertas = cs.filter(c => c.conectada && c.sync?.status === "alerta").length;
          const ativo = canalAtivo === key;
          return (
            <div key={key} onClick={() => { setCanalAtivo(key); setContaAtiva(cs[0]?.id||""); setTab("anuncios"); setSearch(""); setStatusFilter("todos"); }}
              style={{ background:ativo?cfg.bg:"#fff", border:`2px solid ${ativo?cfg.cor:"#e2e8f0"}`, borderRadius:18, padding:"16px 20px", cursor:"pointer", transition:"all 0.2s", boxShadow:ativo?`0 4px 20px ${cfg.cor}30`:"0 1px 4px rgba(0,0,0,0.06)", transform:ativo?"translateY(-2px)":"none" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:22 }}>{cfg.emoji}</span>
                  <span style={{ fontSize:15, fontWeight:900, color:"#0f172a" }}>{cfg.label}</span>
                </div>
                {alertas > 0 && <span style={{ background:"#fef2f2", color:"#dc2626", border:"1px solid #fca5a5", borderRadius:6, fontSize:10, fontWeight:700, padding:"2px 7px" }}>⚠️ {alertas}</span>}
              </div>
              <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                <span style={{ fontSize:12, fontWeight:700, color:cfg.corDark }}>{ativas}/{cs.length} contas ativas</span>
              </div>
              <div style={{ fontSize:12, color:"#64748b", marginTop:4 }}>
                {fmtBRL(cs.filter(c=>c.conectada&&c.metricas).reduce((s,c)=>s+(c.metricas?.receita30d||0),0))} em 30 dias
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Seletor de conta dentro do canal ── */}
      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e8ecf0", overflow:"hidden" }}>
        <div style={{ padding:"12px 20px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5 }}>
            {cfgCanal?.emoji} Contas {cfgCanal?.label}
          </span>
          <button onClick={() => setShowAddConta(true)}
            style={{ padding:"6px 14px", borderRadius:8, border:`1px solid ${cfgCanal?.border}`, background:cfgCanal?.bg, color:cfgCanal?.corDark, fontSize:12, fontWeight:700, cursor:"pointer" }}>
            + Nova Conta
          </button>
        </div>
        <div style={{ display:"flex", gap:0 }}>
          {contasCanal.map((c, i) => {
            const ativa = c.id === contaAtiva;
            const temAlerta = c.conectada && c.sync?.status === "alerta";
            const tokenBaixo = c.conectada && c.token && c.token.expiraDias <= 20;
            return (
              <div key={c.id}
                style={{ flex:1, padding:"14px 18px", cursor:"pointer", borderRight:i < contasCanal.length-1 ? "1px solid #f1f5f9" : "none",
                  background:ativa?cfgCanal?.bg:"#fff", borderBottom:ativa?`3px solid ${cfgCanal?.cor}`:"3px solid transparent", transition:"all 0.15s", position:"relative" }}
                onClick={() => { setContaAtiva(c.id); setTab("anuncios"); setSearch(""); setStatusFilter("todos"); }}>
                {/* Remove btn */}
                <button
                  onClick={e=>{ e.stopPropagation(); setConfirmarRemover(c.id); }}
                  style={{ position:"absolute", top:8, right:8, width:20, height:20, borderRadius:5, border:"1px solid #fca5a5", background:"#fef2f2", color:"#dc2626", cursor:"pointer", fontSize:10, display:"flex", alignItems:"center", justifyContent:"center", opacity:0.6 }}
                  title="Remover conta">✕</button>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6, paddingRight:24 }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:800, color: ativa ? cfgCanal?.corDark : "#0f172a" }}>{c.nome}</div>
                    <div style={{ fontSize:11, color:"#64748b", marginTop:1 }}>{c.conta}</div>
                    {c.email && <div style={{ fontSize:10, color:"#94a3b8", marginTop:1 }}>✉️ {c.email}</div>}
                    {c.cnpj  && <div style={{ fontSize:10, color:"#94a3b8" }}>🏢 {c.cnpj}</div>}
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:3 }}>
                    <span style={{ fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:5,
                      background:c.conectada?"#f0fdf4":"#f8fafc", color:c.conectada?"#15803d":"#94a3b8",
                      border:`1px solid ${c.conectada?"#86efac":"#e2e8f0"}` }}>
                      {c.conectada ? "● Conectada" : "○ Desconectada"}
                    </span>
                    {temAlerta && <span style={{ fontSize:9, fontWeight:700, color:"#f59e0b" }}>⚠️ Sync pendente</span>}
                    {tokenBaixo && <span style={{ fontSize:9, fontWeight:700, color:"#ef4444" }}>🔑 Token: {c.token.expiraDias}d</span>}
                  </div>
                </div>
                {c.metricas && (
                  <div style={{ display:"flex", gap:12, marginTop:4 }}>
                    <span style={{ fontSize:11, color:"#64748b" }}><strong style={{ color:"#0f172a" }}>{c.metricas.ativos}</strong> ativos</span>
                    <span style={{ fontSize:11, color:"#64748b" }}><strong style={{ color:"#0f172a" }}>{c.metricas.vendas30d}</strong> vendas/30d</span>
                    <span style={{ fontSize:11, color:"#64748b" }}><strong style={{ color:"#0f172a" }}>{fmtBRL(c.metricas.receita30d)}</strong></span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Conteúdo da conta selecionada ── */}
      {conta ? (
        <>
          {/* Tabs */}
          <div style={{ background:"#fff", borderRadius:12, padding:"10px 16px", border:"1px solid #e8ecf0", display:"flex", gap:6, alignItems:"center" }}>
            {[
              { k:"anuncios",  l:"📋 Anúncios" },
              { k:"pedidos",   l:`🛒 Pedidos (${pedidosConta.length})` },
              { k:"config",    l:"⚙️ Configurações" },
              { k:"logs",      l:`📜 Logs (${logsConta.length})` },
            ].map(t => (
              <button key={t.k} onClick={() => setTab(t.k)}
                style={{ padding:"8px 16px", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:600,
                  background:tab===t.k?cfgCanal?.cor:"transparent", color:tab===t.k?"#fff":"#64748b" }}>{t.l}</button>
            ))}
            <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center" }}>
              {conta.sync && (
                <span style={{ fontSize:11, color:conta.sync.status==="ok"?"#15803d":"#f59e0b", fontWeight:600 }}>
                  {conta.sync.status==="ok"?"✓ Sync OK":"⚠️ "+conta.sync.pendentes+" pendentes"}
                </span>
              )}
              {conta.conectada ? (
                <button onClick={handleSync} disabled={sincronizando}
                  style={{ padding:"7px 14px", borderRadius:8, border:"none", background:cfgCanal?.cor, color:"#fff", fontSize:12, fontWeight:700, cursor:"pointer", opacity:sincronizando?0.7:1 }}>
                  {sincronizando ? "⟳ Sincronizando..." : "↺ Sincronizar"}
                </button>
              ) : (
                <button onClick={() => setShowConectarModal(true)}
                  style={{ padding:"7px 14px", borderRadius:8, border:"none", background:"#0f172a", color:"#fff", fontSize:12, fontWeight:700, cursor:"pointer" }}>
                  🔗 Conectar
                </button>
              )}
            </div>
          </div>

          {/* ── TAB: Anúncios ── */}
          {tab==="anuncios" && (
            <>
              {!conta.conectada && (
                <div style={{ background:"#fef2f2", borderRadius:12, padding:"16px 20px", border:"1px solid #fca5a5", display:"flex", alignItems:"center", gap:12 }}>
                  <span style={{ fontSize:20 }}>🔌</span>
                  <div>
                    <div style={{ fontWeight:700, color:"#dc2626", fontSize:13 }}>Conta não conectada</div>
                    <div style={{ fontSize:12, color:"#64748b" }}>Conecte esta conta para visualizar e gerenciar anúncios.</div>
                  </div>
                  <button onClick={() => setShowConectarModal(true)} style={{ marginLeft:"auto", padding:"8px 16px", borderRadius:8, border:"none", background:"#0f172a", color:"#fff", fontSize:12, fontWeight:700, cursor:"pointer" }}>🔗 Conectar agora</button>
                </div>
              )}
              {conta.metricas && (
                <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
                  {[
                    { l:"Anúncios Ativos",   v:conta.metricas.ativos,                   a:cfgCanal?.cor },
                    { l:"Vendas 30 dias",    v:conta.metricas.vendas30d,                a:"#22c55e" },
                    { l:"Receita 30 dias",   v:fmtBRL(conta.metricas.receita30d),       a:"#8b5cf6" },
                    { l:"Reputação",         v:conta.metricas.reputacao+"%",            a:"#f59e0b" },
                  ].map(s => (
                    <div key={s.l} style={{ background:"#fff", borderRadius:12, padding:"14px 18px", border:"1px solid #e8ecf0", borderTop:`3px solid ${s.a}` }}>
                      <div style={{ fontSize:20, fontWeight:900, color:"#0f172a" }}>{s.v}</div>
                      <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{s.l}</div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ background:"#fff", borderRadius:12, padding:"12px 16px", border:"1px solid #e8ecf0", display:"flex", gap:8 }}>
                <div style={{ position:"relative", flex:1 }}>
                  <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:"#94a3b8" }}>🔍</span>
                  <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar anúncio ou SKU..."
                    style={{ width:"100%", padding:"8px 12px 8px 32px", borderRadius:8, border:"1px solid #e2e8f0", fontSize:13, outline:"none", background:"#f8fafc", boxSizing:"border-box" }}/>
                </div>
                {["todos","ativo","pausado"].map(s => (
                  <button key={s} onClick={() => setStatusFilter(s)}
                    style={{ padding:"7px 14px", borderRadius:8, fontSize:12, fontWeight:statusFilter===s?700:500, cursor:"pointer",
                      border:`1px solid ${statusFilter===s?cfgCanal?.cor:"#e2e8f0"}`, background:statusFilter===s?cfgCanal?.bg:"#f8fafc", color:statusFilter===s?cfgCanal?.corDark:"#64748b" }}>
                    {s==="todos"?"Todos":s.charAt(0).toUpperCase()+s.slice(1)}
                  </button>
                ))}
              </div>
              <div style={{ background:"#fff", borderRadius:14, overflow:"hidden", border:"1px solid #e8ecf0" }}>
                <div style={{ display:"grid", gridTemplateColumns:"80px 1fr 100px 90px 90px 90px 100px", padding:"10px 18px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", gap:10 }}>
                  {["ID","Título","SKU","Preço","Vendas 7d","Estoque","Ações"].map(h => (
                    <span key={h} style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:0.5 }}>{h}</span>
                  ))}
                </div>
                {anunciosFiltrados.length===0 && (
                  <div style={{ padding:"40px", textAlign:"center", color:"#94a3b8", fontSize:13 }}>
                    {conta.conectada ? "Nenhum anúncio encontrado" : "Conecte a conta para ver anúncios"}
                  </div>
                )}
                {anunciosFiltrados.map((a, i) => {
                  const estoqueDisp = getEstoqueSku(a.sku);
                  const semEstoque  = estoqueDisp === 0;
                  return (
                    <div key={a.id} style={{ display:"grid", gridTemplateColumns:"80px 1fr 100px 90px 90px 90px 100px", padding:"12px 18px", gap:10, alignItems:"center", borderBottom:i<anunciosFiltrados.length-1?"1px solid #f1f5f9":"none", background:semEstoque?"#fffbeb":"#fff" }}>
                      <span style={{ fontSize:11, fontWeight:700, color:"#64748b" }}>{a.id}</span>
                      <div>
                        <div style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>{a.titulo}</div>
                        <div style={{ fontSize:10, color:"#94a3b8" }}>{a.categoria}</div>
                      </div>
                      <code style={{ fontSize:11, background:"#f1f5f9", padding:"2px 6px", borderRadius:4, color:"#475569" }}>{a.sku}</code>
                      <div>
                        {editPreco===a.id ? (
                          <div style={{ display:"flex", gap:4 }}>
                            <input value={novoPreco} onChange={e=>setNovoPreco(e.target.value)} type="number" style={{ width:60, padding:"3px 6px", borderRadius:5, border:"1px solid #e2e8f0", fontSize:12 }}/>
                            <button onClick={()=>salvarPreco(a.id)} style={{ padding:"3px 7px", borderRadius:5, border:"none", background:"#0f172a", color:"#fff", fontSize:11, cursor:"pointer" }}>✓</button>
                          </div>
                        ) : (
                          <span onClick={()=>{setEditPreco(a.id);setNovoPreco(String(a.preco));}} style={{ fontSize:13, fontWeight:700, color:"#0f172a", cursor:"pointer", textDecoration:"underline dotted" }}>
                            {fmtBRL(a.preco)}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize:13, fontWeight:700, color:a.vendas7d>0?"#22c55e":"#94a3b8" }}>{a.vendas7d}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:semEstoque?"#ef4444":estoqueDisp<20?"#f59e0b":"#0f172a" }}>
                        {semEstoque?"⚠️ 0":estoqueDisp}
                      </span>
                      <button onClick={()=>toggleAnuncio(a.id)}
                        style={{ padding:"5px 10px", borderRadius:7, border:`1px solid ${a.status==="ativo"?"#fca5a5":"#86efac"}`, background:a.status==="ativo"?"#fef2f2":"#f0fdf4", color:a.status==="ativo"?"#dc2626":"#15803d", fontSize:11, fontWeight:700, cursor:"pointer" }}>
                        {a.status==="ativo" ? "Pausar" : "Ativar"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── TAB: Pedidos ── */}
          {tab==="pedidos" && (
            <div style={{ background:"#fff", borderRadius:14, overflow:"hidden", border:"1px solid #e8ecf0" }}>
              <div style={{ padding:"14px 20px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", fontSize:13, fontWeight:700, color:"#0f172a" }}>
                Pedidos de {conta.nome} — apenas histórico (gerenciados nos apps do marketplace)
              </div>
              {pedidosConta.length === 0 ? (
                <div style={{ padding:"40px", textAlign:"center", color:"#94a3b8", fontSize:13 }}>Nenhum pedido registrado nesta conta</div>
              ) : (
                <div>
                  <div style={{ display:"grid", gridTemplateColumns:"140px 1fr 120px 110px 100px", padding:"10px 20px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", gap:12 }}>
                    {["Pedido","Cliente","Valor","Status","Data"].map(h => (
                      <span key={h} style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:0.5 }}>{h}</span>
                    ))}
                  </div>
                  {pedidosConta.map((p,i) => {
                    const sc = STATUS_CFG[p.status] || STATUS_CFG.pago;
                    return (
                      <div key={p.id} style={{ display:"grid", gridTemplateColumns:"140px 1fr 120px 110px 100px", padding:"12px 20px", gap:12, alignItems:"center", borderBottom:i<pedidosConta.length-1?"1px solid #f1f5f9":"none" }}>
                        <span style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{p.id}</span>
                        <span style={{ fontSize:13, color:"#0f172a" }}>{p.cliente}</span>
                        <span style={{ fontSize:14, fontWeight:800 }}>{fmtBRL(p.valor)}</span>
                        <Badge cfg={sc} small>{sc.label}</Badge>
                        <span style={{ fontSize:11, color:"#94a3b8" }}>{fmtDate(p.data)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: Configurações ── */}
          {tab==="config" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {conta.token && (
                <div style={{ background:conta.token.expiraDias<=20?"#fef2f2":"#f0fdf4", borderRadius:12, padding:"14px 18px", border:`1px solid ${conta.token.expiraDias<=20?"#fca5a5":"#86efac"}` }}>
                  <div style={{ fontSize:13, fontWeight:700, color:conta.token.expiraDias<=20?"#dc2626":"#15803d" }}>
                    🔑 Token de acesso — expira em {conta.token.expiraDias} dias
                  </div>
                  <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>Renovado em {conta.token.renovadoEm}</div>
                </div>
              )}
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8ecf0", overflow:"hidden" }}>
                <div style={{ padding:"14px 18px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", fontSize:12, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5 }}>
                  Configurações de Integração — {conta.nome}
                </div>
                {[
                  { key:"syncEstoque",       label:"Sincronizar estoque automaticamente", desc:"Atualiza estoque nos anúncios em tempo real" },
                  { key:"pausarZero",        label:"Pausar anúncios com estoque zero",    desc:"Pausa automaticamente quando o estoque zera" },
                  { key:"importarPedidos",   label:"Importar pedidos automaticamente",    desc:"Importa novos pedidos para o sistema" },
                  { key:"syncPrecos",        label:"Sincronizar preços",                  desc:"Mantém preços atualizados via tabela de preços" },
                  { key:"notifErros",        label:"Notificações de erros",               desc:"Recebe alertas de falhas na integração" },
                ].map(opt => (
                  <div key={opt.key} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 18px", borderBottom:"1px solid #f1f5f9" }}>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>{opt.label}</div>
                      <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{opt.desc}</div>
                    </div>
                    <div onClick={()=>toggleConfig(opt.key)}
                      style={{ width:44, height:24, borderRadius:12, background:conta.config?.[opt.key]?cfgCanal?.cor:"#e2e8f0", cursor:"pointer", position:"relative", transition:"background 0.2s" }}>
                      <div style={{ position:"absolute", width:18, height:18, borderRadius:"50%", background:"#fff", top:3, left:conta.config?.[opt.key]?23:3, transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.2)" }}/>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", gap:10 }}>
                {conta.conectada ? (
                  <button onClick={desconectar} style={{ padding:"10px 20px", borderRadius:9, border:"1px solid #fca5a5", background:"#fef2f2", color:"#dc2626", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                    🔌 Desconectar conta
                  </button>
                ) : (
                  <button onClick={() => setShowConectarModal(true)} style={{ padding:"10px 20px", borderRadius:9, border:"none", background:"#0f172a", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                    🔗 Conectar conta
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ── TAB: Logs ── */}
          {tab==="logs" && (
            <div style={{ background:"#fff", borderRadius:14, overflow:"hidden", border:"1px solid #e8ecf0" }}>
              {logsConta.length === 0 ? (
                <div style={{ padding:"40px", textAlign:"center", color:"#94a3b8", fontSize:13 }}>Sem logs para esta conta</div>
              ) : logsConta.map((l,i) => {
                const t = TIPO_LOG[l.tipo] || TIPO_LOG.sync;
                return (
                  <div key={l.id} style={{ display:"flex", gap:12, alignItems:"flex-start", padding:"12px 18px", borderBottom:i<logsConta.length-1?"1px solid #f1f5f9":"none" }}>
                    <div style={{ width:28, height:28, borderRadius:8, background:l.ok?"#f0fdf4":"#fef2f2", border:`1px solid ${l.ok?"#86efac":"#fca5a5"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:t.cor, flexShrink:0 }}>
                      {t.icon}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:12, color:"#0f172a", fontWeight:500 }}>{l.msg}</div>
                      <div style={{ fontSize:10, color:"#94a3b8", marginTop:2 }}>{fmtDate(l.data)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : null}

      {/* ── Modal: Adicionar Nova Conta ── */}
      {showAddConta && (
        <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(5px)" }} onClick={()=>setShowAddConta(false)}>
          <div style={{ background:"#fff", borderRadius:20, width:440, boxShadow:"0 30px 70px rgba(0,0,0,0.25)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ padding:"20px 24px 16px", background:"#0f172a", borderRadius:"20px 20px 0 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:15, fontWeight:900, color:"#fff" }}>{cfgCanal?.emoji} Adicionar Conta — {cfgCanal?.label}</div>
                <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>Nova conta/loja separada neste marketplace</div>
              </div>
              <button onClick={()=>setShowAddConta(false)} style={{ width:28, height:28, borderRadius:7, border:"1px solid #1e293b", background:"#1e293b", color:"#64748b", cursor:"pointer", fontSize:13 }}>✕</button>
            </div>
            <div style={{ padding:"22px 24px", display:"flex", flexDirection:"column", gap:14 }}>
              {[
                { label:"Nome da Loja *",           field:"nome",  placeholder:"Ex: Dona Onda Kids",    required:true },
                { label:"Usuário / @ da conta *",   field:"conta", placeholder:"Ex: @donaondakids",     required:true },
                { label:"E-mail da conta",           field:"email", placeholder:"loja@email.com",        required:false },
                { label:"CNPJ da conta",             field:"cnpj",  placeholder:"00.000.000/0000-00",    required:false },
              ].map(f => (
                <div key={f.field}>
                  <label style={{ fontSize:11, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, display:"block", marginBottom:5 }}>{f.label}</label>
                  <input value={novaConta[f.field]} onChange={e=>setNovaConta(p=>({...p,[f.field]:e.target.value}))} placeholder={f.placeholder} style={inputStyle}/>
                </div>
              ))}
              <div style={{ background:"#fefce8", borderRadius:10, padding:"12px 14px", border:"1px solid #fde047", fontSize:12, color:"#713f12" }}>
                💡 Cada conta é uma loja independente com seu próprio login e CNPJ. Após adicionar, clique em <strong>Conectar</strong> para autorizar o acesso via API.
              </div>
              <div style={{ display:"flex", gap:10, paddingTop:4 }}>
                <button onClick={()=>setShowAddConta(false)} style={{ flex:1, padding:"10px", borderRadius:9, border:"1px solid #e2e8f0", background:"#fff", color:"#475569", fontSize:13, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
                <button onClick={adicionarConta} style={{ flex:2, padding:"10px", borderRadius:9, border:"none", background:novaConta.nome&&novaConta.conta?cfgCanal?.cor:"#e2e8f0", color:novaConta.nome&&novaConta.conta?"#fff":"#94a3b8", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                  + Adicionar Conta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirmar Remover Conta ── */}
      {confirmarRemover && (() => {
        const c = contas.find(c=>c.id===confirmarRemover);
        return (
          <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(5px)" }} onClick={()=>setConfirmarRemover(null)}>
            <div style={{ background:"#fff", borderRadius:18, width:380, boxShadow:"0 30px 70px rgba(0,0,0,0.25)", padding:"28px 28px 22px" }} onClick={e=>e.stopPropagation()}>
              <div style={{ textAlign:"center", marginBottom:16 }}>
                <div style={{ fontSize:32, marginBottom:8 }}>⚠️</div>
                <div style={{ fontSize:16, fontWeight:900, color:"#0f172a", marginBottom:6 }}>Remover conta?</div>
                <div style={{ fontSize:13, color:"#64748b", lineHeight:1.5 }}>
                  Você está removendo <strong>{c?.nome}</strong> ({c?.conta}) do sistema.<br/>
                  Esta ação não pode ser desfeita.
                </div>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={()=>setConfirmarRemover(null)} style={{ flex:1, padding:"10px", borderRadius:9, border:"1px solid #e2e8f0", background:"#f8fafc", color:"#475569", fontSize:13, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
                <button onClick={()=>removerConta(confirmarRemover)} style={{ flex:1, padding:"10px", borderRadius:9, border:"none", background:"#dc2626", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>✕ Remover</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Modal: Conectar ── */}
      {showConectarModal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(5px)" }} onClick={()=>setShowConectarModal(false)}>
          <div style={{ background:"#fff", borderRadius:20, width:420, boxShadow:"0 30px 70px rgba(0,0,0,0.25)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ padding:"20px 24px 16px", borderBottom:"1px solid #f1f5f9" }}>
              <div style={{ fontSize:15, fontWeight:900, color:"#0f172a" }}>🔗 Conectar {conta?.nome}</div>
              <div style={{ fontSize:12, color:"#64748b", marginTop:4 }}>Autorize o acesso da plataforma à sua conta {cfgCanal?.label}</div>
            </div>
            <div style={{ padding:"22px 24px", display:"flex", flexDirection:"column", gap:16 }}>
              <div style={{ background:"#f8fafc", borderRadius:12, padding:"16px", display:"flex", flexDirection:"column", gap:8 }}>
                {["Verificar credenciais","Autorizar acesso à conta","Importar catálogo de anúncios","Configurar sincronização"].map((s,i) => (
                  <div key={i} style={{ display:"flex", gap:10, alignItems:"center", fontSize:13, color:"#475569" }}>
                    <div style={{ width:20, height:20, borderRadius:"50%", background:cfgCanal?.bg, border:`1px solid ${cfgCanal?.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:cfgCanal?.corDark, fontWeight:700 }}>{i+1}</div>
                    {s}
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={()=>setShowConectarModal(false)} style={{ flex:1, padding:"10px", borderRadius:9, border:"1px solid #e2e8f0", background:"#fff", color:"#475569", fontSize:13, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
                <button onClick={conectar} style={{ flex:2, padding:"10px", borderRadius:9, border:"none", background:cfgCanal?.cor, color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                  🔗 Autorizar e Conectar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// ═══════════════════════════════════════════════════════════════════
// 9. CRM — integrado ao estado global
// ═══════════════════════════════════════════════════════════════════
const TAG_CFG = {
  "vip":               {bg:"#fef9c3",text:"#854d0e",border:"#fde047"},
  "grande-volume":     {bg:"#eff6ff",text:"#1d4ed8",border:"#93c5fd"},
  "recorrente":        {bg:"#f0fdf4",text:"#15803d",border:"#86efac"},
  "pagamento-em-dia":  {bg:"#ecfdf5",text:"#065f46",border:"#6ee7b7"},
  "atraso-pagamento":  {bg:"#fef2f2",text:"#dc2626",border:"#fca5a5"},
  "tiktok":            {bg:"#f5f3ff",text:"#5b21b6",border:"#c4b5fd"},
  "shopee":            {bg:"#fff7ed",text:"#9a3412",border:"#fb923c"},
};
const TIPO_CLI = {
  atacado:  {label:"Atacado",   bg:"#fefce8",text:"#854d0e",border:"#fde047",icon:"🏭"},
  ecommerce:{label:"E-commerce",bg:"#eff6ff",text:"#1d4ed8",border:"#93c5fd",icon:"🛍️"},
};
const STATUS_CLI = {
  ativo:        {label:"Ativo",        bg:"#f0fdf4",text:"#15803d",border:"#86efac",dot:"#22c55e"},
  inadimplente: {label:"Inadimplente", bg:"#fef2f2",text:"#dc2626",border:"#fca5a5",dot:"#ef4444"},
  inativo:      {label:"Inativo",      bg:"#fafafa",text:"#64748b",border:"#e2e8f0",dot:"#94a3b8"},
};

const Tag = ({tag}) => {
  const cfg=TAG_CFG[tag]||{bg:"#f1f5f9",text:"#475569",border:"#e2e8f0"};
  return <span style={{padding:"2px 8px",borderRadius:5,fontSize:10,fontWeight:700,background:cfg.bg,color:cfg.text,border:`1px solid ${cfg.border}`,whiteSpace:"nowrap"}}>{tag}</span>;
};


// ═══════════════════════════════════════════════════════════════════
// 10. RELATÓRIOS — integrado ao estado global
// ═══════════════════════════════════════════════════════════════════
const CANAL_SHARE_REL = [{name:"Atacado",value:38,color:"#f59e0b"},{name:"Mercado Livre",value:27,color:"#3b82f6"},{name:"Shopee",value:20,color:"#f97316"},{name:"TikTok Shop",value:15,color:"#8b5cf6"}];

function RelatoriosPage() {
  const {pedidos, estoque, clientes, receitaMensal, addNotif} = useApp();
  const [aba, setAba] = useState("visao-geral");

  // KPIs calculados dos dados reais
  const pedidosAtivos = pedidos.filter(p=>p.status!=="cancelado");
  const receitaReal   = pedidosAtivos.reduce((s,p)=>s+p.valor,0);
  const ticketMedio   = pedidosAtivos.length>0 ? receitaReal/pedidosAtivos.length : 0;
  const receitaPorCanal = pedidosAtivos.reduce((acc,p)=>{acc[p.canal]=(acc[p.canal]||0)+p.valor;return acc;},{});
  const alertasEst    = estoque.filter(e=>(e.total-e.reservado)<e.minimo).length;
  const valorEstoque  = estoque.reduce((s,e)=>s+e.total*e.custo,0);

  // Receita por canal (barras)
  const canalData = [
    {canal:"Mercado Livre", receita: receitaPorCanal["ML"]||0,     cor:"#3b82f6"},
    {canal:"Shopee",        receita: receitaPorCanal["Shopee"]||0, cor:"#f97316"},
    {canal:"TikTok Shop",   receita: receitaPorCanal["TikTok"]||0, cor:"#8b5cf6"},
    {canal:"Atacado",       receita: receitaPorCanal["Atacado"]||0,cor:"#f59e0b"},
  ];

  // Curva ABC dos SKUs (por pedidos)
  const skuVendas = {};
  pedidosAtivos.forEach(p=>p.itens.forEach(it=>{skuVendas[it.sku]=(skuVendas[it.sku]||0)+it.qtd;}));
  const skuRanking = Object.entries(skuVendas).sort((a,b)=>b[1]-a[1]).map(([sku,qtd],i,arr)=>{
    const total=arr.reduce((s,[,q])=>s+q,0);
    const acum=arr.slice(0,i+1).reduce((s,[,q])=>s+q,0);
    const pct=total>0?(acum/total)*100:0;
    return {sku,qtd,classe:pct<=70?"A":pct<=90?"B":"C"};
  });

  const ABAS_REL=[
    {k:"visao-geral",l:"⊞ Visão Geral"},
    {k:"canais",     l:"🔗 Canais"},
    {k:"produtos",   l:"📦 ABC"},
    {k:"estoque",    l:"🗃️ Estoque"},
  ];

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      {/* Tabs */}
      <div style={{background:"#fff",borderRadius:12,padding:"10px 16px",border:"1px solid #e8ecf0",display:"flex",gap:4}}>
        {ABAS_REL.map(a=>(
          <button key={a.k} onClick={()=>setAba(a.k)} style={{padding:"8px 16px",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:aba===a.k?700:500,background:aba===a.k?"#0f172a":"transparent",color:aba===a.k?"#fff":"#64748b"}}>{a.l}</button>
        ))}
        <button onClick={()=>{
          const rows=[["Pedido","Cliente","Canal","Status","Valor","Data"],...pedidos.map(p=>[p.id,p.cliente,p.canalNome||p.canal,p.status,p.valor.toFixed(2).replace(".",","),new Date(p.data).toLocaleDateString("pt-BR")])];
          const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(";")).join("\n");
          const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
          const url=URL.createObjectURL(blob);
          const a=document.createElement("a");
          a.href=url; a.download=`donaonda_relatorio_${new Date().toISOString().slice(0,10)}.csv`; a.click();
          URL.revokeObjectURL(url);
          addNotif("CSV exportado com sucesso!","success");
        }} style={{marginLeft:"auto",padding:"8px 16px",borderRadius:9,border:"none",background:"#f97316",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer"}}>📊 Exportar CSV</button>
      </div>

      {/* VISÃO GERAL */}
      {aba==="visao-geral"&&(
        <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
            {[
              {l:"Receita Total (real)",  v:fmtBRL(receitaReal),        i:"💰", a:"#22c55e"},
              {l:"Total de Pedidos",      v:pedidosAtivos.length,        i:"🛒", a:"#3b82f6"},
              {l:"Ticket Médio Real",     v:fmtBRL(ticketMedio),         i:"🎯", a:"#8b5cf6"},
              {l:"Clientes Cadastrados",  v:clientes.length,             i:"👥", a:"#f59e0b"},
            ].map(k=>(
              <div key={k.l} style={{background:"#fff",borderRadius:16,padding:"18px 20px",border:"1px solid #e8ecf0",borderTop:`3px solid ${k.a}`,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:12,color:"#94a3b8",fontWeight:600}}>{k.l}</span><span style={{fontSize:20}}>{k.i}</span></div>
                <div style={{fontSize:24,fontWeight:900,color:"#0f172a",letterSpacing:"-0.5px"}}>{k.v}</div>
              </div>
            ))}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16}}>
            <div style={{background:"#fff",borderRadius:16,padding:22,border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{fontSize:14,fontWeight:800,color:"#0f172a",marginBottom:4}}>Evolução de Receita</div>
              <div style={{fontSize:12,color:"#94a3b8",marginBottom:16}}>Histórico mensal por canal</div>
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={receitaMensal}>
                  <defs>
                    {[{id:"ml",c:"#3b82f6"},{id:"sh",c:"#f97316"},{id:"tk",c:"#8b5cf6"},{id:"at",c:"#f59e0b"}].map(g=>(
                      <linearGradient key={g.id} id={`rg${g.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={g.c} stopOpacity={0.2}/>
                        <stop offset="95%" stopColor={g.c} stopOpacity={0.02}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                  <XAxis dataKey="mes" tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:"#94a3b8"}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}k`}/>
                  <Tooltip contentStyle={{borderRadius:10,border:"none",background:"#0f172a",color:"#fff",fontSize:12}}/>
                  <Area type="monotone" dataKey="ml"      name="ML"      stroke="#3b82f6" fill="url(#rgml)" strokeWidth={2} dot={false}/>
                  <Area type="monotone" dataKey="shopee"  name="Shopee"  stroke="#f97316" fill="url(#rgsh)" strokeWidth={2} dot={false}/>
                  <Area type="monotone" dataKey="tiktok"  name="TikTok"  stroke="#8b5cf6" fill="url(#rgtk)" strokeWidth={2} dot={false}/>
                  <Area type="monotone" dataKey="atacado" name="Atacado" stroke="#f59e0b" fill="url(#rgat)" strokeWidth={2} dot={false}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div style={{background:"#fff",borderRadius:16,padding:22,border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{fontSize:14,fontWeight:800,color:"#0f172a",marginBottom:4}}>Mix de Canais</div>
              <div style={{fontSize:12,color:"#94a3b8",marginBottom:14}}>Receita real no sistema</div>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart><Pie data={CANAL_SHARE_REL} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={3}>
                  {CANAL_SHARE_REL.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie><Tooltip formatter={v=>`${v}%`} contentStyle={{borderRadius:8,border:"none",background:"#0f172a",color:"#fff",fontSize:12}}/></PieChart>
              </ResponsiveContainer>
              <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:8}}>
                {CANAL_SHARE_REL.map(c=>(
                  <div key={c.name} style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:10,height:10,borderRadius:3,background:c.color,flexShrink:0}}/>
                    <span style={{fontSize:11,color:"#475569",flex:1}}>{c.name}</span>
                    <span style={{fontSize:12,fontWeight:800,color:"#0f172a"}}>{c.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── BLOCO FINANCEIRO: Atacado — Pendentes vs Pagos ── */}
          {(()=>{
            // Apenas pedidos de atacado — e-commerce é pago automaticamente pela plataforma
            const pendentes = pedidos.filter(p =>
              p.canal === "Atacado" && p.status === "financeiro"
            );
            const pagos = pedidos.filter(p =>
              p.canal === "Atacado" &&
              ["corte","costura","embalagem","expedicao","aprovado"].includes(p.status)
            );
            const totalPendente = pendentes.reduce((s,p)=>s+p.valor,0);
            const totalPago     = pagos.reduce((s,p)=>s+p.valor,0);

            return (
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>

                {/* Card — Aguardando Pagamento */}
                <div style={{background:"#fff",borderRadius:16,border:"1px solid #fde047",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                  <div style={{background:"linear-gradient(135deg,#fefce8,#fef9c3)",padding:"16px 20px",borderBottom:"1px solid #fde047",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:800,color:"#854d0e"}}>⏳ Atacado — Aguardando Pagamento</div>
                      <div style={{fontSize:11,color:"#92400e",marginTop:2}}>{pendentes.length} pedido(s) · {fmtBRL(totalPendente)}</div>
                    </div>
                    <div style={{background:"#fde047",borderRadius:10,padding:"6px 12px",fontSize:20,fontWeight:900,color:"#713f12"}}>
                      {pendentes.length}
                    </div>
                  </div>
                  <div style={{maxHeight:280,overflowY:"auto"}}>
                    {pendentes.length===0?(
                      <div style={{padding:"28px",textAlign:"center",color:"#94a3b8"}}>
                        <div style={{fontSize:24,marginBottom:6}}>✅</div>
                        <div style={{fontSize:13}}>Nenhum pagamento pendente</div>
                      </div>
                    ):pendentes.map((p,i)=>{
                      const cc=CANAL_CFG[p.canal]||CANAL_CFG.ML;
                      return (
                        <div key={p.id} style={{padding:"12px 20px",borderBottom:i<pendentes.length-1?"1px solid #fef9c3":"none",display:"flex",alignItems:"center",gap:12,background:i%2===0?"#fff":"#fffef5"}}>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                              <span style={{fontSize:12,fontWeight:800,color:"#0f172a"}}>{p.id}</span>
                              <span style={{fontSize:10,padding:"1px 6px",borderRadius:4,background:cc.bg,color:cc.text,border:`1px solid ${cc.border}`,fontWeight:700}}>{cc.label}</span>
                            </div>
                            <div style={{fontSize:12,color:"#475569",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.cliente}</div>
                            <div style={{fontSize:10,color:"#94a3b8",marginTop:1}}>{fmtDate(p.data)}</div>
                          </div>
                          <div style={{textAlign:"right",flexShrink:0}}>
                            <div style={{fontSize:14,fontWeight:900,color:"#854d0e"}}>{fmtBRL(p.valor)}</div>
                            <div style={{fontSize:10,color:"#92400e",fontWeight:700,marginTop:1}}>Financeiro</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {pendentes.length>0&&(
                    <div style={{padding:"10px 20px",background:"#fefce8",borderTop:"1px solid #fde047",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:11,color:"#92400e",fontWeight:600}}>Total a receber</span>
                      <span style={{fontSize:15,fontWeight:900,color:"#854d0e"}}>{fmtBRL(totalPendente)}</span>
                    </div>
                  )}
                </div>

                {/* Card — Pagos / Em Produção */}
                <div style={{background:"#fff",borderRadius:16,border:"1px solid #86efac",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                  <div style={{background:"linear-gradient(135deg,#f0fdf4,#dcfce7)",padding:"16px 20px",borderBottom:"1px solid #86efac",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:800,color:"#15803d"}}>✅ Atacado — Pagos / Em Produção</div>
                      <div style={{fontSize:11,color:"#166534",marginTop:2}}>{pagos.length} pedido(s) · {fmtBRL(totalPago)}</div>
                    </div>
                    <div style={{background:"#22c55e",borderRadius:10,padding:"6px 12px",fontSize:20,fontWeight:900,color:"#fff"}}>
                      {pagos.length}
                    </div>
                  </div>
                  <div style={{maxHeight:280,overflowY:"auto"}}>
                    {pagos.length===0?(
                      <div style={{padding:"28px",textAlign:"center",color:"#94a3b8"}}>
                        <div style={{fontSize:24,marginBottom:6}}>📭</div>
                        <div style={{fontSize:13}}>Nenhum pedido pago ainda</div>
                      </div>
                    ):pagos.map((p,i)=>{
                      const cc=CANAL_CFG[p.canal]||CANAL_CFG.ML;
                      const sc=STATUS_CFG[p.status]||STATUS_CFG.pago;
                      return (
                        <div key={p.id} style={{padding:"12px 20px",borderBottom:i<pagos.length-1?"1px solid #f0fdf4":"none",display:"flex",alignItems:"center",gap:12,background:i%2===0?"#fff":"#f9fffe"}}>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                              <span style={{fontSize:12,fontWeight:800,color:"#0f172a"}}>{p.id}</span>
                              <span style={{fontSize:10,padding:"1px 6px",borderRadius:4,background:cc.bg,color:cc.text,border:`1px solid ${cc.border}`,fontWeight:700}}>{cc.label}</span>
                            </div>
                            <div style={{fontSize:12,color:"#475569",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.cliente}</div>
                            <div style={{fontSize:10,color:"#94a3b8",marginTop:1}}>{fmtDate(p.data)}</div>
                          </div>
                          <div style={{textAlign:"right",flexShrink:0}}>
                            <div style={{fontSize:14,fontWeight:900,color:"#15803d"}}>{fmtBRL(p.valor)}</div>
                            <span style={{fontSize:10,padding:"2px 6px",borderRadius:4,background:sc.bg,color:sc.text,border:`1px solid ${sc.border}`,fontWeight:700}}>{sc.label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {pagos.length>0&&(
                    <div style={{padding:"10px 20px",background:"#f0fdf4",borderTop:"1px solid #86efac",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:11,color:"#166534",fontWeight:600}}>Total recebido</span>
                      <span style={{fontSize:15,fontWeight:900,color:"#15803d"}}>{fmtBRL(totalPago)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ── FUNIL DE PRODUÇÃO ATACADO ── */}
          {(()=>{
            const atacadoAtivos = pedidos.filter(p=>p.canal==="Atacado"&&p.status!=="cancelado");
            const total = atacadoAtivos.length;
            if(total===0) return null;

            // Conta quantos pedidos estão em cada etapa OU já passaram por ela
            const etapaData = FLUXO_ATACADO_CFG.map(etapa=>{
              const idx = FLUXO_ATACADO.indexOf(etapa.key);
              // "concluídos nessa etapa ou além" = pedidos cujo índice de status >= idx
              const concluidos = atacadoAtivos.filter(p=>{
                const pidx = FLUXO_ATACADO.indexOf(p.status);
                return pidx >= idx;
              }).length;
              const emEtapa = atacadoAtivos.filter(p=>p.status===etapa.key).length;
              const pct = total>0 ? Math.round((concluidos/total)*100) : 0;
              return { ...etapa, concluidos, emEtapa, pct };
            });

            return (
              <div style={{background:"#fff",borderRadius:16,border:"1px solid #e8ecf0",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                {/* Header */}
                <div style={{padding:"16px 22px",borderBottom:"1px solid #f1f5f9",background:"#0f172a",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:800,color:"#fff"}}>🏭 Funil de Produção — Atacado</div>
                    <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{total} pedido(s) ativo(s) no processo</div>
                  </div>
                  <div style={{display:"flex",gap:16}}>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:18,fontWeight:900,color:"#22c55e"}}>{atacadoAtivos.filter(p=>p.status==="aprovado").length}</div>
                      <div style={{fontSize:10,color:"#64748b"}}>Finalizados</div>
                    </div>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:18,fontWeight:900,color:"#f97316"}}>{atacadoAtivos.filter(p=>p.status!=="aprovado").length}</div>
                      <div style={{fontSize:10,color:"#64748b"}}>Em andamento</div>
                    </div>
                  </div>
                </div>

                {/* Barras de progresso por etapa */}
                <div style={{padding:"20px 22px",display:"flex",flexDirection:"column",gap:14}}>
                  {etapaData.map((etapa,i)=>{
                    const cfg=STATUS_CFG[etapa.key]||STATUS_CFG.financeiro;
                    const larguraBarra = etapa.pct;
                    return (
                      <div key={etapa.key}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                          <div style={{display:"flex",alignItems:"center",gap:8}}>
                            <span style={{fontSize:16}}>{etapa.icon}</span>
                            <span style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{etapa.label}</span>
                            {etapa.emEtapa>0&&(
                              <span style={{fontSize:10,padding:"2px 7px",borderRadius:10,background:cfg.bg,color:cfg.text,border:`1px solid ${cfg.border}`,fontWeight:700}}>
                                {etapa.emEtapa} aqui agora
                              </span>
                            )}
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <span style={{fontSize:12,color:"#64748b"}}>{etapa.concluidos}/{total}</span>
                            <span style={{fontSize:15,fontWeight:900,color:etapa.pct===100?"#15803d":cfg.text}}>{etapa.pct}%</span>
                          </div>
                        </div>
                        {/* Barra */}
                        <div style={{height:10,background:"#f1f5f9",borderRadius:6,overflow:"hidden",position:"relative"}}>
                          <div style={{
                            position:"absolute",left:0,top:0,height:"100%",
                            width:`${larguraBarra}%`,
                            background: etapa.pct===100
                              ? "linear-gradient(90deg,#22c55e,#16a34a)"
                              : `linear-gradient(90deg,${cfg.dot},${cfg.border})`,
                            borderRadius:6,
                            transition:"width 0.6s ease"
                          }}/>
                        </div>
                        {/* Clientes nesta etapa */}
                        {etapa.emEtapa>0&&(
                          <div style={{marginTop:6,display:"flex",gap:6,flexWrap:"wrap"}}>
                            {atacadoAtivos.filter(p=>p.status===etapa.key).map(p=>(
                              <span key={p.id} style={{fontSize:10,padding:"2px 8px",borderRadius:5,background:"#f8fafc",border:"1px solid #e2e8f0",color:"#475569",fontWeight:600}}>
                                {p.id} · {p.cliente.length>20?p.cliente.slice(0,20)+"…":p.cliente}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Resumo final */}
                <div style={{padding:"12px 22px",borderTop:"1px solid #f1f5f9",background:"#f8fafc",display:"flex",gap:0}}>
                  {etapaData.map((etapa,i)=>{
                    const cfg=STATUS_CFG[etapa.key]||STATUS_CFG.financeiro;
                    return (
                      <div key={etapa.key} style={{flex:1,textAlign:"center",borderRight:i<etapaData.length-1?"1px solid #e2e8f0":"none",padding:"4px 0"}}>
                        <div style={{fontSize:18,fontWeight:900,color:etapa.emEtapa>0?cfg.text:"#d1d5db"}}>{etapa.emEtapa}</div>
                        <div style={{fontSize:9,color:"#94a3b8",fontWeight:600}}>{etapa.icon} {etapa.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </>
      )}

      {/* CANAIS */}
      {aba==="canais"&&(
        <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
            {canalData.map(c=>(
              <div key={c.canal} style={{background:"#fff",borderRadius:16,padding:"18px 20px",border:"1px solid #e8ecf0",borderTop:`3px solid ${c.cor}`,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#475569",marginBottom:8}}>{c.canal}</div>
                <div style={{fontSize:22,fontWeight:900,color:"#0f172a"}}>{fmtBRL(c.receita)}</div>
                <div style={{fontSize:12,color:"#94a3b8",marginTop:4}}>{pedidosAtivos.filter(p=>{const m={ML:"ML",Shopee:"Shopee",TikTok:"TikTok",Atacado:"Atacado"};return p.canal===m[c.canal.split(" ")[0]]||p.canal===c.canal}).length} pedidos</div>
              </div>
            ))}
          </div>
          <div style={{background:"#fff",borderRadius:16,padding:22,border:"1px solid #e8ecf0",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{fontSize:14,fontWeight:800,color:"#0f172a",marginBottom:16}}>Receita Real por Canal</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={canalData} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                <XAxis dataKey="canal" tick={{fontSize:12,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false} tickFormatter={v=>fmtBRL(v)}/>
                <Tooltip formatter={v=>fmtBRL(v)} contentStyle={{borderRadius:10,border:"none",background:"#0f172a",color:"#fff",fontSize:12}}/>
                <Bar dataKey="receita" name="Receita" radius={[8,8,0,0]}>
                  {canalData.map((c,i)=><Cell key={i} fill={c.cor}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{background:"#fff",borderRadius:16,border:"1px solid #e8ecf0",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{padding:"14px 22px",borderBottom:"1px solid #f1f5f9",background:"#fafbfc",fontSize:14,fontWeight:800,color:"#0f172a"}}>Detalhamento por Canal</div>
            <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",padding:"10px 22px",borderBottom:"1px solid #f1f5f9",background:"#f8fafc",gap:12}}>
              {["Canal","Receita","Pedidos","Ticket Médio"].map(h=><span key={h} style={{fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7}}>{h}</span>)}
            </div>
            {[{k:"ML",n:"Mercado Livre",c:"#3b82f6"},{k:"Shopee",n:"Shopee",c:"#f97316"},{k:"TikTok",n:"TikTok Shop",c:"#8b5cf6"},{k:"Atacado",n:"Atacado",c:"#f59e0b"}].map((ch,i)=>{
              const peds=pedidosAtivos.filter(p=>p.canal===ch.k);
              const rec=peds.reduce((s,p)=>s+p.valor,0);
              const tk=peds.length>0?rec/peds.length:0;
              return (
                <div key={ch.k} style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",padding:"13px 22px",gap:12,alignItems:"center",borderBottom:i<3?"1px solid #f1f5f9":"none"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:10,height:10,borderRadius:3,background:ch.c}}/><span style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{ch.n}</span></div>
                  <span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>{fmtBRL(rec)}</span>
                  <span style={{fontSize:13,color:"#475569"}}>{peds.length}</span>
                  <span style={{fontSize:13,color:"#475569"}}>{fmtBRL(tk)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ABC */}
      {aba==="produtos"&&(
        <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
            {[
              {cl:"A",cor:"#22c55e",bg:"#f0fdf4",border:"#86efac",desc:"Geram 70% das vendas"},
              {cl:"B",cor:"#f59e0b",bg:"#fefce8",border:"#fde047",desc:"Geram 20% das vendas"},
              {cl:"C",cor:"#ef4444",bg:"#fef2f2",border:"#fca5a5",desc:"Geram 10% das vendas"},
            ].map(c=>{
              const cnt=skuRanking.filter(s=>s.classe===c.cl).length;
              return (
                <div key={c.cl} style={{background:c.bg,borderRadius:16,padding:"20px 22px",border:`1px solid ${c.border}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                    <div style={{width:40,height:40,borderRadius:10,background:c.cor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:900,color:"#fff"}}>{c.cl}</div>
                    <div><div style={{fontSize:22,fontWeight:900,color:"#0f172a"}}>{cnt} SKUs</div><div style={{fontSize:12,color:"#64748b"}}>{c.desc}</div></div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{background:"#fff",borderRadius:16,border:"1px solid #e8ecf0",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{padding:"14px 22px",borderBottom:"1px solid #f1f5f9",background:"#fafbfc",fontSize:14,fontWeight:800,color:"#0f172a"}}>Curva ABC — Ranking Real de SKUs</div>
            <div style={{display:"grid",gridTemplateColumns:"32px 160px 2fr 80px 80px",padding:"10px 22px",borderBottom:"1px solid #f1f5f9",background:"#f8fafc",gap:12}}>
              {["#","SKU","Produto","Vendas","Classe"].map(h=><span key={h} style={{fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7}}>{h}</span>)}
            </div>
            {skuRanking.length===0?(
              <div style={{textAlign:"center",padding:"40px",color:"#94a3b8"}}><div style={{fontSize:28,marginBottom:8}}>📊</div><div>Nenhum dado de venda ainda.</div></div>
            ):skuRanking.map((s,i)=>{
              const clsCfg={A:{bg:"#f0fdf4",text:"#15803d",border:"#86efac"},B:{bg:"#fefce8",text:"#854d0e",border:"#fde047"},C:{bg:"#fef2f2",text:"#dc2626",border:"#fca5a5"}}[s.classe];
              const estoqueItem=estoque.find(e=>e.sku===s.sku);
              return (
                <div key={s.sku} style={{display:"grid",gridTemplateColumns:"32px 160px 2fr 80px 80px",padding:"12px 22px",gap:12,alignItems:"center",borderBottom:i<skuRanking.length-1?"1px solid #f1f5f9":"none",background:i%2===0?"#fff":"#fafbfc"}}>
                  <span style={{fontSize:14,fontWeight:900,color:["#f59e0b","#94a3b8","#cd7c3e"][i]||"#d1d5db"}}>{i+1}</span>
                  <code style={{fontSize:10,background:"#f1f5f9",padding:"2px 6px",borderRadius:5,color:"#475569"}}>{s.sku}</code>
                  <span style={{fontSize:13,fontWeight:600,color:"#0f172a"}}>{estoqueItem?`${estoqueItem.produto} – ${estoqueItem.variacao}`:s.sku}</span>
                  <span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>{s.qtd}</span>
                  <span style={{padding:"3px 8px",borderRadius:6,fontSize:12,fontWeight:800,background:clsCfg.bg,color:clsCfg.text,border:`1px solid ${clsCfg.border}`,textAlign:"center"}}>{s.classe}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ESTOQUE */}
      {aba==="estoque"&&(
        <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
            {[
              {l:"Total em Estoque",  v:estoque.reduce((s,e)=>s+e.total,0),        a:"#3b82f6",i:"📦"},
              {l:"Disponível",        v:estoque.reduce((s,e)=>s+Math.max(0,e.total-e.reservado),0), a:"#22c55e",i:"✅"},
              {l:"SKUs Críticos",     v:alertasEst,                                  a:"#ef4444",i:"⚠️"},
              {l:"Valor em Estoque",  v:fmtBRL(valorEstoque),                        a:"#f59e0b",i:"💰"},
            ].map(k=>(
              <div key={k.l} style={{background:"#fff",borderRadius:16,padding:"18px 20px",border:"1px solid #e8ecf0",borderTop:`3px solid ${k.a}`,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:12,color:"#94a3b8",fontWeight:600}}>{k.l}</span><span style={{fontSize:20}}>{k.i}</span></div>
                <div style={{fontSize:24,fontWeight:900,color:"#0f172a"}}>{k.v}</div>
              </div>
            ))}
          </div>
          <div style={{background:"#fff",borderRadius:16,border:"1px solid #e8ecf0",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{padding:"14px 22px",borderBottom:"1px solid #f1f5f9",background:"#fafbfc",fontSize:14,fontWeight:800,color:"#0f172a"}}>Saúde do Estoque por SKU</div>
            <div style={{display:"grid",gridTemplateColumns:"160px 2fr 70px 70px 80px 1fr",padding:"10px 22px",borderBottom:"1px solid #f1f5f9",background:"#f8fafc",gap:12}}>
              {["SKU","Produto","Total","Disp.","Nível","Cobertura"].map(h=><span key={h} style={{fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:0.7}}>{h}</span>)}
            </div>
            {estoque.map((e,i)=>{
              const nv=e.total===0?"zerado":(e.total-e.reservado)<e.minimo*0.5?"critico":(e.total-e.reservado)<e.minimo?"baixo":"ok";
              const nc=NIVEL_CFG[nv];
              const disp=Math.max(0,e.total-e.reservado);
              const pct=Math.min(100,Math.round((disp/Math.max(e.minimo,1))*100));
              return (
                <div key={e.id} style={{display:"grid",gridTemplateColumns:"160px 2fr 70px 70px 80px 1fr",padding:"11px 22px",gap:12,alignItems:"center",borderBottom:i<estoque.length-1?"1px solid #f1f5f9":"none",background:nv==="critico"||nv==="zerado"?"#fff9f9":"#fff"}}>
                  <code style={{fontSize:10,background:"#f1f5f9",padding:"2px 5px",borderRadius:5,color:"#475569"}}>{e.sku}</code>
                  <div><div style={{fontSize:12,fontWeight:600,color:"#0f172a"}}>{e.produto}</div><div style={{fontSize:10,color:"#94a3b8"}}>{e.variacao}</div></div>
                  <span style={{fontSize:13,fontWeight:800,color:"#0f172a"}}>{e.total}</span>
                  <span style={{fontSize:13,fontWeight:700,color:disp<=0?"#dc2626":disp<e.minimo?"#d97706":"#15803d"}}>{disp}</span>
                  <span style={{padding:"2px 7px",borderRadius:5,fontSize:10,fontWeight:700,background:nc.bg,color:nc.text}}>{nc.label}</span>
                  <div><div style={{height:5,background:"#f1f5f9",borderRadius:3,overflow:"hidden",marginBottom:2}}><div style={{height:"100%",width:`${pct}%`,background:nc.bar,borderRadius:3}}/></div><div style={{fontSize:9,color:"#94a3b8"}}>{pct}% do mínimo</div></div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 11. ROOT APP — COMPLETO
// ═══════════════════════════════════════════════════════════════════
function AppShell() {
  const [page, setPage]           = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const { notifs }                = useApp();

  const render = () => {
    switch(page) {
      case "dashboard":    return <DashboardPage setPage={setPage}/>;
      case "pedidos":      return <PedidosPage/>;
      case "produtos":     return <ProdutosPage/>;
      case "estoque":      return <EstoquePage/>;
      case "marketplaces": return <MarketplacesPage/>;
      case "clientes":     return <CRMPage/>;
      case "relatorios":   return <RelatoriosPage/>;
      default:             return <DashboardPage setPage={setPage}/>;
    }
  };

  return (
    <div style={{display:"flex",height:"100vh",background:"#f1f5f9",fontFamily:"'DM Sans','Segoe UI',sans-serif",overflow:"hidden"}}>
      <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed}/>
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <Topbar page={page} notifs={notifs}/>
        <div style={{flex:1,overflow:"auto",padding:"24px 28px"}}>{render()}</div>
      </div>
      <Toasts notifs={notifs}/>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 12. AUTENTICAÇÃO — Login + Perfis de Acesso
// ═══════════════════════════════════════════════════════════════════

const USUARIOS = [
  { id:1, nome:"Carlos Souza",   email:"admin@donaonda.com.br",     senha:"admin123",    perfil:"admin",      avatar:"CS", cargo:"Administrador" },
  { id:2, nome:"Fernanda Lima",  email:"estoque@donaonda.com.br",   senha:"estoque123",  perfil:"estoquista", avatar:"FL", cargo:"Estoquista"    },
  { id:3, nome:"Rafael Costa",   email:"vendas@donaonda.com.br",    senha:"vendas123",   perfil:"vendedor",   avatar:"RC", cargo:"Vendedor"       },
  { id:4, nome:"Ana Beatriz",    email:"expedicao@donaonda.com.br", senha:"expedicao123",perfil:"expedicao",  avatar:"AB", cargo:"Expedição"      },
];

// Quais páginas cada perfil pode acessar
const PERFIL_ACESSO = {
  admin:      ["dashboard","pedidos","produtos","estoque","marketplaces","clientes","relatorios"],
  estoquista: ["estoque","produtos"],
  vendedor:   ["dashboard","pedidos","clientes"],
  expedicao:  ["pedidos"],
};

// Página inicial de cada perfil
const PERFIL_HOME = {
  admin:      "dashboard",
  estoquista: "estoque",
  vendedor:   "dashboard",
  expedicao:  "pedidos",
};

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [erro,    setErro]    = useState("");
  const [loading, setLoading] = useState(false);

  const login = (email, senha) => {
    setLoading(true);
    setErro("");
    setTimeout(() => {
      const found = USUARIOS.find(u => u.email === email && u.senha === senha);
      if (found) {
        setUsuario(found);
        setErro("");
      } else {
        setErro("E-mail ou senha incorretos. Tente novamente.");
      }
      setLoading(false);
    }, 900);
  };

  const logout = () => setUsuario(null);

  const temAcesso = (pagina) => {
    if (!usuario) return false;
    return PERFIL_ACESSO[usuario.perfil]?.includes(pagina) || false;
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, temAcesso, loading, erro }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Tela de Login ────────────────────────────────────────────────
function LoginPage() {
  const { login, loading, erro } = useAuth();
  const [email, setEmail]   = useState("");
  const [senha, setSenha]   = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const [focusEmail, setFocusEmail] = useState(false);
  const [focusSenha, setFocusSenha] = useState(false);

  const handleSubmit = () => { if (email && senha) login(email, senha); };

  const demoUsers = [
    { perfil:"Admin",      email:"admin@donaonda.com.br",     senha:"admin123",     cor:"#f97316" },
    { perfil:"Estoquista", email:"estoque@donaonda.com.br",   senha:"estoque123",   cor:"#3b82f6" },
    { perfil:"Vendedor",   email:"vendas@donaonda.com.br",    senha:"vendas123",    cor:"#22c55e" },
    { perfil:"Expedição",  email:"expedicao@donaonda.com.br", senha:"expedicao123", cor:"#8b5cf6" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:"#0f172a", display:"flex", fontFamily:"'DM Sans','Segoe UI',sans-serif", overflow:"hidden" }}>

      {/* Left panel — branding */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center", padding:"60px 80px", background:"linear-gradient(135deg,#0f172a 0%,#1e293b 100%)", position:"relative", overflow:"hidden" }}>
        {/* decorative circles */}
        {[{w:400,h:400,t:-100,l:-100,o:0.04},{w:300,h:300,t:300,l:300,o:0.06},{w:200,h:200,t:100,l:400,o:0.04}].map((c,i)=>(
          <div key={i} style={{ position:"absolute", width:c.w, height:c.h, borderRadius:"50%", background:"#f97316", opacity:c.o, top:c.t, left:c.l, pointerEvents:"none" }}/>
        ))}

        <div style={{ position:"relative", zIndex:1 }}>
          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:60 }}>
            <div style={{ width:52, height:52, borderRadius:16, background:"linear-gradient(135deg,#f97316,#fb923c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, boxShadow:"0 8px 24px rgba(249,115,22,0.4)" }}>🌊</div>
            <div>
              <div style={{ fontSize:22, fontWeight:900, color:"#fff", letterSpacing:"-0.5px" }}>Dona Onda</div>
              <div style={{ fontSize:13, color:"#475569" }}>Hub de Gestão</div>
            </div>
          </div>

          <h1 style={{ fontSize:40, fontWeight:900, color:"#fff", margin:"0 0 16px", lineHeight:1.15, letterSpacing:"-1px" }}>
            Gestão completa<br/>
            <span style={{ color:"#f97316" }}>em um só lugar.</span>
          </h1>
          <p style={{ fontSize:16, color:"#64748b", lineHeight:1.6, maxWidth:400, margin:"0 0 56px" }}>
            Controle seus pedidos, estoque, marketplaces e clientes com dados em tempo real.
          </p>

          {/* Feature list */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {[
              { icon:"🔗", label:"Mercado Livre, Shopee e TikTok Shop integrados" },
              { icon:"📦", label:"Estoque sincronizado em todos os canais" },
              { icon:"📊", label:"Relatórios e dashboards em tempo real" },
              { icon:"👥", label:"Controle de acesso por perfil de usuário" },
            ].map(f=>(
              <div key={f.label} style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:"rgba(249,115,22,0.12)", border:"1px solid rgba(249,115,22,0.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{f.icon}</div>
                <span style={{ fontSize:14, color:"#94a3b8" }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div style={{ width:480, background:"#fff", display:"flex", flexDirection:"column", justifyContent:"center", padding:"60px 52px", overflowY:"auto" }}>
        <div style={{ marginBottom:40 }}>
          <h2 style={{ fontSize:26, fontWeight:900, color:"#0f172a", margin:"0 0 8px", letterSpacing:"-0.5px" }}>Entrar na plataforma</h2>
          <p style={{ fontSize:14, color:"#94a3b8", margin:0 }}>Use suas credenciais para acessar</p>
        </div>

        {/* Form */}
        <div style={{ display:"flex", flexDirection:"column", gap:18, marginBottom:28 }}>
          {/* Email */}
          <div>
            <label style={{ fontSize:12, fontWeight:700, color:"#374151", display:"block", marginBottom:6, letterSpacing:0.3 }}>E-mail</label>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:16, color: focusEmail?"#f97316":"#94a3b8", transition:"color 0.15s" }}>✉</span>
              <input value={email} onChange={e=>setEmail(e.target.value)}
                onFocus={()=>setFocusEmail(true)} onBlur={()=>setFocusEmail(false)}
                onKeyDown={e=>e.key==="Enter"&&handleSubmit()}
                placeholder="seu@email.com.br" type="email"
                style={{ width:"100%", padding:"13px 14px 13px 42px", borderRadius:12, border:`2px solid ${focusEmail?"#f97316":"#e2e8f0"}`, fontSize:14, color:"#0f172a", outline:"none", boxSizing:"border-box", transition:"border-color 0.15s", background:"#fafbfc" }}/>
            </div>
          </div>

          {/* Senha */}
          <div>
            <label style={{ fontSize:12, fontWeight:700, color:"#374151", display:"block", marginBottom:6, letterSpacing:0.3 }}>Senha</label>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:16, color:focusSenha?"#f97316":"#94a3b8", transition:"color 0.15s" }}>🔒</span>
              <input value={senha} onChange={e=>setSenha(e.target.value)}
                onFocus={()=>setFocusSenha(true)} onBlur={()=>setFocusSenha(false)}
                onKeyDown={e=>e.key==="Enter"&&handleSubmit()}
                placeholder="••••••••" type={showSenha?"text":"password"}
                style={{ width:"100%", padding:"13px 44px 13px 42px", borderRadius:12, border:`2px solid ${focusSenha?"#f97316":"#e2e8f0"}`, fontSize:14, color:"#0f172a", outline:"none", boxSizing:"border-box", transition:"border-color 0.15s", background:"#fafbfc" }}/>
              <button onClick={()=>setShowSenha(s=>!s)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", fontSize:16, color:"#94a3b8", padding:4 }}>
                {showSenha?"🙈":"👁"}
              </button>
            </div>
          </div>

          {/* Erro */}
          {erro && (
            <div style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:10, padding:"12px 16px", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:16 }}>⚠️</span>
              <span style={{ fontSize:13, color:"#dc2626", fontWeight:600 }}>{erro}</span>
            </div>
          )}

          {/* Botão */}
          <button onClick={handleSubmit} disabled={loading || !email || !senha} style={{ padding:"14px 0", borderRadius:12, border:"none", background: email&&senha?"linear-gradient(135deg,#f97316,#fb923c)":"#e2e8f0", color:email&&senha?"#fff":"#94a3b8", fontSize:15, fontWeight:800, cursor:email&&senha?"pointer":"default", transition:"all 0.2s", boxShadow:email&&senha?"0 4px 16px rgba(249,115,22,0.35)":"none", display:"flex", alignItems:"center", justifyContent:"center", gap:10, letterSpacing:0.2 }}>
            {loading ? (
              <>
                <div style={{ width:18, height:18, borderRadius:"50%", border:"3px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", animation:"spin 0.8s linear infinite" }}/>
                Entrando...
              </>
            ) : "Entrar na plataforma →"}
          </button>
        </div>

        {/* Divider */}
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
          <div style={{ flex:1, height:1, background:"#e2e8f0" }}/>
          <span style={{ fontSize:12, color:"#94a3b8", whiteSpace:"nowrap" }}>Acesso rápido para demonstração</span>
          <div style={{ flex:1, height:1, background:"#e2e8f0" }}/>
        </div>

        {/* Demo users */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {demoUsers.map(u=>(
            <button key={u.perfil} onClick={()=>{ setEmail(u.email); setSenha(u.senha); }} style={{ padding:"10px 12px", borderRadius:10, border:`1.5px solid ${email===u.email?"#f97316":"#e2e8f0"}`, background:email===u.email?"#fff7ed":"#fafbfc", cursor:"pointer", textAlign:"left", transition:"all 0.15s" }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:28, height:28, borderRadius:8, background:u.cor, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, color:"#fff", flexShrink:0 }}>
                  {u.perfil.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{u.perfil}</div>
                  <div style={{ fontSize:10, color:"#94a3b8" }}>Clique para preencher</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div style={{ marginTop:32, paddingTop:24, borderTop:"1px solid #f1f5f9", textAlign:"center" }}>
          <span style={{ fontSize:12, color:"#94a3b8" }}>🔒 Acesso seguro · Dona Onda Hub © 2026</span>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Sidebar com controle de acesso ───────────────────────────────
function SidebarAuth({ page, setPage, collapsed, setCollapsed }) {
  const { kpis }              = useApp();
  const { usuario, logout, temAcesso } = useAuth();

  const navFiltrado = NAV.filter(n => temAcesso(n.key));

  return (
    <div style={{ width:collapsed?64:220, background:"#0f172a", display:"flex", flexDirection:"column", transition:"width 0.25s", flexShrink:0, height:"100vh", position:"sticky", top:0 }}>
      <div style={{ padding:"22px 16px 16px", borderBottom:"1px solid #1e293b", display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#f97316,#fb923c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>🌊</div>
        {!collapsed&&<div><div style={{ color:"#fff", fontWeight:900, fontSize:14 }}>Dona Onda</div><div style={{ color:"#475569", fontSize:11 }}>Hub de Gestão</div></div>}
      </div>

      <div style={{ flex:1, padding:"10px 8px", display:"flex", flexDirection:"column", gap:2, overflowY:"auto" }}>
        {navFiltrado.map(n=>{
          const active=page===n.key;
          const badge=n.key==="pedidos"?kpis.aExpedir:n.key==="estoque"?kpis.estoquesCrit:0;
          return (
            <button key={n.key} onClick={()=>setPage(n.key)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10, border:"none", cursor:"pointer", width:"100%", background:active?"#1e293b":"transparent", color:active?"#f97316":"#94a3b8", fontSize:13, fontWeight:active?700:400, transition:"all 0.15s" }}>
              <span style={{ fontSize:16, flexShrink:0 }}>{n.icon}</span>
              {!collapsed&&<span>{n.label}</span>}
              {badge>0&&<span style={{ marginLeft:"auto", minWidth:18, height:18, borderRadius:9, background:"#ef4444", color:"#fff", fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px" }}>{badge}</span>}
            </button>
          );
        })}
      </div>

      {/* Perfil do usuário logado */}
      {!collapsed&&usuario&&(
        <div style={{ padding:"12px 14px", borderTop:"1px solid #1e293b" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
            <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#3b82f6,#6366f1)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:12, fontWeight:900, flexShrink:0 }}>{usuario.avatar}</div>
            <div style={{ minWidth:0 }}>
              <div style={{ color:"#fff", fontSize:12, fontWeight:700, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{usuario.nome}</div>
              <div style={{ color:"#475569", fontSize:10 }}>{usuario.cargo}</div>
            </div>
          </div>
          <button onClick={logout} style={{ width:"100%", padding:"8px 0", borderRadius:8, border:"1px solid #1e293b", background:"transparent", color:"#64748b", fontSize:12, fontWeight:600, cursor:"pointer", transition:"all 0.15s" }}
            onMouseEnter={e=>{e.target.style.background="#1e293b";e.target.style.color="#ef4444";}}
            onMouseLeave={e=>{e.target.style.background="transparent";e.target.style.color="#64748b";}}>
            Sair da conta
          </button>
        </div>
      )}

      {!collapsed&&(
        <div style={{ padding:"0 14px 12px" }}>
          {[{n:"Mercado Livre",c:"#3b82f6"},{n:"Shopee",c:"#f97316"},{n:"TikTok Shop",c:"#8b5cf6"}].map(ch=>(
            <div key={ch.n} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:ch.c, boxShadow:`0 0 6px ${ch.c}` }}/>
              <span style={{ color:"#64748b", fontSize:11 }}>{ch.n}</span>
              <span style={{ marginLeft:"auto", color:"#22c55e", fontSize:10 }}>●</span>
            </div>
          ))}
        </div>
      )}

      <button onClick={()=>setCollapsed(c=>!c)} style={{ margin:8, padding:8, borderRadius:8, border:"none", background:"#1e293b", color:"#64748b", cursor:"pointer", fontSize:13 }}>
        {collapsed?"▶":"◀"}
      </button>
    </div>
  );
}

// ─── Topbar com info do usuário ───────────────────────────────────
function TopbarAuth({ page, notifs }) {
  const { usuario, logout } = useAuth();
  const { alertas, alertasNaoLidos, marcarAlertaLido, marcarTodosLidos } = useApp();
  const label = NAV.find(n=>n.key===page)?.label||"";
  const [showUserMenu,   setShowUserMenu]   = useState(false);
  const [showAlertPanel, setShowAlertPanel] = useState(false);

  const PERFIL_BADGE = {
    admin:      { label:"Admin",      bg:"#fef2f2", text:"#dc2626", border:"#fca5a5" },
    estoquista: { label:"Estoquista", bg:"#eff6ff", text:"#1d4ed8", border:"#93c5fd" },
    vendedor:   { label:"Vendedor",   bg:"#f0fdf4", text:"#15803d", border:"#86efac" },
    expedicao:  { label:"Expedição",  bg:"#f5f3ff", text:"#5b21b6", border:"#c4b5fd" },
  };
  const ALERTA_CFG = {
    error:   { cor:"#ef4444", bg:"#fef2f2", border:"#fca5a5", icon:"🔴" },
    warning: { cor:"#f59e0b", bg:"#fefce8", border:"#fde047", icon:"🟡" },
    info:    { cor:"#3b82f6", bg:"#eff6ff", border:"#93c5fd", icon:"🔵" },
    success: { cor:"#22c55e", bg:"#f0fdf4", border:"#86efac", icon:"🟢" },
  };
  const badge = usuario ? PERFIL_BADGE[usuario.perfil] : null;

  return (
    <div style={{ background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"14px 28px", display:"flex", alignItems:"center", gap:16, position:"sticky", top:0, zIndex:10 }}>
      <div>
        <h1 style={{ fontSize:18, fontWeight:900, color:"#0f172a", margin:0 }}>{label}</h1>
        <p style={{ fontSize:11, color:"#94a3b8", margin:0 }}>{new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}</p>
      </div>
      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:12 }}>
        {badge&&<span style={{ padding:"4px 10px", borderRadius:7, fontSize:11, fontWeight:700, background:badge.bg, color:badge.text, border:`1px solid ${badge.border}` }}>{badge.label}</span>}

        {/* Sino */}
        <div style={{ position:"relative" }}>
          <div onClick={()=>{ setShowAlertPanel(p=>!p); setShowUserMenu(false); }}
            style={{ width:36, height:36, borderRadius:10, background:"#f8fafc", border:"1px solid #e2e8f0", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, cursor:"pointer", position:"relative" }}>
            🔔
            {alertasNaoLidos.length>0&&(
              <div style={{ position:"absolute", top:-4, right:-4, minWidth:16, height:16, borderRadius:8, background:"#ef4444", color:"#fff", fontSize:9, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px" }}>
                {alertasNaoLidos.length}
              </div>
            )}
          </div>
          {showAlertPanel&&(
            <div style={{ position:"absolute", right:0, top:"calc(100% + 10px)", width:360, background:"#fff", borderRadius:16, border:"1px solid #e2e8f0", boxShadow:"0 16px 48px rgba(0,0,0,0.15)", zIndex:50, overflow:"hidden" }} onClick={e=>e.stopPropagation()}>
              <div style={{ padding:"14px 18px", background:"#0f172a", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, color:"#fff" }}>🔔 Central de Alertas</div>
                  <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>{alertasNaoLidos.length} não lido(s) · {alertas.length} total</div>
                </div>
                {alertasNaoLidos.length>0&&(
                  <button onClick={marcarTodosLidos} style={{ fontSize:11, color:"#64748b", background:"none", border:"1px solid #1e293b", borderRadius:6, padding:"4px 10px", cursor:"pointer", fontWeight:600 }}>Marcar todos</button>
                )}
              </div>
              <div style={{ maxHeight:380, overflowY:"auto" }}>
                {alertas.map(a=>{
                  const cfg = ALERTA_CFG[a.tipo]||ALERTA_CFG.info;
                  const lido = !alertasNaoLidos.find(n=>n.id===a.id);
                  return (
                    <div key={a.id} onClick={()=>marcarAlertaLido(a.id)}
                      style={{ padding:"12px 16px", borderBottom:"1px solid #f1f5f9", background:lido?"#fff":cfg.bg, display:"flex", gap:10, cursor:"pointer" }}
                      onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                      onMouseLeave={e=>e.currentTarget.style.background=lido?"#fff":cfg.bg}>
                      <span style={{ fontSize:18, flexShrink:0 }}>{cfg.icon}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex", justifyContent:"space-between" }}>
                          <span style={{ fontSize:12, fontWeight:800, color:"#0f172a" }}>{a.titulo}</span>
                          {!lido&&<span style={{ width:7, height:7, borderRadius:"50%", background:cfg.cor, flexShrink:0, marginTop:4 }}/>}
                        </div>
                        <div style={{ fontSize:11, color:"#64748b", marginTop:3, lineHeight:1.4 }}>{a.msg}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ padding:"10px 16px", background:"#f8fafc", borderTop:"1px solid #f1f5f9", fontSize:11, color:"#94a3b8", textAlign:"center" }}>
                Alertas gerados automaticamente pelo sistema
              </div>
            </div>
          )}
        </div>

        {/* Avatar */}
        {usuario&&(
          <div style={{ position:"relative" }}>
            <div onClick={()=>setShowUserMenu(p=>!p)} style={{ display:"flex", alignItems:"center", gap:8, background:"#f8fafc", borderRadius:10, padding:"6px 12px", border:"1px solid #e2e8f0", cursor:"pointer" }}>
              <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#3b82f6,#6366f1)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:11, fontWeight:900 }}>{usuario.avatar}</div>
              <span style={{ fontSize:13, fontWeight:700, color:"#334155" }}>{usuario.nome.split(" ")[0]}</span>
              <span style={{ fontSize:10, color:"#94a3b8" }}>▾</span>
            </div>
            {showUserMenu&&(
              <div style={{ position:"absolute", right:0, top:"calc(100% + 8px)", background:"#fff", borderRadius:12, border:"1px solid #e2e8f0", boxShadow:"0 8px 24px rgba(0,0,0,0.12)", width:200, zIndex:50, overflow:"hidden" }}>
                <div style={{ padding:"14px 16px", borderBottom:"1px solid #f1f5f9" }}>
                  <div style={{ fontSize:13, fontWeight:800, color:"#0f172a" }}>{usuario.nome}</div>
                  <div style={{ fontSize:11, color:"#94a3b8" }}>{usuario.email}</div>
                  <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>{usuario.cargo}</div>
                </div>
                <div style={{ borderTop:"1px solid #f1f5f9" }}>
                  <div onClick={()=>{ setShowUserMenu(false); logout(); }} style={{ display:"flex", gap:10, alignItems:"center", padding:"12px 16px", cursor:"pointer", fontSize:13, color:"#dc2626", fontWeight:700 }}
                    onMouseEnter={e=>e.currentTarget.style.background="#fef2f2"}
                    onMouseLeave={e=>e.currentTarget.style.background="#fff"}>
                    <span>🚪</span><span>Sair da conta</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {(showAlertPanel||showUserMenu)&&(
        <div style={{ position:"fixed", inset:0, zIndex:9 }} onClick={()=>{ setShowAlertPanel(false); setShowUserMenu(false); }}/>
      )}
    </div>
  );
}

// ─── AppShell com Auth ────────────────────────────────────────────
function AppShellAuth() {
  const { usuario, temAcesso }    = useAuth();
  const { notifs }                = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [page, setPage]           = useState(
    usuario ? PERFIL_HOME[usuario.perfil] : "dashboard"
  );

  // Se trocar de usuário, redireciona para home do perfil
  const handleSetPage = (p) => {
    if (temAcesso(p)) setPage(p);
  };

  // Garante que a página atual é acessível
  const pageSegura = temAcesso(page) ? page : (PERFIL_HOME[usuario?.perfil] || "dashboard");

  const render = () => {
    switch(pageSegura) {
      case "dashboard":    return <DashboardPage setPage={handleSetPage}/>;
      case "pedidos":      return <PedidosPage/>;
      case "produtos":     return <ProdutosPage/>;
      case "estoque":      return <EstoquePage/>;
      case "marketplaces": return <MarketplacesPage/>;
      case "clientes":     return <CRMPage/>;
      case "relatorios":   return <RelatoriosPage/>;
      default:             return <DashboardPage setPage={handleSetPage}/>;
    }
  };

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f1f5f9", fontFamily:"'DM Sans','Segoe UI',sans-serif", overflow:"hidden" }}>
      <SidebarAuth page={pageSegura} setPage={handleSetPage} collapsed={collapsed} setCollapsed={setCollapsed}/>
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        <TopbarAuth page={pageSegura} notifs={notifs}/>
        <div style={{ flex:1, overflow:"auto", padding:"24px 28px" }}>{render()}</div>
      </div>
      <Toasts notifs={notifs}/>
    </div>
  );
}

// ─── Root com Auth Guard ──────────────────────────────────────────
function AuthGate() {
  const { usuario } = useAuth();
  return usuario ? <AppProvider><AppShellAuth/></AppProvider> : <LoginPage/>;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate/>
    </AuthProvider>
  );
}
