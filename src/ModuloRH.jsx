import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { supabase, STORAGE_BUCKET } from './supabase';
import {
  Users,
  UserPlus,
  Search,
  FileText,
  Download,
  Upload,
  Trash2,
  Pencil,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  Briefcase,
  ShieldCheck,
  Award,
  HeartPulse,
  HardHat,
  Eye,
  Phone,
  MapPin,
  Calendar,
  Building2,
  CreditCard,
  Plus,
  Filter,
} from 'lucide-react';

const LIMITE_UPLOAD_MB = 50;

export const REGIMES_CONTRATO = [
  'CLT - Efetivo',
  'CLT - Experiência (45 + 45 dias)',
  'PJ / Prestador de Serviços',
  'Temporário / Obra Específica',
  'Estágio',
  'Jovem Aprendiz',
];

export const ESCALAS_TRABALHO = [
  'Administrativo (Seg a Sex • 08h00 às 17h48)',
  'Obra / Campo (Seg a Qui 07h00–17h00 • Sex 07h00–16h00)',
  'Comercial (Seg a Sáb • 44h semanais)',
  'Turno 12x36 (Diurno)',
  'Turno 12x36 (Noturno)',
  'Escala 6x1',
  'Horário Flexível / Externo',
];

export const STATUS_FUNCIONARIO = [
  'Ativo',
  'Em Experiência',
  'Férias',
  'Afastado (INSS / Licença)',
  'Desligado',
];

export const CATEGORIAS_ITEM_RH = [
  'Exame Ocupacional (ASO)',
  'Integração de Obra / Cliente',
  'Treinamento / NR',
  'Documentação Pessoal / Admissional',
];

export const SUBTIPOS_RH = {
  'Exame Ocupacional (ASO)': [
    'ASO Admissional',
    'ASO Periódico',
    'ASO Retorno ao Trabalho',
    'ASO Mudança de Riscos Ocupacionais',
    'ASO Demissional',
    'Audiometria / Acuidade Visual / Complementares',
  ],
  'Integração de Obra / Cliente': [
    'Integração Interna Grupo Precision',
    'Integração de Segurança em Obra / Canteiro',
    'Integração Específica do Cliente / Contratante',
    'Liberação de Crachá / Acesso à Planta',
  ],
  'Treinamento / NR': [
    'NR-01 — Ordem de Serviço / PGR',
    'NR-05 — CIPA',
    'NR-06 — Uso e Conservação de EPI',
    'NR-10 — Segurança em Eletricidade',
    'NR-11 — Transporte e Movimentação de Cargas',
    'NR-12 — Máquinas e Equipamentos',
    'NR-18 — Segurança na Indústria da Construção',
    'NR-33 — Espaço Confinado',
    'NR-35 — Trabalho em Altura',
    'Direção Defensiva / Primeiros Socorros',
    'Outro Treinamento Técnico',
  ],
  'Documentação Pessoal / Admissional': [
    'Ficha de Registro / Contrato de Trabalho',
    'Ficha de Entrega de EPI',
    'CNH (Carteira Nacional de Habilitação)',
    'Registro Profissional (CREA / CFT / Outros)',
    'Certidão / Comprovante de Escolaridade',
    'Outros Documentos',
  ],
};

function calcularTempoEmpresa(dataAdmissaoStr, dataDesligamentoStr, statusFunc) {
  if (!dataAdmissaoStr) return 'Data de admissão não informada';
  const inicio = new Date(`${dataAdmissaoStr}T00:00:00`);
  if (Number.isNaN(inicio.getTime())) return 'Data inválida';

  const fim =
    statusFunc === 'Desligado' && dataDesligamentoStr
      ? new Date(`${dataDesligamentoStr}T00:00:00`)
      : new Date();

  if (fim < inicio) return 'Admissão futura';

  let anos = fim.getFullYear() - inicio.getFullYear();
  let meses = fim.getMonth() - inicio.getMonth();
  let dias = fim.getDate() - inicio.getDate();

  if (dias < 0) {
    meses -= 1;
    const ultimoDiaMesAnterior = new Date(fim.getFullYear(), fim.getMonth(), 0).getDate();
    dias += ultimoDiaMesAnterior;
  }
  if (meses < 0) {
    anos -= 1;
    meses += 12;
  }

  const partes = [];
  if (anos > 0) partes.push(`${anos} ${anos === 1 ? 'ano' : 'anos'}`);
  if (meses > 0) partes.push(`${meses} ${meses === 1 ? 'mês' : 'meses'}`);
  if (dias > 0 || partes.length === 0) partes.push(`${dias} ${dias === 1 ? 'dia' : 'dias'}`);

  return partes.join(', ');
}

function formatarDataBR(isoDate) {
  if (!isoDate) return '—';
  const p = String(isoDate).split('-');
  if (p.length === 3) return `${p[2]}/${p[1]}/${p[0]}`;
  return isoDate;
}

// Faixas exatas solicitadas: Vencido (< 0), Alerta Crítico 7 dias (<= 7), Alerta 15 dias (<= 15), Alerta 30 dias (<= 30)
function calcularStatusVencimentoRH(dataValidadeStr) {
  if (!dataValidadeStr) {
    return {
      codigo: 'SEM_VENCIMENTO',
      faixa: 'SEM_VENCIMENTO',
      label: 'Sem vencimento',
      diasRestantes: null,
      emAlerta: false,
      badgeCls: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const val = new Date(`${dataValidadeStr}T23:59:59`);
  const dias = Math.ceil((val.getTime() - hoje.getTime()) / 86400000);

  if (dias < 0) {
    return {
      codigo: 'VENCIDO',
      faixa: 'VENCIDO',
      label: `Vencido há ${Math.abs(dias)} dia(s)`,
      diasRestantes: dias,
      emAlerta: true,
      badgeCls: 'bg-red-100 text-red-800 border-red-300 font-bold',
    };
  }
  if (dias <= 7) {
    return {
      codigo: 'ALERTA_7',
      faixa: '7_DIAS',
      label: dias === 0 ? 'Vence hoje (Alerta 7d)' : `Vence em ${dias}d (Alerta 7 dias)`,
      diasRestantes: dias,
      emAlerta: true,
      badgeCls: 'bg-red-50 text-red-700 border-red-300 font-bold',
    };
  }
  if (dias <= 15) {
    return {
      codigo: 'ALERTA_15',
      faixa: '15_DIAS',
      label: `Vence em ${dias}d (Alerta 15 dias)`,
      diasRestantes: dias,
      emAlerta: true,
      badgeCls: 'bg-orange-50 text-orange-800 border-orange-300 font-semibold',
    };
  }
  if (dias <= 30) {
    return {
      codigo: 'ALERTA_30',
      faixa: '30_DIAS',
      label: `Vence em ${dias}d (Alerta 30 dias)`,
      diasRestantes: dias,
      emAlerta: true,
      badgeCls: 'bg-amber-50 text-amber-800 border-amber-300 font-semibold',
    };
  }
  return {
    codigo: 'VIGENTE',
    faixa: 'VIGENTE',
    label: `Em dia (${dias} dias)`,
    diasRestantes: dias,
    emAlerta: false,
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}

export const TIPOS_VINCULO_RH = [
  'Próprio (CNPJ)',
  'PJ',
  'Terceiro (Empresa Terceira)',
];

export default function ModuloRH({
  userProfile,
  empresas = [],
  empreendimentos = [],
  notify,
  abrirDownload,
}) {
  const [subTab, setSubTab] = useState('FUNCIONARIOS'); // 'FUNCIONARIOS' | 'VENCIMENTOS'
  const [funcionarios, setFuncionarios] = useState([]);
  const [documentosRH, setDocumentosRH] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [buscaFunc, setBuscaFunc] = useState('');
  const [filtroStatusFunc, setFiltroStatusFunc] = useState('ATIVOS');
  const [filtroVinculoFunc, setFiltroVinculoFunc] = useState('TODOS');
  const [filtroEmpresaFuncId, setFiltroEmpresaFuncId] = useState('TODAS');
  const [filtroCategoriaDoc, setFiltroCategoriaDoc] = useState('TODAS');
  const [filtroFaixaAlerta, setFiltroFaixaAlerta] = useState('TODOS');
  const [filtroFuncDocId, setFiltroFuncDocId] = useState('TODOS');

  // Modal Completo de Nova Empresa na Base Unificada (a partir do RH)
  const [modalNovaEmpRHOpen, setModalNovaEmpRHOpen] = useState(false);
  const [novaEmpDestino, setNovaEmpDestino] = useState('PROPRIA'); // 'PROPRIA' | 'TERCEIRA'
  const [novaEmpNome, setNovaEmpNome] = useState('');
  const [novaEmpCnpj, setNovaEmpCnpj] = useState('');
  const [novaEmpIe, setNovaEmpIe] = useState('');
  const [novaEmpResponsavel, setNovaEmpResponsavel] = useState('');
  const [novaEmpEmail, setNovaEmpEmail] = useState('');
  const [novaEmpTelefone, setNovaEmpTelefone] = useState('');
  const [novaEmpEndereco, setNovaEmpEndereco] = useState('');
  const [novaEmpCidade, setNovaEmpCidade] = useState('');
  const [novaEmpObs, setNovaEmpObs] = useState('');
  const [empresasLocaisRH, setEmpresasLocaisRH] = useState([]);
  const [salvandoNovaEmpRH, setSalvandoNovaEmpRH] = useState(false);

  // Modal Cadastro / Edição Completa de Funcionário
  const [modalFuncOpen, setModalFuncOpen] = useState(false);
  const [editFuncId, setEditFuncId] = useState(null);
  const [fTipoVinculo, setFTipoVinculo] = useState(TIPOS_VINCULO_RH[0]);
  const [fEmpresaPropriaId, setFEmpresaPropriaId] = useState('');
  const [fEmpresaTerceiraId, setFEmpresaTerceiraId] = useState('');
  const [fCnpjPj, setFCnpjPj] = useState('');
  const [fNome, setFNome] = useState('');
  const [fCpf, setFCpf] = useState('');
  const [fRg, setFRg] = useState('');
  const [fDataNascimento, setFDataNascimento] = useState('');
  const [fTelefone, setFTelefone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fEndereco, setFEndereco] = useState('');
  const [fContatoEmergenciaNome, setFContatoEmergenciaNome] = useState('');
  const [fContatoEmergenciaTel, setFContatoEmergenciaTel] = useState('');
  const [fMatricula, setFMatricula] = useState('');
  const [fCargo, setFCargo] = useState('');
  const [fDepartamento, setFDepartamento] = useState('Engenharia / Campo');
  const [fRegime, setFRegime] = useState(REGIMES_CONTRATO[0]);
  const [fEscala, setFEscala] = useState(ESCALAS_TRABALHO[0]);
  const [fHorarioDetalhe, setFHorarioDetalhe] = useState('');
  const [fDataAdmissao, setFDataAdmissao] = useState('');
  const [fDataDesligamento, setFDataDesligamento] = useState('');
  const [fStatus, setFStatus] = useState('Ativo');
  const [fObraAtualId, setFObraAtualId] = useState('');
  const [fPis, setFPis] = useState('');
  const [fCtps, setFCtps] = useState('');
  const [fCnh, setFCnh] = useState('');
  const [fCnhCategoria, setFCnhCategoria] = useState('');
  const [fCnhValidade, setFCnhValidade] = useState('');
  const [fTipoSanguineo, setFTipoSanguineo] = useState('');
  const [fAlergias, setFAlergias] = useState('');
  const [fBancoDados, setFBancoDados] = useState('');
  const [fObservacoes, setFObservacoes] = useState('');
  const [salvandoFunc, setSalvandoFunc] = useState(false);

  // Modal Ficha Individual Completa do Funcionário
  const [fichaFuncModal, setFichaFuncModal] = useState(null);

  // Modal Novo / Editar Exame, Integração, Treinamento ou Documento
  const [modalDocOpen, setModalDocOpen] = useState(false);
  const [editDocId, setEditDocId] = useState(null);
  const [dFuncionarioId, setDFuncionarioId] = useState('');
  const [dCategoria, setDCategoria] = useState(CATEGORIAS_ITEM_RH[0]);
  const [dTipo, setDTipo] = useState(SUBTIPOS_RH[CATEGORIAS_ITEM_RH[0]][0]);
  const [dDescricao, setDDescricao] = useState('');
  const [dClienteObra, setDClienteObra] = useState('');
  const [dDataRealizacao, setDDataRealizacao] = useState('');
  const [dDataValidade, setDDataValidade] = useState('');
  const [dCargaHoraria, setDCargaHoraria] = useState('');
  const [dObservacoes, setDObservacoes] = useState('');
  const [dFile, setDFile] = useState(null);
  const [salvandoDoc, setSalvandoDoc] = useState(false);

  const listaEmpresasBase = useMemo(() => {
    const mapa = new Map();
    (empresas || []).forEach((e) => mapa.set(e.id, e));
    (empresasLocaisRH || []).forEach((e) => mapa.set(e.id, e));
    return Array.from(mapa.values()).sort((a, b) =>
      (a.nome || '').localeCompare(b.nome || '', 'pt-BR')
    );
  }, [empresas, empresasLocaisRH]);

  const carregarRH = useCallback(async () => {
    setLoading(true);
    try {
      const [snapFuncs, snapDocs, snapEmps] = await Promise.all([
        getDocs(collection(db, 'rh_funcionarios')),
        getDocs(collection(db, 'rh_documentos')),
        getDocs(collection(db, 'empresas')),
      ]);
      const listaE = snapEmps.docs.map((d) => ({ id: d.id, ...d.data() }));
      setEmpresasLocaisRH(listaE);
      const listaF = snapFuncs.docs.map((d) => ({ id: d.id, ...d.data() }));
      const listaD = snapDocs.docs.map((d) => ({ id: d.id, ...d.data() }));
      listaF.sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
      listaD.sort((a, b) => (a.dataValidade || '9999-12-31').localeCompare(b.dataValidade || '9999-12-31'));
      setFuncionarios(listaF);
      setDocumentosRH(listaD);
    } catch (err) {
      console.error('Erro ao carregar dados do RH:', err);
      notify?.('Erro ao carregar dados do módulo RH: ' + (err.message || err.code), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    carregarRH();
  }, [carregarRH]);

  const docsComStatus = useMemo(() => {
    return documentosRH.map((d) => ({
      ...d,
      statusInfo: calcularStatusVencimentoRH(d.dataValidade),
    }));
  }, [documentosRH]);

  const resumoAlertas = useMemo(() => {
    const vencidos = docsComStatus.filter((d) => d.statusInfo.codigo === 'VENCIDO');
    const a7 = docsComStatus.filter((d) => d.statusInfo.codigo === 'ALERTA_7');
    const a15 = docsComStatus.filter((d) => d.statusInfo.codigo === 'ALERTA_15');
    const a30 = docsComStatus.filter((d) => d.statusInfo.codigo === 'ALERTA_30');
    return {
      vencidos,
      a7,
      a15,
      a30,
      totalAlertas: vencidos.length + a7.length + a15.length + a30.length,
    };
  }, [docsComStatus]);

  const funcionariosFiltrados = useMemo(() => {
    return funcionarios.filter((f) => {
      const matchStatus =
        filtroStatusFunc === 'TODOS'
          ? true
          : filtroStatusFunc === 'ATIVOS'
          ? f.status !== 'Desligado'
          : f.status === filtroStatusFunc;

      const vinculoAtual = f.tipoVinculo || 'Próprio (CNPJ)';
      const matchVinculo =
        filtroVinculoFunc === 'TODOS' || vinculoAtual === filtroVinculoFunc;

      const matchEmpresa =
        filtroEmpresaFuncId === 'TODAS' ||
        f.empresaPropriaId === filtroEmpresaFuncId ||
        f.empresaTerceiraId === filtroEmpresaFuncId;

      const termo = buscaFunc.toLowerCase();
      const matchBusca =
        !termo ||
        (f.nome || '').toLowerCase().includes(termo) ||
        (f.cpf || '').toLowerCase().includes(termo) ||
        (f.cargo || '').toLowerCase().includes(termo) ||
        (f.matricula || '').toLowerCase().includes(termo) ||
        (f.empresaPropriaNome || '').toLowerCase().includes(termo) ||
        (f.empresaTerceiraNome || '').toLowerCase().includes(termo) ||
        (f.cnpjPj || '').toLowerCase().includes(termo) ||
        (f.obraAtualNome || '').toLowerCase().includes(termo);
      return matchStatus && matchVinculo && matchEmpresa && matchBusca;
    });
  }, [funcionarios, filtroStatusFunc, filtroVinculoFunc, filtroEmpresaFuncId, buscaFunc]);

  const docsFiltrados = useMemo(() => {
    return docsComStatus.filter((d) => {
      const matchFunc = filtroFuncDocId === 'TODOS' || d.funcionarioId === filtroFuncDocId;
      const matchCat = filtroCategoriaDoc === 'TODAS' || d.categoria === filtroCategoriaDoc;
      const matchFaixa =
        filtroFaixaAlerta === 'TODOS'
          ? true
          : filtroFaixaAlerta === 'TODOS_ALERTAS'
          ? d.statusInfo.emAlerta
          : d.statusInfo.codigo === filtroFaixaAlerta;
      const termo = buscaFunc.toLowerCase();
      const matchBusca =
        !termo ||
        (d.funcionarioNome || '').toLowerCase().includes(termo) ||
        (d.tipo || '').toLowerCase().includes(termo) ||
        (d.descricao || '').toLowerCase().includes(termo) ||
        (d.clienteObra || '').toLowerCase().includes(termo);
      return matchFunc && matchCat && matchFaixa && matchBusca;
    });
  }, [docsComStatus, filtroFuncDocId, filtroCategoriaDoc, filtroFaixaAlerta, buscaFunc]);

  /* --- Upload Storage RH --- */
  const subirArquivoRH = async (file, funcionarioId, pasta) => {
    if (file.size > LIMITE_UPLOAD_MB * 1024 * 1024) {
      throw new Error(`O arquivo excede o limite de ${LIMITE_UPLOAD_MB} MB.`);
    }
    const nomeLimpo = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const caminhoStorage = `rh_grupo_precision/${funcionarioId}/${pasta}/${Date.now()}_${nomeLimpo}`;
    const { error: upErr } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(caminhoStorage, file, { cacheControl: '3600', upsert: false });
    if (upErr) throw upErr;

    const { data: pubData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(caminhoStorage);
    return {
      storagePath: caminhoStorage,
      storageUrl: pubData.publicUrl,
      nomeArquivo: file.name,
      extensao: (file.name.split('.').pop() || '').toUpperCase(),
      tamanho: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
    };
  };

  /* --- CRUD Funcionários --- */
  const abrirNovoFuncionario = () => {
    setEditFuncId(null);
    setFTipoVinculo(TIPOS_VINCULO_RH[0]);
    setFEmpresaPropriaId(listaEmpresasBase[0]?.id || '');
    setFEmpresaTerceiraId('');
    setFCnpjPj('');
    setFNome('');
    setFCpf('');
    setFRg('');
    setFDataNascimento('');
    setFTelefone('');
    setFEmail('');
    setFEndereco('');
    setFContatoEmergenciaNome('');
    setFContatoEmergenciaTel('');
    setFMatricula('');
    setFCargo('');
    setFDepartamento('Engenharia / Campo');
    setFRegime(REGIMES_CONTRATO[0]);
    setFEscala(ESCALAS_TRABALHO[0]);
    setFHorarioDetalhe('');
    setFDataAdmissao('');
    setFDataDesligamento('');
    setFStatus('Ativo');
    setFObraAtualId('');
    setFPis('');
    setFCtps('');
    setFCnh('');
    setFCnhCategoria('');
    setFCnhValidade('');
    setFTipoSanguineo('');
    setFAlergias('');
    setFBancoDados('');
    setFObservacoes('');
    setModalFuncOpen(true);
  };

  const abrirEditarFuncionario = (f) => {
    setEditFuncId(f.id);
    setFTipoVinculo(f.tipoVinculo || TIPOS_VINCULO_RH[0]);
    setFEmpresaPropriaId(f.empresaPropriaId || '');
    setFEmpresaTerceiraId(f.empresaTerceiraId || '');
    setFCnpjPj(f.cnpjPj || '');
    setFNome(f.nome || '');
    setFCpf(f.cpf || '');
    setFRg(f.rg || '');
    setFDataNascimento(f.dataNascimento || '');
    setFTelefone(f.telefone || '');
    setFEmail(f.email || '');
    setFEndereco(f.endereco || '');
    setFContatoEmergenciaNome(f.contatoEmergenciaNome || '');
    setFContatoEmergenciaTel(f.contatoEmergenciaTel || '');
    setFMatricula(f.matricula || '');
    setFCargo(f.cargo || '');
    setFDepartamento(f.departamento || 'Engenharia / Campo');
    setFRegime(f.regimeContrato || REGIMES_CONTRATO[0]);
    setFEscala(f.escalaTrabalho || ESCALAS_TRABALHO[0]);
    setFHorarioDetalhe(f.horarioDetalhe || '');
    setFDataAdmissao(f.dataAdmissao || '');
    setFDataDesligamento(f.dataDesligamento || '');
    setFStatus(f.status || 'Ativo');
    setFObraAtualId(f.obraAtualId || '');
    setFPis(f.pis || '');
    setFCtps(f.ctps || '');
    setFCnh(f.cnh || '');
    setFCnhCategoria(f.cnhCategoria || '');
    setFCnhValidade(f.cnhValidade || '');
    setFTipoSanguineo(f.tipoSanguineo || '');
    setFAlergias(f.alergias || '');
    setFBancoDados(f.bancoDados || '');
    setFObservacoes(f.observacoes || '');
    setModalFuncOpen(true);
  };

  const abrirModalNovaEmpresaRH = (destino = 'PROPRIA') => {
    setNovaEmpDestino(destino);
    setNovaEmpNome('');
    setNovaEmpCnpj('');
    setNovaEmpIe('');
    setNovaEmpResponsavel('');
    setNovaEmpEmail('');
    setNovaEmpTelefone('');
    setNovaEmpEndereco('');
    setNovaEmpCidade('');
    setNovaEmpObs('');
    setModalNovaEmpRHOpen(true);
  };

  const handleSalvarNovaEmpresaRH = async (e) => {
    e.preventDefault();
    if (!novaEmpNome.trim()) {
      notify?.('Informe pelo menos o Nome / Razão Social da empresa.', 'error');
      return;
    }
    setSalvandoNovaEmpRH(true);
    try {
      const dadosEmpCompleta = {
        nome: novaEmpNome.trim(),
        cnpj: novaEmpCnpj.trim(),
        inscricaoEstadual: novaEmpIe.trim(),
        responsavel: novaEmpResponsavel.trim(),
        email: novaEmpEmail.trim(),
        telefone: novaEmpTelefone.trim(),
        endereco: novaEmpEndereco.trim(),
        cidade: novaEmpCidade.trim(),
        observacoes: novaEmpObs.trim(),
      };
      const novoRef = await addDoc(collection(db, 'empresas'), {
        ...dadosEmpCompleta,
        criadoPorId: userProfile?.id || '',
        criadoPorNome: userProfile?.nome || 'RH',
        criadoEm: serverTimestamp(),
      });
      const novaEmpObj = {
        id: novoRef.id,
        ...dadosEmpCompleta,
      };
      setEmpresasLocaisRH((prev) => [...prev, novaEmpObj]);
      if (novaEmpDestino === 'TERCEIRA') {
        setFEmpresaTerceiraId(novoRef.id);
      } else {
        setFEmpresaPropriaId(novoRef.id);
      }
      setModalNovaEmpRHOpen(false);
      notify?.(`Empresa "${novaEmpNome.trim()}" cadastrada na base unificada!`);
    } catch (err) {
      console.error('Erro ao cadastrar empresa pelo RH:', err);
      notify?.('Erro ao cadastrar empresa: ' + (err.message || err.code), 'error');
    } finally {
      setSalvandoNovaEmpRH(false);
    }
  };

  const handleSalvarFuncionario = async (e) => {
    e.preventDefault();
    if (!fNome.trim() || !fCargo.trim() || !fDataAdmissao) {
      notify?.('Informe Nome Completo, Cargo/Função e Data de Admissão.', 'error');
      return;
    }
    setSalvandoFunc(true);
    try {
      const obraObj = empreendimentos.find((o) => o.id === fObraAtualId);
      const empPropObj = listaEmpresasBase.find((e) => e.id === fEmpresaPropriaId);
      const empTercObj = listaEmpresasBase.find((e) => e.id === fEmpresaTerceiraId);
      const payload = {
        tipoVinculo: fTipoVinculo,
        empresaPropriaId: fTipoVinculo === 'Próprio (CNPJ)' ? fEmpresaPropriaId : '',
        empresaPropriaNome:
          fTipoVinculo === 'Próprio (CNPJ)'
            ? empPropObj
              ? `${empPropObj.nome}${empPropObj.cnpj ? ` (${empPropObj.cnpj})` : ''}`
              : ''
            : '',
        empresaTerceiraId: fTipoVinculo === 'Terceiro (Empresa Terceira)' ? fEmpresaTerceiraId : '',
        empresaTerceiraNome:
          fTipoVinculo === 'Terceiro (Empresa Terceira)'
            ? empTercObj
              ? `${empTercObj.nome}${empTercObj.cnpj ? ` (${empTercObj.cnpj})` : ''}`
              : ''
            : '',
        cnpjPj: fTipoVinculo === 'PJ' ? fCnpjPj.trim() : '',
        nome: fNome.trim(),
        cpf: fCpf.trim(),
        rg: fRg.trim(),
        dataNascimento: fDataNascimento,
        telefone: fTelefone.trim(),
        email: fEmail.trim(),
        endereco: fEndereco.trim(),
        contatoEmergenciaNome: fContatoEmergenciaNome.trim(),
        contatoEmergenciaTel: fContatoEmergenciaTel.trim(),
        matricula: fMatricula.trim(),
        cargo: fCargo.trim(),
        departamento: fDepartamento.trim(),
        regimeContrato: fRegime,
        escalaTrabalho: fEscala,
        horarioDetalhe: fHorarioDetalhe.trim(),
        dataAdmissao: fDataAdmissao,
        dataDesligamento: fStatus === 'Desligado' ? fDataDesligamento : '',
        status: fStatus,
        obraAtualId: fObraAtualId,
        obraAtualNome: obraObj ? `${obraObj.nomeObra} (${obraObj.empresaNome})` : '',
        pis: fPis.trim(),
        ctps: fCtps.trim(),
        cnh: fCnh.trim(),
        cnhCategoria: fCnhCategoria.trim().toUpperCase(),
        cnhValidade: fCnhValidade,
        tipoSanguineo: fTipoSanguineo.trim().toUpperCase(),
        alergias: fAlergias.trim(),
        bancoDados: fBancoDados.trim(),
        observacoes: fObservacoes.trim(),
        atualizadoEm: serverTimestamp(),
      };

      if (editFuncId) {
        await updateDoc(doc(db, 'rh_funcionarios', editFuncId), payload);
        notify?.('Cadastro do funcionário atualizado com sucesso!');
      } else {
        await addDoc(collection(db, 'rh_funcionarios'), {
          ...payload,
          criadoPorId: userProfile.id,
          criadoPorNome: userProfile.nome,
          criadoEm: serverTimestamp(),
        });
        notify?.('Funcionário cadastrado no RH com sucesso!');
      }

      setModalFuncOpen(false);
      await carregarRH();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao salvar funcionário: ' + (err.message || err.code), 'error');
    } finally {
      setSalvandoFunc(false);
    }
  };

  const handleExcluirFuncionario = async (f) => {
    const qtdDocs = documentosRH.filter((d) => d.funcionarioId === f.id).length;
    if (qtdDocs > 0) {
      notify?.(
        `Este funcionário possui ${qtdDocs} exame(s)/treinamento(s)/documento(s) vinculados. Exclua os itens vinculados antes ou altere o status para "Desligado".`,
        'error'
      );
      return;
    }
    if (!window.confirm(`Deseja realmente excluir o cadastro de "${f.nome}"?`)) return;
    try {
      await deleteDoc(doc(db, 'rh_funcionarios', f.id));
      notify?.('Cadastro removido.');
      await carregarRH();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao excluir funcionário: ' + (err.message || err.code), 'error');
    }
  };

  /* --- CRUD Exames, Integrações, Treinamentos & Documentos --- */
  const abrirNovoDocRH = (funcPreSelecionado = null, categoriaPre = null) => {
    const catInicial = categoriaPre || CATEGORIAS_ITEM_RH[0];
    setEditDocId(null);
    setDFuncionarioId(funcPreSelecionado?.id || funcionarios[0]?.id || '');
    setDCategoria(catInicial);
    setDTipo(SUBTIPOS_RH[catInicial][0]);
    setDDescricao('');
    setDClienteObra('');
    setDDataRealizacao(new Date().toISOString().split('T')[0]);
    setDDataValidade('');
    setDCargaHoraria('');
    setDObservacoes('');
    setDFile(null);
    setModalDocOpen(true);
  };

  const abrirEditarDocRH = (d) => {
    setEditDocId(d.id);
    setDFuncionarioId(d.funcionarioId || '');
    setDCategoria(d.categoria || CATEGORIAS_ITEM_RH[0]);
    setDTipo(d.tipo || '');
    setDDescricao(d.descricao || '');
    setDClienteObra(d.clienteObra || '');
    setDDataRealizacao(d.dataRealizacao || '');
    setDDataValidade(d.dataValidade || '');
    setDCargaHoraria(d.cargaHoraria || '');
    setDObservacoes(d.observacoes || '');
    setDFile(null);
    setModalDocOpen(true);
  };

  const handleSalvarDocRH = async (e) => {
    e.preventDefault();
    if (!dFuncionarioId) {
      notify?.('Selecione o funcionário.', 'error');
      return;
    }
    const funcObj = funcionarios.find((f) => f.id === dFuncionarioId);
    if (!funcObj) {
      notify?.('Funcionário não encontrado.', 'error');
      return;
    }

    setSalvandoDoc(true);
    try {
      let arquivoInfo = {};
      if (dFile) {
        arquivoInfo = await subirArquivoRH(dFile, funcObj.id, 'documentos_rh');
      }

      const payload = {
        funcionarioId: funcObj.id,
        funcionarioNome: funcObj.nome,
        funcionarioCargo: funcObj.cargo || '',
        categoria: dCategoria,
        tipo: dTipo,
        descricao: dDescricao.trim(),
        clienteObra: dClienteObra.trim(),
        dataRealizacao: dDataRealizacao,
        dataValidade: dDataValidade,
        cargaHoraria: dCargaHoraria.trim(),
        observacoes: dObservacoes.trim(),
        atualizadoEm: serverTimestamp(),
        ...arquivoInfo,
      };

      if (editDocId) {
        await updateDoc(doc(db, 'rh_documentos', editDocId), payload);
        notify?.('Registro de RH atualizado com sucesso!');
      } else {
        await addDoc(collection(db, 'rh_documentos'), {
          ...payload,
          criadoPorId: userProfile.id,
          criadoPorNome: userProfile.nome,
          criadoEm: serverTimestamp(),
        });
        notify?.('Exame / Treinamento / Documento registrado com sucesso!');
      }

      setModalDocOpen(false);
      await carregarRH();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao salvar registro de RH: ' + (err.message || err.code), 'error');
    } finally {
      setSalvandoDoc(false);
    }
  };

  const handleExcluirDocRH = async (d) => {
    if (!window.confirm(`Deseja excluir "${d.tipo}" de ${d.funcionarioNome}?`)) return;
    try {
      if (d.storagePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([d.storagePath]);
      }
      await deleteDoc(doc(db, 'rh_documentos', d.id));
      notify?.('Registro removido.');
      await carregarRH();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao excluir registro: ' + (err.message || err.code), 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Cards de Monitoramento de Alertas (30, 15, 7 dias e Vencidos) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => {
            setSubTab('VENCIMENTOS');
            setFiltroFaixaAlerta('VENCIDO');
          }}
          className="bg-white p-4 rounded-xl border border-red-200 shadow-xs text-left hover:border-red-400 transition"
        >
          <span className="text-[11px] font-bold uppercase text-red-700 block">Vencidos</span>
          <span className="text-2xl font-bold text-red-700 tabular-nums mt-1 block">
            {resumoAlertas.vencidos.length}
          </span>
          <span className="text-[11px] text-slate-500">Renovação imediata</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('VENCIMENTOS');
            setFiltroFaixaAlerta('ALERTA_7');
          }}
          className="bg-white p-4 rounded-xl border border-red-200 shadow-xs text-left hover:border-red-400 transition"
        >
          <span className="text-[11px] font-bold uppercase text-red-600 block">Alerta 7 Dias</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
            {resumoAlertas.a7.length}
          </span>
          <span className="text-[11px] text-slate-500">Vence em até 7 dias</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('VENCIMENTOS');
            setFiltroFaixaAlerta('ALERTA_15');
          }}
          className="bg-white p-4 rounded-xl border border-orange-200 shadow-xs text-left hover:border-orange-400 transition"
        >
          <span className="text-[11px] font-bold uppercase text-orange-700 block">Alerta 15 Dias</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
            {resumoAlertas.a15.length}
          </span>
          <span className="text-[11px] text-slate-500">Vence entre 8 e 15 dias</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('VENCIMENTOS');
            setFiltroFaixaAlerta('ALERTA_30');
          }}
          className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs text-left hover:border-amber-400 transition"
        >
          <span className="text-[11px] font-bold uppercase text-amber-700 block">Alerta 30 Dias</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
            {resumoAlertas.a30.length}
          </span>
          <span className="text-[11px] text-slate-500">Vence entre 16 e 30 dias</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('FUNCIONARIOS');
            setFiltroStatusFunc('ATIVOS');
          }}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs text-left hover:border-slate-400 transition col-span-2 lg:col-span-1"
        >
          <span className="text-[11px] font-bold uppercase text-[#2B547E] block">Equipe Ativa</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
            {funcionarios.filter((f) => f.status !== 'Desligado').length}
          </span>
          <span className="text-[11px] text-slate-500">Colaboradores cadastrados</span>
        </button>
      </div>

      {/* Cabeçalho e Navegação Interna do Módulo RH */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#2B547E]" />
              Recursos Humanos • Prontuário, Escalas & Vencimentos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Controle de tempo de casa, escalas, ASOs, integrações em clientes/obras e treinamentos (NRs).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSubTab('FUNCIONARIOS')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                subTab === 'FUNCIONARIOS'
                  ? 'bg-[#2B547E] text-white border-[#2B547E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Quadro de Funcionários ({funcionarios.length})
            </button>

            <button
              type="button"
              onClick={() => setSubTab('VENCIMENTOS')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                subTab === 'VENCIMENTOS'
                  ? 'bg-[#2B547E] text-white border-[#2B547E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Exames, Integrações & NRs ({documentosRH.length})
            </button>

            <button
              type="button"
              onClick={() => abrirNovoDocRH()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-zinc-900 border border-stone-300 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Lançar Exame / NR / Integração
            </button>

            <button
              type="button"
              onClick={() => abrirModalNovaEmpresaRH('PROPRIA')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#2B547E] border border-[#2B547E]/40 transition shadow-2xs"
            >
              <Building2 className="w-3.5 h-3.5" />
              + Nova Empresa
            </button>

            <button
              type="button"
              onClick={abrirNovoFuncionario}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white transition shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Novo Funcionário
            </button>
          </div>
        </div>

        {/* Barra de Pesquisa e Filtros */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={buscaFunc}
              onChange={(e) => setBuscaFunc(e.target.value)}
              placeholder="Buscar funcionário, CPF, cargo, NR..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            />
          </div>

          {subTab === 'FUNCIONARIOS' ? (
            <>
              <select
                value={filtroVinculoFunc}
                onChange={(e) => setFiltroVinculoFunc(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="TODOS">Todos os Vínculos (CNPJ / PJ / Terceiros)</option>
                {TIPOS_VINCULO_RH.map((tv) => (
                  <option key={tv} value={tv}>
                    {tv}
                  </option>
                ))}
              </select>

              <select
                value={filtroEmpresaFuncId}
                onChange={(e) => setFiltroEmpresaFuncId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="TODAS">Todas as Empresas / CNPJs da Base</option>
                {listaEmpresasBase.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nome} {emp.cnpj ? `(${emp.cnpj})` : ''}
                  </option>
                ))}
              </select>

              <select
                value={filtroStatusFunc}
                onChange={(e) => setFiltroStatusFunc(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="ATIVOS">Ativos / Experiência / Férias / Afastados</option>
                <option value="TODOS">Todos (Incluindo Desligados)</option>
                {STATUS_FUNCIONARIO.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <select
                value={filtroFuncDocId}
                onChange={(e) => setFiltroFuncDocId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="TODOS">Todos os Funcionários</option>
                {funcionarios.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome}
                  </option>
                ))}
              </select>

              <select
                value={filtroCategoriaDoc}
                onChange={(e) => setFiltroCategoriaDoc(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="TODAS">Todas as Categorias</option>
                {CATEGORIAS_ITEM_RH.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={filtroFaixaAlerta}
                onChange={(e) => setFiltroFaixaAlerta(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="TODOS">Todas as Faixas de Vencimento</option>
                <option value="TODOS_ALERTAS">Todos os Alertas (Vencidos + 7d + 15d + 30d)</option>
                <option value="VENCIDO">Somente Vencidos</option>
                <option value="ALERTA_7">Alerta Crítico (até 7 dias)</option>
                <option value="ALERTA_15">Alerta (8 a 15 dias)</option>
                <option value="ALERTA_30">Alerta (16 a 30 dias)</option>
                <option value="VIGENTE">Em dia (&gt; 30 dias)</option>
              </select>
            </>
          )}
        </div>
      </div>

      {/* Conteúdo Principal */}
      {loading ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Carregando prontuários do RH...
        </div>
      ) : subTab === 'FUNCIONARIOS' ? (
        funcionariosFiltrados.length === 0 ? (
          <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Nenhum funcionário encontrado</p>
            <p className="text-xs text-slate-500">
              Clique em "+ Novo Funcionário" acima para cadastrar o primeiro colaborador.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#E5E7EB] border-b border-zinc-300 text-[11px] font-semibold text-zinc-700 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Funcionário / Cargo</th>
                    <th className="py-3.5 px-4">Admissão & Tempo de Casa</th>
                    <th className="py-3.5 px-4">Regime & Escala</th>
                    <th className="py-3.5 px-4">Saúde, Integrações & NRs</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {funcionariosFiltrados.map((f) => {
                    const docsFunc = docsComStatus.filter((d) => d.funcionarioId === f.id);
                    const vencidosF = docsFunc.filter((d) => d.statusInfo.codigo === 'VENCIDO').length;
                    const alertasF = docsFunc.filter(
                      (d) =>
                        d.statusInfo.codigo === 'ALERTA_7' ||
                        d.statusInfo.codigo === 'ALERTA_15' ||
                        d.statusInfo.codigo === 'ALERTA_30'
                    ).length;

                    const tempoCasa = calcularTempoEmpresa(
                      f.dataAdmissao,
                      f.dataDesligamento,
                      f.status
                    );

                    return (
                      <tr key={f.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setFichaFuncModal(f)}
                              className="font-bold text-slate-900 hover:text-[#2B547E] text-left"
                            >
                              {f.nome}
                            </button>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                f.status === 'Desligado'
                                  ? 'bg-zinc-200 text-zinc-700'
                                  : f.status === 'Ativo'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {f.status}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-700 mt-0.5">
                            {f.cargo} {f.departamento ? `• ${f.departamento}` : ''}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            <strong className="text-[#2B547E]">{f.tipoVinculo || 'Próprio (CNPJ)'}</strong>
                            {f.empresaPropriaNome ? ` • ${f.empresaPropriaNome}` : ''}
                            {f.empresaTerceiraNome ? ` • Terceira: ${f.empresaTerceiraNome}` : ''}
                            {f.cnpjPj ? ` • CNPJ PJ: ${f.cnpjPj}` : ''}
                            {f.obraAtualNome ? ` • Obra: ${f.obraAtualNome}` : ''}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <p className="font-semibold text-slate-800">{tempoCasa}</p>
                          <p className="text-[11px] text-slate-500">
                            Admissão: {formatarDataBR(f.dataAdmissao)}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <p className="font-semibold text-slate-800">{f.regimeContrato}</p>
                          <p className="text-[11px] text-slate-500 max-w-xs truncate" title={f.escalaTrabalho}>
                            {f.escalaTrabalho}
                          </p>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap text-xs">
                            {vencidosF > 0 && (
                              <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-300 font-bold">
                                {vencidosF} vencido(s)
                              </span>
                            )}
                            {alertasF > 0 && (
                              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 font-semibold">
                                {alertasF} a vencer (≤30d)
                              </span>
                            )}
                            {vencidosF === 0 && alertasF === 0 && (
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                                {docsFunc.length > 0 ? `${docsFunc.length} em dia` : 'Sem lançamentos'}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setFichaFuncModal(f)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition"
                              title="Abrir Ficha Completa do Funcionário"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Ficha Completa
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirNovoDocRH(f)}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 border border-emerald-200 transition"
                              title="Lançar Exame / Treinamento / Integração"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirEditarFuncionario(f)}
                              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 transition"
                              title="Editar dados cadastrais"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExcluirFuncionario(f)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 transition"
                              title="Excluir funcionário"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : docsFiltrados.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
          <Clock className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">
            Nenhum exame, integração ou treinamento encontrado neste filtro
          </p>
          <p className="text-xs text-slate-500">
            Altere os filtros acima ou clique em "+ Lançar Exame / NR / Integração".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {docsFiltrados.map((d) => (
            <div
              key={d.id}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#2D2E32] text-white">
                    {d.categoria}
                  </span>
                  <span className={`text-xs px-2.5 py-0.5 rounded border ${d.statusInfo.badgeCls}`}>
                    {d.statusInfo.label}
                  </span>
                  {d.cargaHoraria && (
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Carga: {d.cargaHoraria}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900">
                  {d.tipo} {d.descricao ? `— ${d.descricao}` : ''}
                </h3>

                <p className="text-xs text-slate-600">
                  Funcionário: <strong>{d.funcionarioNome}</strong>
                  {d.clienteObra ? ` • Local/Cliente: ${d.clienteObra}` : ''} • Realização:{' '}
                  <strong>{formatarDataBR(d.dataRealizacao)}</strong> • Vencimento:{' '}
                  <strong>{formatarDataBR(d.dataValidade)}</strong>
                </p>

                {d.observacoes && (
                  <p className="text-xs text-slate-500">{d.observacoes}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {d.storageUrl && (
                  <button
                    type="button"
                    onClick={() => abrirDownload(d)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Certificado / ASO
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => abrirEditarDocRH(d)}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                  title="Editar"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleExcluirDocRH(d)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL FICHA INDIVIDUAL COMPLETA DO FUNCIONÁRIO */}
      {fichaFuncModal && (() => {
        const docsDesteFunc = docsComStatus.filter((d) => d.funcionarioId === fichaFuncModal.id);
        const tempoEmpresaDetalhado = calcularTempoEmpresa(
          fichaFuncModal.dataAdmissao,
          fichaFuncModal.dataDesligamento,
          fichaFuncModal.status
        );

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
              <div className="px-6 py-5 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-white/10 border border-white/20">
                      {fichaFuncModal.status}
                    </span>
                    {fichaFuncModal.matricula && (
                      <span className="text-xs font-mono text-slate-300">
                        Matrícula: {fichaFuncModal.matricula}
                      </span>
                    )}
                    <span className="text-xs text-emerald-300 font-semibold">
                      • Tempo de casa: {tempoEmpresaDetalhado}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl mt-1">{fichaFuncModal.nome}</h3>
                  <p className="text-xs text-slate-300">
                    {fichaFuncModal.cargo} • {fichaFuncModal.departamento}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const f = fichaFuncModal;
                      setFichaFuncModal(null);
                      abrirNovoDocRH(f);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Lançar Exame / NR
                  </button>
                  <button
                    type="button"
                    onClick={() => setFichaFuncModal(null)}
                    className="p-2 text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                {/* Bloco 1: Vínculo, Tempo de Casa e Escala */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block">Data de Admissão</span>
                    <span className="font-bold text-slate-900">
                      {formatarDataBR(fichaFuncModal.dataAdmissao)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tempo de Trabalho na Empresa</span>
                    <span className="font-bold text-[#2B547E]">{tempoEmpresaDetalhado}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Regime Contratual</span>
                    <span className="font-bold text-slate-900">{fichaFuncModal.regimeContrato}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Regime de Escala / Jornada</span>
                    <span className="font-semibold text-slate-800">
                      {fichaFuncModal.escalaTrabalho}
                      {fichaFuncModal.horarioDetalhe ? ` (${fichaFuncModal.horarioDetalhe})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tipo de Vínculo</span>
                    <span className="font-bold text-[#2B547E]">
                      {fichaFuncModal.tipoVinculo || 'Próprio (CNPJ)'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Empresa / CNPJ / Terceira</span>
                    <span className="font-semibold text-slate-800">
                      {fichaFuncModal.empresaPropriaNome ||
                        fichaFuncModal.empresaTerceiraNome ||
                        (fichaFuncModal.cnpjPj ? `PJ • CNPJ: ${fichaFuncModal.cnpjPj}` : '—')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Obra / Frente Atual</span>
                    <span className="font-semibold text-slate-800">
                      {fichaFuncModal.obraAtualNome || 'Sede / Não alocado'}
                    </span>
                  </div>
                </div>

                {/* Bloco 2: Documentação Pessoal, CNH, Saúde e Emergência */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block">CPF / RG</span>
                    <span className="font-semibold text-slate-800 font-mono">
                      {[fichaFuncModal.cpf, fichaFuncModal.rg].filter(Boolean).join(' • ') || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Data de Nascimento</span>
                    <span className="font-semibold text-slate-800">
                      {formatarDataBR(fichaFuncModal.dataNascimento)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">PIS / CTPS</span>
                    <span className="font-semibold text-slate-800 font-mono">
                      {[fichaFuncModal.pis, fichaFuncModal.ctps].filter(Boolean).join(' • ') || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">CNH / Categoria / Validade</span>
                    <span className="font-semibold text-slate-800">
                      {fichaFuncModal.cnh
                        ? `${fichaFuncModal.cnh} (Cat. ${fichaFuncModal.cnhCategoria || '—'}) • Val.: ${formatarDataBR(
                            fichaFuncModal.cnhValidade
                          )}`
                        : 'Não possui / Não informado'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tipo Sanguíneo & Alergias</span>
                    <span className="font-semibold text-slate-800">
                      {fichaFuncModal.tipoSanguineo || '—'}
                      {fichaFuncModal.alergias ? ` • Alergia: ${fichaFuncModal.alergias}` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Contato de Emergência</span>
                    <span className="font-semibold text-slate-800">
                      {[fichaFuncModal.contatoEmergenciaNome, fichaFuncModal.contatoEmergenciaTel]
                        .filter(Boolean)
                        .join(' — ') || '—'}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Telefone / E-mail / Endereço</span>
                    <span className="font-semibold text-slate-800">
                      {[fichaFuncModal.telefone, fichaFuncModal.email, fichaFuncModal.endereco]
                        .filter(Boolean)
                        .join(' • ') || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Dados Bancários / PIX</span>
                    <span className="font-semibold text-slate-800">
                      {fichaFuncModal.bancoDados || '—'}
                    </span>
                  </div>
                  {fichaFuncModal.observacoes && (
                    <div className="sm:col-span-3 pt-2 border-t border-slate-100">
                      <span className="text-slate-400 block">Observações do RH</span>
                      <p className="text-slate-700 mt-0.5">{fichaFuncModal.observacoes}</p>
                    </div>
                  )}
                </div>

                {/* Bloco 3: Exames, Integrações e Treinamentos do Funcionário */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Exames, Integrações, Treinamentos & Documentos ({docsDesteFunc.length})
                    </h4>
                  </div>

                  {docsDesteFunc.length === 0 ? (
                    <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                      Nenhum exame, integração ou treinamento lançado para este funcionário ainda.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {docsDesteFunc.map((d) => (
                        <div
                          key={d.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-white">
                                {d.categoria}
                              </span>
                              <span className={`text-[11px] px-2 py-0.5 rounded border ${d.statusInfo.badgeCls}`}>
                                {d.statusInfo.label}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-slate-900">
                              {d.tipo} {d.descricao ? `— ${d.descricao}` : ''}
                            </p>
                            <p className="text-xs text-slate-500">
                              Realizado em: <strong>{formatarDataBR(d.dataRealizacao)}</strong> • Vencimento:{' '}
                              <strong>{formatarDataBR(d.dataValidade)}</strong>
                              {d.clienteObra ? ` • Local/Cliente: ${d.clienteObra}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {d.storageUrl && (
                              <button
                                type="button"
                                onClick={() => abrirDownload(d)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2B547E] text-white hover:bg-[#224365]"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Baixar
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setFichaFuncModal(null);
                                abrirEditarDocRH(d);
                              }}
                              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                              title="Editar"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const f = fichaFuncModal;
                      setFichaFuncModal(null);
                      abrirEditarFuncionario(f);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-stone-100 text-zinc-800 hover:bg-stone-200"
                  >
                    Editar Ficha Cadastral
                  </button>
                  <button
                    type="button"
                    onClick={() => setFichaFuncModal(null)}
                    className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#27272A] hover:bg-zinc-700 text-white"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL CADASTRO / EDIÇÃO COMPLETA DE FUNCIONÁRIO */}
      {modalFuncOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editFuncId ? 'Editar Cadastro do Funcionário' : 'Cadastro Completo de Funcionário'}
                </h3>
                <p className="text-xs text-slate-300">
                  Dados contratuais, regime de escala, documentos pessoais, saúde e emergência.
                </p>
              </div>
              <button onClick={() => setModalFuncOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarFuncionario} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
              {/* Seção 1: Dados Contratuais e Escala */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#2B547E] uppercase tracking-wider border-b border-slate-200 pb-1">
                  1. Vínculo, Cargo & Escala de Trabalho
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={fNome}
                      onChange={(e) => setFNome(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Matrícula / RE
                    </label>
                    <input
                      type="text"
                      value={fMatricula}
                      onChange={(e) => setFMatricula(e.target.value)}
                      placeholder="Ex: 0042"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cargo / Função *
                    </label>
                    <input
                      type="text"
                      required
                      value={fCargo}
                      onChange={(e) => setFCargo(e.target.value)}
                      placeholder="Ex: Topógrafo / Engenheiro Civil"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Setor / Departamento
                    </label>
                    <input
                      type="text"
                      value={fDepartamento}
                      onChange={(e) => setFDepartamento(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Status Funcional *
                    </label>
                    <select
                      value={fStatus}
                      onChange={(e) => setFStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {STATUS_FUNCIONARIO.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Data de Admissão *
                    </label>
                    <input
                      type="date"
                      required
                      value={fDataAdmissao}
                      onChange={(e) => setFDataAdmissao(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Regime de Contratação
                    </label>
                    <select
                      value={fRegime}
                      onChange={(e) => setFRegime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {REGIMES_CONTRATO.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tipo de Vínculo *
                    </label>
                    <select
                      value={fTipoVinculo}
                      onChange={(e) => setFTipoVinculo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {TIPOS_VINCULO_RH.map((tv) => (
                        <option key={tv} value={tv}>
                          {tv}
                        </option>
                      ))}
                    </select>
                  </div>

                  {fTipoVinculo === 'Próprio (CNPJ)' && (
                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Empresa / CNPJ Próprio (Cadastro Unificado)
                        </label>
                        <button
                          type="button"
                          onClick={() => abrirModalNovaEmpresaRH('PROPRIA')}
                          className="text-[11px] font-semibold text-[#2B547E] hover:underline"
                        >
                          + Cadastrar Empresa
                        </button>
                      </div>
                      <select
                        value={fEmpresaPropriaId}
                        onChange={(e) => setFEmpresaPropriaId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="">Selecione a empresa / CNPJ...</option>
                        {listaEmpresasBase.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.nome} {emp.cnpj ? `• CNPJ: ${emp.cnpj}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {fTipoVinculo === 'Terceiro (Empresa Terceira)' && (
                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Empresa Terceira Contratada (Cadastro Unificado)
                        </label>
                        <button
                          type="button"
                          onClick={() => abrirModalNovaEmpresaRH('TERCEIRA')}
                          className="text-[11px] font-semibold text-[#2B547E] hover:underline"
                        >
                          + Cadastrar Empresa
                        </button>
                      </div>
                      <select
                        value={fEmpresaTerceiraId}
                        onChange={(e) => setFEmpresaTerceiraId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="">Selecione a empresa terceira...</option>
                        {listaEmpresasBase.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.nome} {emp.cnpj ? `• CNPJ: ${emp.cnpj}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {fTipoVinculo === 'PJ' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        CNPJ do Prestador PJ
                      </label>
                      <input
                        type="text"
                        value={fCnpjPj}
                        onChange={(e) => setFCnpjPj(e.target.value)}
                        placeholder="00.000.000/0001-00"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Obra / Frente Alocada
                    </label>
                    <select
                      value={fObraAtualId}
                      onChange={(e) => setFObraAtualId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="">Sede / Escritório / Geral</option>
                      {empreendimentos.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.nomeObra} ({o.empresaNome})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Regime de Escala
                    </label>
                    <select
                      value={fEscala}
                      onChange={(e) => setFEscala(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {ESCALAS_TRABALHO.map((esc) => (
                        <option key={esc} value={esc}>
                          {esc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Complemento de Horário
                    </label>
                    <input
                      type="text"
                      value={fHorarioDetalhe}
                      onChange={(e) => setFHorarioDetalhe(e.target.value)}
                      placeholder="Ex: 1h almoço / Folga domingo"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  {fStatus === 'Desligado' && (
                    <div>
                      <label className="block text-xs font-semibold text-red-700 mb-1">
                        Data de Desligamento
                      </label>
                      <input
                        type="date"
                        value={fDataDesligamento}
                        onChange={(e) => setFDataDesligamento(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-red-300 text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Seção 2: Documentação Pessoal e Habilitação */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#2B547E] uppercase tracking-wider border-b border-slate-200 pb-1">
                  2. Documentação Pessoal & CNH
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">CPF</label>
                    <input
                      type="text"
                      value={fCpf}
                      onChange={(e) => setFCpf(e.target.value)}
                      placeholder="000.000.000-00"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">RG</label>
                    <input
                      type="text"
                      value={fRg}
                      onChange={(e) => setFRg(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      value={fDataNascimento}
                      onChange={(e) => setFDataNascimento(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">PIS / NIS</label>
                    <input
                      type="text"
                      value={fPis}
                      onChange={(e) => setFPis(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      CTPS (Nº / Série)
                    </label>
                    <input
                      type="text"
                      value={fCtps}
                      onChange={(e) => setFCtps(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Dados Bancários / PIX
                    </label>
                    <input
                      type="text"
                      value={fBancoDados}
                      onChange={(e) => setFBancoDados(e.target.value)}
                      placeholder="Banco, Ag., Conta ou Chave PIX"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Nº CNH</label>
                    <input
                      type="text"
                      value={fCnh}
                      onChange={(e) => setFCnh(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Categoria CNH
                    </label>
                    <input
                      type="text"
                      value={fCnhCategoria}
                      onChange={(e) => setFCnhCategoria(e.target.value)}
                      placeholder="Ex: AB, B, D"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Validade CNH
                    </label>
                    <input
                      type="date"
                      value={fCnhValidade}
                      onChange={(e) => setFCnhValidade(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Seção 3: Contato, Saúde e Emergência */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#2B547E] uppercase tracking-wider border-b border-slate-200 pb-1">
                  3. Contatos, Saúde & Emergência
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Telefone / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={fTelefone}
                      onChange={(e) => setFTelefone(e.target.value)}
                      placeholder="(12) 99999-9999"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={fEmail}
                      onChange={(e) => setFEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Endereço Residencial
                    </label>
                    <input
                      type="text"
                      value={fEndereco}
                      onChange={(e) => setFEndereco(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tipo Sanguíneo
                    </label>
                    <input
                      type="text"
                      value={fTipoSanguineo}
                      onChange={(e) => setFTipoSanguineo(e.target.value)}
                      placeholder="Ex: O+, A-"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Alergias / Restrições Médicas
                    </label>
                    <input
                      type="text"
                      value={fAlergias}
                      onChange={(e) => setFAlergias(e.target.value)}
                      placeholder="Opcional"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nome Contato de Emergência
                    </label>
                    <input
                      type="text"
                      value={fContatoEmergenciaNome}
                      onChange={(e) => setFContatoEmergenciaNome(e.target.value)}
                      placeholder="Ex: Maria Silva (Esposa)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Telefone Emergência
                    </label>
                    <input
                      type="text"
                      value={fContatoEmergenciaTel}
                      onChange={(e) => setFContatoEmergenciaTel(e.target.value)}
                      placeholder="(12) 99999-9999"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Observações Gerais do RH
                    </label>
                    <textarea
                      rows={2}
                      value={fObservacoes}
                      onChange={(e) => setFObservacoes(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalFuncOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoFunc}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white"
                >
                  {salvandoFunc ? 'Salvando...' : 'Salvar Funcionário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL COMPLETO DE EMPRESA NA BASE UNIFICADA (RH) */}
      {modalNovaEmpRHOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Cadastro Completo de Empresa</h3>
                <p className="text-xs text-slate-300">
                  Apenas o Nome / Razão Social é obrigatório; preencha o restante conforme necessário.
                </p>
              </div>
              <button
                onClick={() => setModalNovaEmpRHOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarNovaEmpresaRH} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Razão Social / Nome Fantasia *
                  </label>
                  <input
                    type="text"
                    required
                    value={novaEmpNome}
                    onChange={(e) => setNovaEmpNome(e.target.value)}
                    placeholder="Ex: Construtora Horizonte Ltda"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    CNPJ / CPF
                  </label>
                  <input
                    type="text"
                    value={novaEmpCnpj}
                    onChange={(e) => setNovaEmpCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Inscrição Estadual / Municipal
                  </label>
                  <input
                    type="text"
                    value={novaEmpIe}
                    onChange={(e) => setNovaEmpIe(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Responsável Principal
                  </label>
                  <input
                    type="text"
                    value={novaEmpResponsavel}
                    onChange={(e) => setNovaEmpResponsavel(e.target.value)}
                    placeholder="Ex: Eng. Roberto Almeida"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={novaEmpTelefone}
                    onChange={(e) => setNovaEmpTelefone(e.target.value)}
                    placeholder="(12) 99999-9999"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    E-mail Corporativo / Financeiro
                  </label>
                  <input
                    type="email"
                    value={novaEmpEmail}
                    onChange={(e) => setNovaEmpEmail(e.target.value)}
                    placeholder="contato@empresa.com.br"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Endereço Completo
                  </label>
                  <input
                    type="text"
                    value={novaEmpEndereco}
                    onChange={(e) => setNovaEmpEndereco(e.target.value)}
                    placeholder="Rua / Av., Número, Bairro, CEP"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Cidade / UF
                  </label>
                  <input
                    type="text"
                    value={novaEmpCidade}
                    onChange={(e) => setNovaEmpCidade(e.target.value)}
                    placeholder="Ex: Guaratinguetá - SP"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Observações Internas
                  </label>
                  <textarea
                    rows={2}
                    value={novaEmpObs}
                    onChange={(e) => setNovaEmpObs(e.target.value)}
                    placeholder="Anotações de contrato, escopo ou preferências de entrega..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalNovaEmpRHOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoNovaEmpRH}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {salvandoNovaEmpRH ? 'Salvando...' : 'Cadastrar Empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL LANÇAR / EDITAR EXAME, INTEGRAÇÃO, TREINAMENTO OU DOCUMENTO */}
      {modalDocOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editDocId ? 'Editar Registro de RH' : 'Lançar Exame / Integração / Treinamento'}
                </h3>
                <p className="text-xs text-slate-300">
                  Alertas automáticos configurados para 30, 15 e 7 dias antes do vencimento.
                </p>
              </div>
              <button onClick={() => setModalDocOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarDocRH} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Funcionário *
                </label>
                <select
                  required
                  value={dFuncionarioId}
                  onChange={(e) => setDFuncionarioId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione o funcionário...</option>
                  {funcionarios.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nome} — {f.cargo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Categoria *
                  </label>
                  <select
                    value={dCategoria}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setDCategoria(cat);
                      setDTipo(SUBTIPOS_RH[cat][0]);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {CATEGORIAS_ITEM_RH.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tipo Específico *
                  </label>
                  <select
                    value={dTipo}
                    onChange={(e) => setDTipo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {(SUBTIPOS_RH[dCategoria] || []).map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Cliente / Obra / Clínica / Entidade
                  </label>
                  <input
                    type="text"
                    value={dClienteObra}
                    onChange={(e) => setDClienteObra(e.target.value)}
                    placeholder="Ex: Clube Itaguara / SENAI"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Carga Horária (se treinamento)
                  </label>
                  <input
                    type="text"
                    value={dCargaHoraria}
                    onChange={(e) => setDCargaHoraria(e.target.value)}
                    placeholder="Ex: 8h, 16h, 40h"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Data de Realização / Emissão *
                  </label>
                  <input
                    type="date"
                    required
                    value={dDataRealizacao}
                    onChange={(e) => setDDataRealizacao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Data de Vencimento / Renovação
                  </label>
                  <input
                    type="date"
                    value={dDataValidade}
                    onChange={(e) => setDDataValidade(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Complemento / Observações
                </label>
                <input
                  type="text"
                  value={dDescricao}
                  onChange={(e) => setDDescricao(e.target.value)}
                  placeholder="Ex: Apto para trabalho em altura / Certificado nº 1234"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Anexar Comprovante / ASO / Certificado (PDF)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.zip"
                  onChange={(e) => setDFile(e.target.files[0])}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-zinc-800 border border-slate-200 rounded-lg p-1.5"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalDocOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoDoc}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white"
                >
                  {salvandoDoc ? 'Salvando...' : 'Salvar Lançamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
