import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { supabase, STORAGE_BUCKET } from './supabase';
import {
  FileCheck2,
  ClipboardList,
  Plus,
  Search,
  Download,
  Upload,
  Trash2,
  Pencil,
  Mail,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  Building2,
  CalendarClock,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';

export const ORGAOS_PADRAO = [
  'SABESP',
  'Prefeitura Municipal',
  'EDP Bandeirantes',
  'CETESB',
  'GRAPROHAB',
  'DAEE',
  'Cartório de Registro de Imóveis',
  'Outros Órgãos',
];

export const TIPOS_CERTIDAO = [
  'Certidão de Viabilidade',
  'Diretriz Técnica',
  'Certidão de Uso e Ocupação do Solo',
  'Licença Prévia (LP)',
  'Licença de Instalação (LI)',
  'Licença de Operação (LO)',
  'Certificado GRAPROHAB',
  'Outorga / Manifestação',
  'Protocolo / Requerimento',
];

export const STATUS_SOLICITACAO = [
  'Solicitada / Protocolada',
  'Em Análise no Órgão',
  'Exigência / Pendência Técnica',
  'Deferida / Emitida',
  'Indeferida / Arquivada',
];

const PORTAL_URL = 'https://prec-manager.vercel.app';
const LIMITE_UPLOAD_MB = 50;

function calcularStatusValidade(dataValidadeStr) {
  if (!dataValidadeStr) {
    return {
      codigo: 'SEM_VALIDADE',
      label: 'Sem vencimento definido',
      diasRestantes: null,
      alerta60: false,
      vencida: false,
    };
  }
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const val = new Date(`${dataValidadeStr}T23:59:59`);
  const diffMs = val.getTime() - hoje.getTime();
  const dias = Math.ceil(diffMs / 86400000);

  if (dias < 0) {
    return {
      codigo: 'VENCIDA',
      label: `Vencida há ${Math.abs(dias)} dia(s)`,
      diasRestantes: dias,
      alerta60: true,
      vencida: true,
    };
  }
  if (dias <= 60) {
    return {
      codigo: 'A_VENCER',
      label: dias === 0 ? 'Vence hoje' : `Vence em ${dias} dia(s)`,
      diasRestantes: dias,
      alerta60: true,
      vencida: false,
    };
  }
  return {
    codigo: 'VIGENTE',
    label: `Vigente (${dias} dias)`,
    diasRestantes: dias,
    alerta60: false,
    vencida: false,
  };
}

function formatarDataBR(isoDate) {
  if (!isoDate) return '—';
  const partes = String(isoDate).split('-');
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return isoDate;
}

function calcularPrevisaoResposta(dataSolicitacao, prazoDias) {
  if (!dataSolicitacao || !prazoDias) return '';
  const d = new Date(`${dataSolicitacao}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + parseInt(prazoDias, 10));
  return d.toISOString().split('T')[0];
}

export default function ModuloCertidoes({
  userProfile,
  empresas = [],
  empreendimentos = [],
  notify,
  abrirDownload,
}) {
  const isAdmin = userProfile?.role === 'admin';
  const isColaborador = userProfile?.role === 'collaborator';
  const podeEditar = isAdmin;

  const [subTab, setSubTab] = useState('DOCUMENTOS'); // 'DOCUMENTOS' | 'PROTOCOLOS'
  const [certidoes, setCertidoes] = useState([]);
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [busca, setBusca] = useState('');
  const [filtroEmpId, setFiltroEmpId] = useState('TODOS');
  const [filtroOrgao, setFiltroOrgao] = useState('TODOS');
  const [filtroSituacao, setFiltroSituacao] = useState('TODOS');

  // Modal Cadastro / Edição de Certidão / Diretriz / Viabilidade
  const [modalCertOpen, setModalCertOpen] = useState(false);
  const [editCertId, setEditCertId] = useState(null);
  const [certEmpId, setCertEmpId] = useState('');
  const [certOrgao, setCertOrgao] = useState(ORGAOS_PADRAO[0]);
  const [certTipo, setCertTipo] = useState(TIPOS_CERTIDAO[0]);
  const [certProtocolo, setCertProtocolo] = useState('');
  const [certDataEmissao, setCertDataEmissao] = useState('');
  const [certDataValidade, setCertDataValidade] = useState('');
  const [certObsCliente, setCertObsCliente] = useState('');
  const [certObsInterna, setCertObsInterna] = useState('');
  const [certFile, setCertFile] = useState(null);
  const [salvandoCert, setSalvandoCert] = useState(false);

  // Modal Cadastro / Edição de Solicitação / Protocolo em Andamento
  const [modalSolOpen, setModalSolOpen] = useState(false);
  const [editSolId, setEditSolId] = useState(null);
  const [solEmpId, setSolEmpId] = useState('');
  const [solOrgao, setSolOrgao] = useState(ORGAOS_PADRAO[0]);
  const [solAssunto, setSolAssunto] = useState('');
  const [solNumeroProtocolo, setSolNumeroProtocolo] = useState('');
  const [solDataSolicitacao, setSolDataSolicitacao] = useState('');
  const [solPrazoDias, setSolPrazoDias] = useState('30');
  const [solStatus, setSolStatus] = useState(STATUS_SOLICITACAO[0]);
  const [solObsCliente, setSolObsCliente] = useState('');
  const [solObsInterna, setSolObsInterna] = useState('');
  const [solFile, setSolFile] = useState(null);
  const [salvandoSol, setSalvandoSol] = useState(false);

  const carregarModulo = useCallback(async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        const [snapCerts, snapSols] = await Promise.all([
          getDocs(collection(db, 'certidoes')),
          getDocs(collection(db, 'solicitacoes_certidoes')),
        ]);
        const listaC = snapCerts.docs.map((d) => ({ id: d.id, ...d.data() }));
        const listaS = snapSols.docs.map((d) => ({ id: d.id, ...d.data() }));
        listaC.sort((a, b) => (a.dataValidade || '9999-12-31').localeCompare(b.dataValidade || '9999-12-31'));
        listaS.sort((a, b) => (b.dataSolicitacao || '').localeCompare(a.dataSolicitacao || ''));
        setCertidoes(listaC);
        setSolicitacoes(listaS);
      } else if (
        userProfile?.role === 'collaborator' &&
        (userProfile?.todasDisciplinas === true ||
          (Array.isArray(userProfile?.disciplinasPermitidas) &&
            userProfile.disciplinasPermitidas.length > 0))
      ) {
        const [snapCertsColab, snapSolsColab] = await Promise.all([
          getDocs(collection(db, 'certidoes')),
          getDocs(collection(db, 'solicitacoes_certidoes')),
        ]);
        const listaC = snapCertsColab.docs.map((d) => ({ id: d.id, ...d.data() }));
        const listaS = snapSolsColab.docs.map((d) => ({ id: d.id, ...d.data() }));
        listaC.sort((a, b) => (a.dataValidade || '9999-12-31').localeCompare(b.dataValidade || '9999-12-31'));
        listaS.sort((a, b) => (b.dataSolicitacao || '').localeCompare(a.dataSolicitacao || ''));
        setCertidoes(listaC);
        setSolicitacoes(listaS);
      } else {
        const idsEmps = empreendimentos.map((e) => e.id);
        if (idsEmps.length === 0) {
          setCertidoes([]);
          setSolicitacoes([]);
          setLoading(false);
          return;
        }
        const listaC = [];
        const listaS = [];
        for (let i = 0; i < idsEmps.length; i += 10) {
          const lote = idsEmps.slice(i, i + 10);
          const [snapC, snapS] = await Promise.all([
            getDocs(query(collection(db, 'certidoes'), where('empreendimentoId', 'in', lote))),
            getDocs(query(collection(db, 'solicitacoes_certidoes'), where('empreendimentoId', 'in', lote))),
          ]);
          snapC.docs.forEach((d) => listaC.push({ id: d.id, ...d.data() }));
          snapS.docs.forEach((d) => listaS.push({ id: d.id, ...d.data() }));
        }
        listaC.sort((a, b) => (a.dataValidade || '9999-12-31').localeCompare(b.dataValidade || '9999-12-31'));
        listaS.sort((a, b) => (b.dataSolicitacao || '').localeCompare(a.dataSolicitacao || ''));
        setCertidoes(listaC);
        setSolicitacoes(listaS);
      }
    } catch (err) {
      console.error('Erro ao carregar módulo de certidões:', err);
      notify?.('Erro ao carregar certidões e protocolos: ' + (err.message || err.code), 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, empreendimentos, notify]);

  useEffect(() => {
    carregarModulo();
  }, [carregarModulo]);

  const alertasVencimento = useMemo(() => {
    return certidoes
      .map((c) => ({ ...c, validadeInfo: calcularStatusValidade(c.dataValidade) }))
      .filter((c) => c.validadeInfo.alerta60);
  }, [certidoes]);

  const certidoesFiltradas = useMemo(() => {
    return certidoes
      .map((c) => ({ ...c, validadeInfo: calcularStatusValidade(c.dataValidade) }))
      .filter((c) => {
        const matchEmp = filtroEmpId === 'TODOS' || c.empreendimentoId === filtroEmpId;
        const matchOrgao = filtroOrgao === 'TODOS' || c.orgao === filtroOrgao;
        const matchSit =
          filtroSituacao === 'TODOS' ||
          (filtroSituacao === 'ALERTA_60' && c.validadeInfo.alerta60) ||
          c.validadeInfo.codigo === filtroSituacao;
        const termo = busca.toLowerCase();
        const matchBusca =
          !termo ||
          (c.orgao || '').toLowerCase().includes(termo) ||
          (c.tipoDocumento || '').toLowerCase().includes(termo) ||
          (c.numeroProtocolo || '').toLowerCase().includes(termo) ||
          (c.empreendimentoNome || '').toLowerCase().includes(termo) ||
          (c.empresaNome || '').toLowerCase().includes(termo);
        return matchEmp && matchOrgao && matchSit && matchBusca;
      });
  }, [certidoes, filtroEmpId, filtroOrgao, filtroSituacao, busca]);

  const solicitacoesFiltradas = useMemo(() => {
    return solicitacoes.filter((s) => {
      const matchEmp = filtroEmpId === 'TODOS' || s.empreendimentoId === filtroEmpId;
      const matchOrgao = filtroOrgao === 'TODOS' || s.orgao === filtroOrgao;
      const matchSit = filtroSituacao === 'TODOS' || s.statusSolicitacao === filtroSituacao;
      const termo = busca.toLowerCase();
      const matchBusca =
        !termo ||
        (s.orgao || '').toLowerCase().includes(termo) ||
        (s.assunto || '').toLowerCase().includes(termo) ||
        (s.numeroProtocolo || '').toLowerCase().includes(termo) ||
        (s.empreendimentoNome || '').toLowerCase().includes(termo);
      return matchEmp && matchOrgao && matchSit && matchBusca;
    });
  }, [solicitacoes, filtroEmpId, filtroOrgao, filtroSituacao, busca]);

  /* --- Upload auxiliar no Supabase Storage --- */
  const subirArquivoStorage = async (file, empresaId, empreendimentoId, pasta) => {
    if (file.size > LIMITE_UPLOAD_MB * 1024 * 1024) {
      throw new Error(`O arquivo excede o limite de ${LIMITE_UPLOAD_MB} MB.`);
    }
    const nomeLimpo = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const caminhoStorage = `${empresaId}/${empreendimentoId}/${pasta}/${Date.now()}_${nomeLimpo}`;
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

  /* --- CRUD Certidões / Diretrizes / Viabilidades --- */
  const abrirNovaCertidao = () => {
    setEditCertId(null);
    setCertEmpId(filtroEmpId !== 'TODOS' ? filtroEmpId : empreendimentos[0]?.id || '');
    setCertOrgao(ORGAOS_PADRAO[0]);
    setCertTipo(TIPOS_CERTIDAO[0]);
    setCertProtocolo('');
    setCertDataEmissao('');
    setCertDataValidade('');
    setCertObsCliente('');
    setCertObsInterna('');
    setCertFile(null);
    setModalCertOpen(true);
  };

  const abrirEditarCertidao = (c) => {
    setEditCertId(c.id);
    setCertEmpId(c.empreendimentoId || '');
    setCertOrgao(c.orgao || ORGAOS_PADRAO[0]);
    setCertTipo(c.tipoDocumento || TIPOS_CERTIDAO[0]);
    setCertProtocolo(c.numeroProtocolo || '');
    setCertDataEmissao(c.dataEmissao || '');
    setCertDataValidade(c.dataValidade || '');
    setCertObsCliente(c.observacaoCliente || '');
    setCertObsInterna(c.observacaoInterna || '');
    setCertFile(null);
    setModalCertOpen(true);
  };

  const handleSalvarCertidao = async (e) => {
    e.preventDefault();
    if (!certEmpId) {
      notify?.('Selecione o empreendimento.', 'error');
      return;
    }
    const empObj = empreendimentos.find((item) => item.id === certEmpId);
    if (!empObj) {
      notify?.('Empreendimento não encontrado.', 'error');
      return;
    }

    setSalvandoCert(true);
    try {
      let arquivoInfo = {};
      if (certFile) {
        arquivoInfo = await subirArquivoStorage(
          certFile,
          empObj.empresaId,
          empObj.id,
          'certidoes'
        );
      }

      const payload = {
        empresaId: empObj.empresaId,
        empresaNome: empObj.empresaNome || '',
        empreendimentoId: empObj.id,
        empreendimentoNome: empObj.nomeObra || '',
        orgao: certOrgao,
        tipoDocumento: certTipo,
        numeroProtocolo: certProtocolo.trim(),
        dataEmissao: certDataEmissao,
        dataValidade: certDataValidade,
        observacaoCliente: certObsCliente.trim(),
        observacaoInterna: certObsInterna.trim(),
        atualizadoEm: serverTimestamp(),
        ...arquivoInfo,
      };

      if (editCertId) {
        await updateDoc(doc(db, 'certidoes', editCertId), payload);
        notify?.('Documento regulatório atualizado com sucesso!');
      } else {
        await addDoc(collection(db, 'certidoes'), {
          ...payload,
          criadoPorId: userProfile.id,
          criadoPorNome: userProfile.nome,
          criadoEm: serverTimestamp(),
        });
        notify?.('Certidão / Viabilidade cadastrada com sucesso!');
      }

      setModalCertOpen(false);
      await carregarModulo();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao salvar certidão: ' + (err.message || err.code), 'error');
    } finally {
      setSalvandoCert(false);
    }
  };

  const handleExcluirCertidao = async (c) => {
    if (!window.confirm(`Deseja realmente excluir "${c.tipoDocumento} - ${c.orgao}"?`)) return;
    try {
      if (c.storagePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([c.storagePath]);
      }
      await deleteDoc(doc(db, 'certidoes', c.id));
      notify?.('Registro removido com sucesso.');
      await carregarModulo();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao excluir: ' + (err.message || err.code), 'error');
    }
  };

  /* --- CRUD Solicitações / Protocolos em Andamento --- */
  const abrirNovaSolicitacao = () => {
    setEditSolId(null);
    setSolEmpId(filtroEmpId !== 'TODOS' ? filtroEmpId : empreendimentos[0]?.id || '');
    setSolOrgao(ORGAOS_PADRAO[0]);
    setSolAssunto('');
    setSolNumeroProtocolo('');
    setSolDataSolicitacao(new Date().toISOString().split('T')[0]);
    setSolPrazoDias('30');
    setSolStatus(STATUS_SOLICITACAO[0]);
    setSolObsCliente('');
    setSolObsInterna('');
    setSolFile(null);
    setModalSolOpen(true);
  };

  const abrirEditarSolicitacao = (s) => {
    setEditSolId(s.id);
    setSolEmpId(s.empreendimentoId || '');
    setSolOrgao(s.orgao || ORGAOS_PADRAO[0]);
    setSolAssunto(s.assunto || '');
    setSolNumeroProtocolo(s.numeroProtocolo || '');
    setSolDataSolicitacao(s.dataSolicitacao || '');
    setSolPrazoDias(String(s.prazoEstimadoDias || '30'));
    setSolStatus(s.statusSolicitacao || STATUS_SOLICITACAO[0]);
    setSolObsCliente(s.observacaoCliente || '');
    setSolObsInterna(s.observacaoInterna || '');
    setSolFile(null);
    setModalSolOpen(true);
  };

  const handleSalvarSolicitacao = async (e) => {
    e.preventDefault();
    if (!solEmpId) {
      notify?.('Selecione o empreendimento.', 'error');
      return;
    }
    const empObj = empreendimentos.find((item) => item.id === solEmpId);
    if (!empObj) {
      notify?.('Empreendimento não encontrado.', 'error');
      return;
    }

    setSalvandoSol(true);
    try {
      let arquivoInfo = {};
      if (solFile) {
        arquivoInfo = await subirArquivoStorage(
          solFile,
          empObj.empresaId,
          empObj.id,
          'protocolos'
        );
      }

      const dataPrevista = calcularPrevisaoResposta(solDataSolicitacao, solPrazoDias);

      const payload = {
        empresaId: empObj.empresaId,
        empresaNome: empObj.empresaNome || '',
        empreendimentoId: empObj.id,
        empreendimentoNome: empObj.nomeObra || '',
        orgao: solOrgao,
        assunto: solAssunto.trim(),
        numeroProtocolo: solNumeroProtocolo.trim(),
        dataSolicitacao: solDataSolicitacao,
        prazoEstimadoDias: parseInt(solPrazoDias || '0', 10),
        dataPrevistaResposta: dataPrevista,
        statusSolicitacao: solStatus,
        observacaoCliente: solObsCliente.trim(),
        observacaoInterna: solObsInterna.trim(),
        atualizadoEm: serverTimestamp(),
        ...arquivoInfo,
      };

      if (editSolId) {
        await updateDoc(doc(db, 'solicitacoes_certidoes', editSolId), payload);
        notify?.('Acompanhamento de protocolo atualizado!');
      } else {
        await addDoc(collection(db, 'solicitacoes_certidoes'), {
          ...payload,
          criadoPorId: userProfile.id,
          criadoPorNome: userProfile.nome,
          criadoEm: serverTimestamp(),
        });
        notify?.('Protocolo registrado com sucesso!');
      }

      setModalSolOpen(false);
      await carregarModulo();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao salvar protocolo: ' + (err.message || err.code), 'error');
    } finally {
      setSalvandoSol(false);
    }
  };

  const handleExcluirSolicitacao = async (s) => {
    if (!window.confirm(`Deseja realmente excluir o protocolo "${s.assunto} - ${s.orgao}"?`)) return;
    try {
      if (s.storagePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([s.storagePath]);
      }
      await deleteDoc(doc(db, 'solicitacoes_certidoes', s.id));
      notify?.('Protocolo excluído.');
      await carregarModulo();
    } catch (err) {
      console.error(err);
      notify?.('Erro ao excluir protocolo: ' + (err.message || err.code), 'error');
    }
  };

  /* --- Envio de Aviso de Vencimento / Status por E-mail ao Cliente --- */
  const handleNotificarClienteCertidao = async (item, tipoItem = 'CERTIDAO') => {
    try {
      const qUsers = query(
        collection(db, 'users'),
        where('empresaId', '==', item.empresaId)
      );
      const snapUsers = await getDocs(qUsers);
      const destinatarios = snapUsers.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter(
          (u) =>
            u.role !== 'admin' &&
            u.email &&
            (u.acessoTotal === true ||
              (u.empreendimentosPermitidos || []).includes(item.empreendimentoId))
        );

      if (destinatarios.length === 0) {
        notify?.('Nenhum usuário cliente ativo encontrado para este empreendimento.', 'error');
        return;
      }

      const emails = destinatarios.map((u) => u.email);
      const valInfo = tipoItem === 'CERTIDAO' ? calcularStatusValidade(item.dataValidade) : null;

      const assunto =
        tipoItem === 'CERTIDAO'
          ? `[Grupo Precision] Aviso de Certidão/Viabilidade (${item.orgao}) — ${item.empreendimentoNome}`
          : `[Grupo Precision] Atualização de Protocolo (${item.orgao}) — ${item.empreendimentoNome}`;

      const detalhes =
        tipoItem === 'CERTIDAO'
          ? [
              { rotulo: 'Empreendimento', valor: item.empreendimentoNome },
              { rotulo: 'Órgão Emissor', valor: item.orgao },
              { rotulo: 'Documento', valor: item.tipoDocumento },
              { rotulo: 'Protocolo / Processo', valor: item.numeroProtocolo || '—', mono: true },
              { rotulo: 'Validade', valor: formatarDataBR(item.dataValidade) },
              { rotulo: 'Situação', valor: valInfo?.label || 'Vigente' },
            ]
          : [
              { rotulo: 'Empreendimento', valor: item.empreendimentoNome },
              { rotulo: 'Órgão', valor: item.orgao },
              { rotulo: 'Assunto', valor: item.assunto },
              { rotulo: 'Protocolo', valor: item.numeroProtocolo || '—', mono: true },
              { rotulo: 'Status Atual', valor: item.statusSolicitacao },
              { rotulo: 'Previsão de Resposta', valor: formatarDataBR(item.dataPrevistaResposta) },
            ];

      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to: emails,
          subject: assunto,
          text: `Atualização regulatória referente ao empreendimento ${item.empreendimentoNome} (${item.orgao}). Acesse ${PORTAL_URL} para consultar.`,
          titulo:
            tipoItem === 'CERTIDAO'
              ? 'Aviso de Validade — Certidão / Viabilidade'
              : 'Andamento de Protocolo nos Órgãos',
          saudacao: 'Prezados,',
          introducao:
            tipoItem === 'CERTIDAO'
              ? 'Compartilhamos abaixo o status atualizado da documentação regulatória do seu empreendimento no portal <strong>PrecManager</strong>:'
              : 'Informamos uma atualização no acompanhamento de protocolo junto aos órgãos públicos para o seu empreendimento:',
          detalhes,
          rodapeNota:
            item.observacaoCliente ||
            'Acesse o portal PrecManager para visualizar o histórico completo e baixar os documentos anexados.',
          ctaTexto: 'Acessar Portal PrecManager',
          ctaUrl: PORTAL_URL,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || errData.error || 'Falha no disparo de e-mail.');
      }

      notify?.(`Aviso enviado por e-mail para ${emails.length} destinatário(s)!`);
    } catch (err) {
      console.error(err);
      notify?.('Erro ao notificar cliente: ' + (err.message || err.code), 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner de Alerta de Vencimento (Janela de 60 dias ou Vencidas) */}
      {alertasVencimento.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-bold text-sm">
                Atenção: {alertasVencimento.length} certidão(ões) / viabilidade(s) na janela de renovação (60 dias) ou vencida(s)
              </p>
              <p className="text-amber-900">
                {alertasVencimento
                  .slice(0, 3)
                  .map((a) => `${a.orgao} (${a.empreendimentoNome} — ${a.validadeInfo.label})`)
                  .join(' • ')}
                {alertasVencimento.length > 3 ? ` e mais ${alertasVencimento.length - 3}...` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubTab('DOCUMENTOS');
              setFiltroSituacao('ALERTA_60');
            }}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-700 hover:bg-amber-800 text-white transition shrink-0"
          >
            Filtrar Alertas ({alertasVencimento.length})
          </button>
        </div>
      )}

      {/* Cabeçalho e Abas Internas do Módulo */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#2B547E]" />
              Certidões, Diretrizes, Viabilidades & Protocolos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Controle de aprovações junto a SABESP, Prefeituras, EDP Bandeirantes, CETESB e GRAPROHAB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSubTab('DOCUMENTOS');
                setFiltroSituacao('TODOS');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                subTab === 'DOCUMENTOS'
                  ? 'bg-[#2B547E] text-white border-[#2B547E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              Diretrizes & Viabilidades ({certidoes.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setSubTab('PROTOCOLOS');
                setFiltroSituacao('TODOS');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                subTab === 'PROTOCOLOS'
                  ? 'bg-[#2B547E] text-white border-[#2B547E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Protocolos & Prazos ({solicitacoes.length})
            </button>

            {podeEditar && (
              <button
                type="button"
                onClick={subTab === 'DOCUMENTOS' ? abrirNovaCertidao : abrirNovaSolicitacao}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white transition shadow-xs"
              >
                <Plus className="w-4 h-4" />
                {subTab === 'DOCUMENTOS' ? 'Nova Certidão / Viabilidade' : 'Novo Protocolo'}
              </button>
            )}
          </div>
        </div>

        {/* Barra de Filtros */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar protocolo, órgão, obra..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            />
          </div>

          <select
            value={filtroEmpId}
            onChange={(e) => setFiltroEmpId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="TODOS">Todos os Empreendimentos</option>
            {empreendimentos.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.nomeObra} {emp.empresaNome ? `(${emp.empresaNome})` : ''}
              </option>
            ))}
          </select>

          <select
            value={filtroOrgao}
            onChange={(e) => setFiltroOrgao(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="TODOS">Todos os Órgãos</option>
            {ORGAOS_PADRAO.map((org) => (
              <option key={org} value={org}>
                {org}
              </option>
            ))}
          </select>

          {subTab === 'DOCUMENTOS' ? (
            <select
              value={filtroSituacao}
              onChange={(e) => setFiltroSituacao(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="TODOS">Todas as Situações</option>
              <option value="ALERTA_60">Alertas (Vencidas + A vencer em 60d)</option>
              <option value="VIGENTE">Vigentes (&gt; 60 dias)</option>
              <option value="A_VENCER">A Vencer (até 60 dias)</option>
              <option value="VENCIDA">Vencidas</option>
            </select>
          ) : (
            <select
              value={filtroSituacao}
              onChange={(e) => setFiltroSituacao(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="TODOS">Todos os Status</option>
              {STATUS_SOLICITACAO.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Conteúdo Principal */}
      {loading ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Carregando registros regulatórios...
        </div>
      ) : subTab === 'DOCUMENTOS' ? (
        certidoesFiltradas.length === 0 ? (
          <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
            <FileCheck2 className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              Nenhuma certidão, diretriz ou viabilidade encontrada
            </p>
            <p className="text-xs text-slate-500">
              Ajuste os filtros acima{podeEditar ? ' ou clique em "+ Nova Certidão / Viabilidade"' : ''}.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {certidoesFiltradas.map((c) => {
              const v = c.validadeInfo;
              const badgeCls =
                v.codigo === 'VENCIDA'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : v.codigo === 'A_VENCER'
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : v.codigo === 'VIGENTE'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200';

              return (
                <div
                  key={c.id}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#2D2E32] text-white">
                        {c.orgao}
                      </span>
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${badgeCls}`}>
                        {v.label}
                      </span>
                      {c.numeroProtocolo && (
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          Prot.: {c.numeroProtocolo}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{c.tipoDocumento}</h3>

                    <p className="text-xs text-slate-600">
                      Empreendimento: <strong>{c.empreendimentoNome}</strong>
                      {c.empresaNome ? ` (${c.empresaNome})` : ''} • Emissão:{' '}
                      <strong>{formatarDataBR(c.dataEmissao)}</strong> • Validade:{' '}
                      <strong>{formatarDataBR(c.dataValidade)}</strong>
                    </p>

                    {c.observacaoCliente && (
                      <p className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        {c.observacaoCliente}
                      </p>
                    )}

                    {isAdmin && c.observacaoInterna && (
                      <p className="text-[11px] text-amber-900 bg-amber-50/70 px-3 py-1 rounded border border-amber-200/80">
                        <strong>Nota Interna (Admin):</strong> {c.observacaoInterna}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {c.storageUrl && (
                      <button
                        type="button"
                        onClick={() => abrirDownload(c)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition shadow-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Baixar PDF
                      </button>
                    )}

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleNotificarClienteCertidao(c, 'CERTIDAO')}
                          title="Enviar aviso de validade/status por e-mail ao cliente"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Avisar Cliente
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirEditarCertidao(c)}
                          title="Editar"
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExcluirCertidao(c)}
                          title="Excluir"
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : solicitacoesFiltradas.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
          <ClipboardList className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">
            Nenhum protocolo em acompanhamento encontrado
          </p>
          <p className="text-xs text-slate-500">
            Ajuste os filtros acima{podeEditar ? ' ou clique em "+ Novo Protocolo"' : ''}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {solicitacoesFiltradas.map((s) => {
            const isPendencia = s.statusSolicitacao === 'Exigência / Pendência Técnica';
            const isDeferida = s.statusSolicitacao === 'Deferida / Emitida';
            const stCls = isDeferida
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : isPendencia
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-blue-50 text-blue-800 border-blue-200';

            return (
              <div
                key={s.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#2D2E32] text-white">
                      {s.orgao}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${stCls}`}>
                      {s.statusSolicitacao}
                    </span>
                    {s.numeroProtocolo && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        Prot.: {s.numeroProtocolo}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{s.assunto}</h3>

                  <p className="text-xs text-slate-600">
                    Empreendimento: <strong>{s.empreendimentoNome}</strong> • Entrada:{' '}
                    <strong>{formatarDataBR(s.dataSolicitacao)}</strong> • Prazo do Órgão:{' '}
                    <strong>{s.prazoEstimadoDias || 0} dia(s)</strong> • Previsão de Resposta:{' '}
                    <strong>{formatarDataBR(s.dataPrevistaResposta)}</strong>
                  </p>

                  {s.observacaoCliente && (
                    <p className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      {s.observacaoCliente}
                    </p>
                  )}

                  {isAdmin && s.observacaoInterna && (
                    <p className="text-[11px] text-amber-900 bg-amber-50/70 px-3 py-1 rounded border border-amber-200/80">
                      <strong>Nota Interna (Admin):</strong> {s.observacaoInterna}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {s.storageUrl && (
                    <button
                      type="button"
                      onClick={() => abrirDownload(s)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Comprovante
                    </button>
                  )}

                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNotificarClienteCertidao(s, 'PROTOCOLO')}
                        title="Notificar cliente sobre andamento do protocolo"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Avisar Cliente
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirEditarSolicitacao(s)}
                        title="Editar protocolo"
                        className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExcluirSolicitacao(s)}
                        title="Excluir protocolo"
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL CADASTRO / EDIÇÃO DE CERTIDÃO / DIRETRIZ / VIABILIDADE */}
      {isAdmin && modalCertOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editCertId ? 'Editar Certidão / Viabilidade' : 'Cadastrar Certidão / Viabilidade'}
                </h3>
                <p className="text-xs text-slate-300">
                  Documentos emitidos e controle automático de validade (alerta 60 dias).
                </p>
              </div>
              <button onClick={() => setModalCertOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarCertidao} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Empreendimento / Loteamento *
                </label>
                <select
                  required
                  value={certEmpId}
                  onChange={(e) => setCertEmpId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione o empreendimento...</option>
                  {empreendimentos.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nomeObra} — {emp.empresaNome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Órgão Emissor *
                  </label>
                  <select
                    value={certOrgao}
                    onChange={(e) => setCertOrgao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {ORGAOS_PADRAO.map((org) => (
                      <option key={org} value={org}>
                        {org}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tipo de Documento *
                  </label>
                  <select
                    value={certTipo}
                    onChange={(e) => setCertTipo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {TIPOS_CERTIDAO.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nº Protocolo / Processo
                  </label>
                  <input
                    type="text"
                    value={certProtocolo}
                    onChange={(e) => setCertProtocolo(e.target.value)}
                    placeholder="Ex: 2026/00412"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Data de Emissão
                  </label>
                  <input
                    type="date"
                    value={certDataEmissao}
                    onChange={(e) => setCertDataEmissao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Data de Validade
                  </label>
                  <input
                    type="date"
                    value={certDataValidade}
                    onChange={(e) => setCertDataValidade(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Observações Visíveis ao Cliente
                </label>
                <textarea
                  rows={2}
                  value={certObsCliente}
                  onChange={(e) => setCertObsCliente(e.target.value)}
                  placeholder="Informações de condicionantes, diretrizes ou orientações ao cliente..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nota Interna (Apenas Equipe Precision)
                </label>
                <input
                  type="text"
                  value={certObsInterna}
                  onChange={(e) => setCertObsInterna(e.target.value)}
                  placeholder="Controle interno (não aparece para o cliente)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Anexar Certidão / Diretriz (PDF)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.zip"
                  onChange={(e) => setCertFile(e.target.files[0])}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-zinc-800 border border-slate-200 rounded-lg p-1.5"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalCertOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoCert}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white"
                >
                  {salvandoCert ? 'Salvando...' : 'Salvar Documento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CADASTRO / EDIÇÃO DE SOLICITAÇÃO / PROTOCOLO */}
      {isAdmin && modalSolOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editSolId ? 'Editar Protocolo / Solicitação' : 'Registrar Protocolo no Órgão'}
                </h3>
                <p className="text-xs text-slate-300">
                  Acompanhamento de pedidos e prazos estimados de emissão.
                </p>
              </div>
              <button onClick={() => setModalSolOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarSolicitacao} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Empreendimento / Loteamento *
                </label>
                <select
                  required
                  value={solEmpId}
                  onChange={(e) => setSolEmpId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione o empreendimento...</option>
                  {empreendimentos.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nomeObra} — {emp.empresaNome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Órgão Protocolado *
                  </label>
                  <select
                    value={solOrgao}
                    onChange={(e) => setSolOrgao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {ORGAOS_PADRAO.map((org) => (
                      <option key={org} value={org}>
                        {org}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Status Atual *
                  </label>
                  <select
                    value={solStatus}
                    onChange={(e) => setSolStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {STATUS_SOLICITACAO.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Objeto / Assunto do Protocolo *
                </label>
                <input
                  type="text"
                  required
                  value={solAssunto}
                  onChange={(e) => setSolAssunto(e.target.value)}
                  placeholder="Ex: Solicitação de Diretriz de Água e Esgoto"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nº Protocolo
                  </label>
                  <input
                    type="text"
                    value={solNumeroProtocolo}
                    onChange={(e) => setSolNumeroProtocolo(e.target.value)}
                    placeholder="Ex: 19842/2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Data de Entrada *
                  </label>
                  <input
                    type="date"
                    required
                    value={solDataSolicitacao}
                    onChange={(e) => setSolDataSolicitacao(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Prazo Órgão (dias)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={solPrazoDias}
                    onChange={(e) => setSolPrazoDias(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Andamento / Observações ao Cliente
                </label>
                <textarea
                  rows={2}
                  value={solObsCliente}
                  onChange={(e) => setSolObsCliente(e.target.value)}
                  placeholder="Resumo do andamento visível para o cliente..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nota Interna (Apenas Equipe Precision)
                </label>
                <input
                  type="text"
                  value={solObsInterna}
                  onChange={(e) => setSolObsInterna(e.target.value)}
                  placeholder="Anotação interna de cobrança ou técnico responsável no órgão"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Anexar Comprovante de Protocolo (PDF)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.zip"
                  onChange={(e) => setSolFile(e.target.files[0])}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-zinc-800 border border-slate-200 rounded-lg p-1.5"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalSolOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoSol}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white"
                >
                  {salvandoSol ? 'Salvando...' : 'Salvar Protocolo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
