import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
  deleteField,
} from 'firebase/firestore';
import { auth, db, secondaryAuth } from './firebase';
import { supabase, STORAGE_BUCKET } from './supabase';
import {
  Building2,
  FolderKanban,
  FileText,
  Download,
  Upload,
  Users,
  UserPlus,
  Plus,
  LogOut,
  CheckCircle2,
  Clock,
  Mail,
  Trash2,
  ShieldCheck,
  Search,
  HardDrive,
  AlertCircle,
  Tags,
  Pencil,
  Check,
  X,
  Lock,
  Unlock,
  Archive,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Layers,
  Menu,
  Eye,
  Phone,
  MapPin,
  UserCheck,
  KeyRound,
  ArrowLeft,
  LayoutDashboard,
  FileCheck2,
} from 'lucide-react';
import ModuloCertidoes from './ModuloCertidoes';
import ModuloRH from './ModuloRH';

const PORTAL_URL = 'https://prec-manager.vercel.app';

const DISCIPLINAS_PADRAO = [
  'Geral / Implantação',
  'Terraplenagem',
  'Drenagem Pluvial',
  'Abastecimento de Água',
  'Esgotamento Sanitário',
  'Pavimentação',
  'Estrutural',
  'Elétrica / Iluminação',
  'Memoriais e Orçamentos',
  'Aprovações / Certidões',
];

/* ============================================================================
   LOGOTIPO VETORIAL OFICIAL & FAVICON — GRUPO PRECISION
============================================================================ */

const FAVICON_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" rx="40" fill="#FFFFFF"/>
  <path d="M 108 32 A 68 68 0 0 1 168 92 L 150 92 A 50 50 0 0 0 108 50 Z" fill="#7F091A" />
  <path d="M 108 34 C 108 14, 138 14, 138 34 C 138 46, 126 52, 115 48" stroke="#7F091A" stroke-width="12" stroke-linecap="round" fill="none" />
  <path d="M 168 108 A 68 68 0 0 1 108 168 L 108 150 A 50 50 0 0 0 150 108 Z" fill="#7F091A" />
  <path d="M 166 108 C 186 108, 186 138, 166 138 C 154 138, 148 126, 152 115" stroke="#7F091A" stroke-width="12" stroke-linecap="round" fill="none" />
  <path d="M 92 168 A 68 68 0 0 1 32 108 L 50 108 A 50 50 0 0 0 92 150 Z" fill="#7F091A" />
  <path d="M 92 166 C 92 186, 62 186, 62 166 C 62 154, 74 148, 85 152" stroke="#7F091A" stroke-width="12" stroke-linecap="round" fill="none" />
  <path d="M 32 92 A 68 68 0 0 1 92 32 L 92 50 A 50 50 0 0 0 50 92 Z" fill="#7F091A" />
  <path d="M 34 92 C 14 92, 14 62, 34 62 C 46 62, 52 74, 48 85" stroke="#7F091A" stroke-width="12" stroke-linecap="round" fill="none" />
  <path d="M 93 64 A 36 36 0 0 0 64 93 L 93 93 Z" fill="#383838" />
  <path d="M 107 64 A 36 36 0 0 1 136 93 L 107 93 Z" fill="#383838" />
  <path d="M 136 107 A 36 36 0 0 1 107 136 L 107 107 Z" fill="#383838" />
  <path d="M 64 107 A 36 36 0 0 0 93 136 L 93 107 Z" fill="#383838" />
  <rect x="93" y="58" width="14" height="84" fill="#FFFFFF" />
  <rect x="58" y="93" width="84" height="14" fill="#FFFFFF" />
  <circle cx="100" cy="100" r="10" fill="#7F091A" />
</svg>`;

function sincronizarIdentidadeAba() {
  if (typeof document === 'undefined') return;
  document.title = 'PrecManager | Grupo Precision';
  const encoded = 'data:image/svg+xml,' + encodeURIComponent(FAVICON_SVG);
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = encoded;
}

function GrupoPrecisionLogo({ size = 'md', showText = true, variant = 'light' }) {
  const dimensions = size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${dimensions} bg-white rounded-xl p-1.5 shadow-xs border border-stone-200 flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 200 200" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 108 32 A 68 68 0 0 1 168 92 L 150 92 A 50 50 0 0 0 108 50 Z" fill="#7F091A" />
          <path d="M 108 34 C 108 14, 138 14, 138 34 C 138 46, 126 52, 115 48" stroke="#7F091A" strokeWidth="12" strokeLinecap="round" />
          <path d="M 168 108 A 68 68 0 0 1 108 168 L 108 150 A 50 50 0 0 0 150 108 Z" fill="#7F091A" />
          <path d="M 166 108 C 186 108, 186 138, 166 138 C 154 138, 148 126, 152 115" stroke="#7F091A" strokeWidth="12" strokeLinecap="round" />
          <path d="M 92 168 A 68 68 0 0 1 32 108 L 50 108 A 50 50 0 0 0 92 150 Z" fill="#7F091A" />
          <path d="M 92 166 C 92 186, 62 186, 62 166 C 62 154, 74 148, 85 152" stroke="#7F091A" strokeWidth="12" strokeLinecap="round" />
          <path d="M 32 92 A 68 68 0 0 1 92 32 L 92 50 A 50 50 0 0 0 50 92 Z" fill="#7F091A" />
          <path d="M 34 92 C 14 92, 14 62, 34 62 C 46 62, 52 74, 48 85" stroke="#7F091A" strokeWidth="12" strokeLinecap="round" />
          <path d="M 93 64 A 36 36 0 0 0 64 93 L 93 93 Z" fill="#383838" />
          <path d="M 107 64 A 36 36 0 0 1 136 93 L 107 93 Z" fill="#383838" />
          <path d="M 136 107 A 36 36 0 0 1 107 136 L 107 107 Z" fill="#383838" />
          <path d="M 64 107 A 36 36 0 0 0 93 136 L 93 107 Z" fill="#383838" />
          <rect x="93" y="58" width="14" height="84" fill="#FFFFFF" />
          <rect x="58" y="93" width="84" height="14" fill="#FFFFFF" />
          <circle cx="100" cy="100" r="10" fill="#7F091A" />
        </svg>
      </div>

      {showText && (
        <div className="leading-none">
          <div className="flex items-baseline gap-1">
            <span className={`font-bold text-[17px] tracking-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>
              Prec<span className="text-zinc-800">Manager</span>
            </span>
          </div>
          <div className={`mt-1 flex items-center gap-1 text-[10px] font-bold tracking-[0.18em] uppercase ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            <span>GRUPO</span>
            <span className="text-zinc-800">PRECISION</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   NOTIFICAÇÕES (substitui alert) — notify('mensagem') em qualquer lugar
============================================================================ */
const toastListeners = new Set();
function notify(message, type) {
  const tipo =
    type ||
    (/erro|não foi|nao foi|selecione|informe|já existe|deve ter|nenhum|não é possível|permissão|limite/i.test(message)
      ? 'error'
      : 'success');
  const toast = { id: `${Date.now()}-${Math.random()}`, message, type: tipo };
  toastListeners.forEach((fn) => fn(toast));
}

function ToastHost() {
  const [itens, setItens] = useState([]);
  useEffect(() => {
    const ouvir = (t) => {
      setItens((p) => [...p, t]);
      setTimeout(() => setItens((p) => p.filter((i) => i.id !== t.id)), 6000);
    };
    toastListeners.add(ouvir);
    return () => toastListeners.delete(ouvir);
  }, []);

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm"
      role="status"
      aria-live="polite"
    >
      {itens.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2.5 px-4 py-3 rounded-lg shadow-lg border text-sm whitespace-pre-line ${
            t.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          )}
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => setItens((p) => p.filter((i) => i.id !== t.id))}
            aria-label="Fechar aviso"
            className="opacity-60 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
   REVISÕES: qual arquivo é a versão vigente de cada documento
============================================================================ */
const EXTENSOES_PERMITIDAS = [
  'pdf', 'dwg', 'dxf', 'dgn', 'zip', 'rar', '7z', 'xlsx', 'xls', 'csv',
  'docx', 'doc', 'kmz', 'kml', 'png', 'jpg', 'jpeg', 'txt',
];
const LIMITE_UPLOAD_MB = 50;

function validarArquivo(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!EXTENSOES_PERMITIDAS.includes(ext)) {
    return `Erro: o formato .${ext} não é aceito. Formatos permitidos: ${EXTENSOES_PERMITIDAS.join(', ')}.`;
  }
  if (file.size > LIMITE_UPLOAD_MB * 1024 * 1024) {
    return `Erro: o arquivo tem ${(file.size / 1048576).toFixed(1)} MB e o limite é ${LIMITE_UPLOAD_MB} MB. Compacte em ZIP ou divida o envio.`;
  }
  return null;
}

function tsMillis(t) {
  if (!t) return 0;
  return t.seconds ? t.seconds * 1000 : new Date(t).getTime();
}

function rankRevisao(rev) {
  const r = String(rev || '').toUpperCase();
  const n = r.match(/\d+/);
  return n ? parseInt(n[0], 10) : r.charCodeAt(r.length - 1) || 0;
}

function mascararRevisaoNumerica(valorBruto) {
  const digitos = String(valorBruto || '').replace(/\D/g, '');
  if (!digitos) return 'R00';
  const semZerosEsquerda = digitos.replace(/^0+/, '') || '0';
  const num = parseInt(semZerosEsquerda, 10);
  return 'R' + String(num).padStart(2, '0');
}

function formatarDataHoraEnvio(ts) {
  const ms = tsMillis(ts);
  if (!ms) return 'Recente';
  return new Date(ms).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Devolve o conjunto de ids que são a revisão mais recente do seu documento
function calcularVigentes(arquivos) {
  const grupos = {};
  arquivos.forEach((a) => {
    const chave = [a.empreendimentoId, a.disciplina, (a.titulo || '').trim().toLowerCase()].join('|');
    const atual = grupos[chave];
    if (
      !atual ||
      rankRevisao(a.revisao) > rankRevisao(atual.revisao) ||
      (rankRevisao(a.revisao) === rankRevisao(atual.revisao) && tsMillis(a.enviadoEm) > tsMillis(atual.enviadoEm))
    ) {
      grupos[chave] = a;
    }
  });
  return new Set(Object.values(grupos).map((a) => a.id));
}

function isNovo(arq) {
  return Date.now() - tsMillis(arq.enviadoEm) < 7 * 86400000;
}

function BadgesArquivo({ arq, vigente }) {
  return (
    <>
      {vigente ? (
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          Vigente
        </span>
      ) : (
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
          Superada
        </span>
      )}
      {isNovo(arq) && (
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#2B547E] text-white">Novo</span>
      )}
      {arq.extensao && (
        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded border border-slate-200 text-slate-500">
          {arq.extensao}
        </span>
      )}
    </>
  );
}

/* ============================================================================
   DOWNLOAD SEGURO: pede uma URL assinada (60 s) à API, que valida login,
   empresa, empreendimento e prazo. Fallback temporário para a URL antiga.
============================================================================ */
async function obterUrlDownload(arq) {
  try {
    const token = await auth.currentUser.getIdToken();
    const r = await fetch('/api/download-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ arquivoId: arq.id }),
    });
    if (r.ok) return (await r.json()).url;
    if (r.status === 403) throw new Error('Você não tem permissão para baixar este arquivo.');
  } catch (e) {
    if (e.message.startsWith('Você')) throw e;
    console.warn('API de download indisponível; usando URL pública (inseguro).', e);
  }
  return arq.storageUrl;
}

async function abrirDownload(arq) {
  try {
    const url = await obterUrlDownload(arq);
    const nomeFinal = arq.nomeArquivo || `${arq.titulo || 'arquivo'}.${(arq.extensao || 'bin').toLowerCase()}`;

    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('Falha ao baixar o conteúdo do arquivo.');
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = nomeFinal;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      return true;
    } catch (fetchErr) {
      // Fallback caso o servidor de armazenamento bloqueie leitura direta via fetch/CORS
      const linkFallback = document.createElement('a');
      linkFallback.href = url;
      linkFallback.download = nomeFinal;
      linkFallback.setAttribute('download', nomeFinal);
      document.body.appendChild(linkFallback);
      linkFallback.click();
      linkFallback.remove();
      return true;
    }
  } catch (e) {
    notify(e.message || 'Erro ao gerar o link de download.');
    return false;
  }
}

/* ============================================================================
   ADMIN · VISÃO GERAL
============================================================================ */
function Painel({ titulo, vazio, children, total }) {
  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800">{titulo}</h2>
        <span className="text-xs text-slate-400 tabular-nums">{total}</span>
      </div>
      {total === 0 ? (
        <p className="px-5 py-8 text-sm text-slate-500 text-center">{vazio}</p>
      ) : (
        <ul className="divide-y divide-slate-100">{children}</ul>
      )}
    </section>
  );
}

function VisaoGeral({ empresas, empreendimentos, arquivos, usuarios, logs, onIrPara }) {
  const agora = Date.now();
  const DIA = 86400000;
  const baixados = new Set(logs.map((l) => l.arquivoId));
  const semDownload = arquivos.filter((a) => !baixados.has(a.id) && agora - tsMillis(a.enviadoEm) > 3 * DIA);
  const downloads7d = logs.filter((l) => agora - tsMillis(l.baixadoEm) < 7 * DIA).length;
  const aVencer = usuarios
    .filter((u) => u.expiraEm && !isUsuarioExpirado(u) && tsMillis(u.expiraEm) - agora < 30 * DIA)
    .sort((a, b) => tsMillis(a.expiraEm) - tsMillis(b.expiraEm));
  const dataCurta = (t) => (tsMillis(t) ? new Date(tsMillis(t)).toLocaleDateString('pt-BR') : '—');

  const kpis = [
    { rotulo: 'Arquivos ativos', valor: arquivos.length },
    { rotulo: 'Empreendimentos', valor: empreendimentos.length },
    { rotulo: 'Downloads em 7 dias', valor: downloads7d },
    { rotulo: 'Entregas sem download (3+ dias)', valor: semDownload.length, alerta: semDownload.length > 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-slate-200 shadow-sm divide-x divide-y lg:divide-y-0 divide-slate-200">
        {kpis.map((k) => (
          <div key={k.rotulo} className="px-5 py-4">
            <p className="text-xs text-slate-500">{k.rotulo}</p>
            <p className={`mt-1 text-3xl font-semibold tabular-nums ${k.alerta ? 'text-[#7F091A]' : 'text-slate-900'}`}>
              {k.valor}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Painel
          titulo="Entregas que o cliente ainda não baixou"
          total={semDownload.length}
          vazio="Tudo o que foi publicado há mais de 3 dias já foi baixado."
        >
          {semDownload.slice(0, 6).map((a) => (
            <li key={a.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{a.titulo}</p>
                <p className="text-xs text-slate-500 truncate">
                  {a.empresaNome} · {a.revisao} · publicado em {dataCurta(a.enviadoEm)}
                </p>
              </div>
              <button onClick={() => onIrPara('arquivos')} className="text-xs font-semibold text-zinc-700 hover:text-zinc-950 hover:underline shrink-0">
                Notificar
              </button>
            </li>
          ))}
        </Painel>

        <Painel
          titulo="Acessos que vencem em 30 dias"
          total={aVencer.length}
          vazio="Nenhum acesso temporário perto de vencer."
        >
          {aVencer.slice(0, 6).map((u) => (
            <li key={u.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{u.nome}</p>
                <p className="text-xs text-slate-500 truncate">{u.empresa}</p>
              </div>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded shrink-0">
                até {dataCurta(u.expiraEm)}
              </span>
            </li>
          ))}
        </Painel>

        <Painel titulo="Últimas entregas" total={Math.min(arquivos.length, 6)} vazio="Nenhum arquivo publicado ainda.">
          {arquivos.slice(0, 6).map((a) => (
            <li key={a.id} className="px-5 py-3">
              <p className="text-sm font-medium text-slate-900 truncate">{a.titulo}</p>
              <p className="text-xs text-slate-500 truncate">
                {a.empreendimentoNome} · {a.revisao} · {dataCurta(a.enviadoEm)}
              </p>
            </li>
          ))}
        </Painel>

        <Painel titulo="Últimos downloads" total={Math.min(logs.length, 6)} vazio="Nenhum download registrado ainda.">
          {logs.slice(0, 6).map((l) => (
            <li key={l.id} className="px-5 py-3">
              <p className="text-sm font-medium text-slate-900 truncate">{l.arquivoNome}</p>
              <p className="text-xs text-slate-500 truncate">
                {l.clienteNome} · {tsMillis(l.baixadoEm) ? new Date(tsMillis(l.baixadoEm)).toLocaleString('pt-BR') : 'agora'}
              </p>
            </li>
          ))}
        </Painel>
      </div>
    </div>
  );
}

/* Helpers de Expiração */
function isUsuarioExpirado(userData) {
  if (!userData || !userData.expiraEm) return false;
  const expMillis = userData.expiraEm.seconds
    ? userData.expiraEm.seconds * 1000
    : new Date(userData.expiraEm).getTime();
  return Date.now() > expMillis;
}

function formatarDataExpiracao(expiraEm) {
  if (!expiraEm) return 'Acesso Permanente';
  const dateObj = expiraEm.seconds ? new Date(expiraEm.seconds * 1000) : new Date(expiraEm);
  return dateObj.toLocaleDateString('pt-BR');
}

function AppInner() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Estados para "Esqueci minha senha"
  const [modoRecuperarSenha, setModoRecuperarSenha] = useState(false);
  const [emailRecuperacao, setEmailRecuperacao] = useState('');
  const [enviandoReset, setEnviandoReset] = useState(false);
  const [mensagemReset, setMensagemReset] = useState('');

  useEffect(() => {
    sincronizarIdentidadeAba();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const dados = docSnap.data();
            if (dados.role !== 'admin' && isUsuarioExpirado(dados)) {
              setLoginError(
                'O prazo de validade do seu acesso expirou e os arquivos foram arquivados. Entre em contato com a Grupo Precision caso precise reativar.'
              );
              await signOut(auth);
              setUser(null);
              setUserProfile(null);
              setLoadingAuth(false);
              return;
            }
            setUser(currentUser);
            setUserProfile({ id: currentUser.uid, ...dados });
          } else {
            setLoginError('Perfil de usuário não encontrado ou encerrado no sistema.');
            await signOut(auth);
          }
        } catch (err) {
          console.error(err);
          setLoginError('Erro ao validar permissões de acesso.');
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setLoginError('E-mail ou senha inválidos. Verifique os dados e tente novamente.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleRecuperarSenha = async (e) => {
    e.preventDefault();
    setLoginError('');
    setMensagemReset('');
    if (!emailRecuperacao.trim()) {
      setLoginError('Informe seu e-mail cadastrado.');
      return;
    }

    setEnviandoReset(true);
    try {
      await sendPasswordResetEmail(auth, emailRecuperacao.trim());
      setMensagemReset(
        'Enviamos um link de redefinição de senha para o seu e-mail. Verifique sua caixa de entrada e a pasta de spam.'
      );
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setLoginError('Nenhuma conta encontrada com este e-mail.');
      } else if (err.code === 'auth/invalid-email') {
        setLoginError('Formato de e-mail inválido.');
      } else {
        setLoginError('Não foi possível enviar o e-mail de recuperação. Tente novamente.');
      }
    } finally {
      setEnviandoReset(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#27272A] hover:bg-zinc-700 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-300 tracking-wide">Carregando PrecManager...</p>
        </div>
      </div>
    );
  }

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-[#F6F6F5] px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-zinc-200/70 overflow-hidden border border-stone-200">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#7F091A] via-[#9E1428] to-[#383838]" />
          <div className="bg-white px-8 pt-8 pb-6 text-center border-b border-stone-100 flex flex-col items-center">
            <GrupoPrecisionLogo size="lg" showText={false} />
            <div className="mt-3.5 tracking-[0.22em] text-[11px] font-extrabold uppercase">
              <span className="text-zinc-600">GRUPO </span>
              <span className="text-zinc-800">PRECISION</span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 tracking-tight mt-1.5">
              Prec<span className="text-zinc-800">Manager</span>
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Portal de Gestão e Entrega de Projetos de Engenharia
            </p>
          </div>

          {modoRecuperarSenha ? (
            <form onSubmit={handleRecuperarSenha} className="p-8 space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Redefinir Senha</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Digite o e-mail cadastrado para receber o link de criação de uma nova senha.
                </p>
              </div>

              {loginError && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {mensagemReset && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{mensagemReset}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  E-mail Cadastrado
                </label>
                <input
                  type="email"
                  required
                  value={emailRecuperacao}
                  onChange={(e) => setEmailRecuperacao(e.target.value)}
                  placeholder="usuario@empresa.com.br"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={enviandoReset}
                className="w-full py-2.5 px-4 bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white font-semibold rounded-lg text-sm transition shadow-sm"
              >
                {enviandoReset ? 'Enviando link...' : 'Enviar Link de Redefinição'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoRecuperarSenha(false);
                  setLoginError('');
                  setMensagemReset('');
                }}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-zinc-950 transition pt-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar para o Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="p-8 space-y-5">
              {loginError && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  E-mail de Acesso
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@empresa.com.br"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700 focus:border-transparent"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Senha
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailRecuperacao(email);
                      setLoginError('');
                      setMensagemReset('');
                      setModoRecuperarSenha(true);
                    }}
                    className="text-xs font-semibold text-zinc-700 hover:text-zinc-950 hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-2.5 px-4 bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white font-semibold rounded-lg text-sm transition shadow-sm"
              >
                {loggingIn ? 'Autenticando...' : 'Acessar Plataforma'}
              </button>

              <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Grupo Precision • Entrega Técnica Rastreada</span>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return userProfile.role === 'admin' || userProfile.role === 'hr' ? (
    <AdminDashboard userProfile={userProfile} onLogout={handleLogout} />
  ) : (
    <ClientDashboard userProfile={userProfile} onLogout={handleLogout} />
  );
}

/* ============================================================================
   PAINEL ADMINISTRATIVO (GRUPO PRECISION)
============================================================================ */
function AdminDashboard({ userProfile, onLogout }) {
  const isRHOnly = userProfile?.role === 'hr';
  const [activeTab, setActiveTab] = useState(isRHOnly ? 'rh' : 'visao');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [empresas, setEmpresas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [empreendimentos, setEmpreendimentos] = useState([]);
  const [arquivos, setArquivos] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [logs, setLogs] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cadastro Completo de Empresa (Novo / Edição)
  const [formEmpresaOpen, setFormEmpresaOpen] = useState(false);
  const [editEmpresaId, setEditEmpresaId] = useState(null);
  const [empCadastroNome, setEmpCadastroNome] = useState('');
  const [empCadastroCnpj, setEmpCadastroCnpj] = useState('');
  const [empCadastroIe, setEmpCadastroIe] = useState('');
  const [empCadastroResponsavel, setEmpCadastroResponsavel] = useState('');
  const [empCadastroEmail, setEmpCadastroEmail] = useState('');
  const [empCadastroTelefone, setEmpCadastroTelefone] = useState('');
  const [empCadastroEndereco, setEmpCadastroEndereco] = useState('');
  const [empCadastroCidade, setEmpCadastroCidade] = useState('');
  const [empCadastroObs, setEmpCadastroObs] = useState('');
  const [salvandoEmpresa, setSalvandoEmpresa] = useState(false);
  const [buscaEmpresas, setBuscaEmpresas] = useState('');
  const [fichaEmpresaModal, setFichaEmpresaModal] = useState(null);

  // Novo Usuário + Permissões + Prazo
  const [userEmpresaId, setUserEmpresaId] = useState('');
  const [userNome, setUserNome] = useState('');
  const [userCargo, setUserCargo] = useState('');
  const [userRole, setUserRole] = useState('client');
  const [userEmail, setUserEmail] = useState('');
  const [userSenha, setUserSenha] = useState('');
  const [userAcessoTotal, setUserAcessoTotal] = useState(true);
  const [userEmpsPermitidos, setUserEmpsPermitidos] = useState([]);
  const [userTodasDisciplinas, setUserTodasDisciplinas] = useState(false);
  const [userDisciplinasPermitidas, setUserDisciplinasPermitidas] = useState([]);
  const [userPrazoDias, setUserPrazoDias] = useState('PERMANENTE');
  const [userDataCustom, setUserDataCustom] = useState('');
  const [salvandoUser, setSalvandoUser] = useState(false);

  // Modal Edição de Permissões, Empresa, Perfil & Prazo
  const [editUserModal, setEditUserModal] = useState(null);
  const [editUserEmpresaId, setEditUserEmpresaId] = useState('');
  const [editManterProjetosVigentes, setEditManterProjetosVigentes] = useState('MANTER');
  const [editUserRole, setEditUserRole] = useState('client');
  const [editAcessoTotal, setEditAcessoTotal] = useState(true);
  const [editEmpsPermitidos, setEditEmpsPermitidos] = useState([]);
  const [editTodasDisciplinas, setEditTodasDisciplinas] = useState(false);
  const [editDisciplinasPermitidas, setEditDisciplinasPermitidas] = useState([]);
  const [editPrazoModo, setEditPrazoModo] = useState('MANTER');
  const [editDataCustom, setEditDataCustom] = useState('');
  const [salvandoPermissoes, setSalvandoPermissoes] = useState(false);
  const [enviandoLinkResetModal, setEnviandoLinkResetModal] = useState(false);

  // Gestão de Empreendimentos (Tabela Pesquisável + Modal Cadastro/Edição + Dossiê)
  const [formEmpOpen, setFormEmpOpen] = useState(false);
  const [editEmpId, setEditEmpId] = useState(null);
  const [empEmpresaId, setEmpEmpresaId] = useState('');
  const [empNome, setEmpNome] = useState('');
  const [empLocal, setEmpLocal] = useState('');
  const [empStatus, setEmpStatus] = useState('Em Andamento');
  const [salvandoEmp, setSalvandoEmp] = useState(false);
  const [buscaEmpreendimentos, setBuscaEmpreendimentos] = useState('');
  const [filtroStatusEmp, setFiltroStatusEmp] = useState('');
  const [dossieEmpModal, setDossieEmpModal] = useState(null);
  const [filtroDiscDossie, setFiltroDiscDossie] = useState('TODAS');
  const [usuarioParaVincularDossie, setUsuarioParaVincularDossie] = useState('');
  const [buscaUsuarioDossie, setBuscaUsuarioDossie] = useState('');
  const [empresaSelecionadaDossie, setEmpresaSelecionadaDossie] = useState(null);
  const [vinculandoUsuarioDossie, setVinculandoUsuarioDossie] = useState(false);

  // Upload Arquivo
  const [upEmpId, setUpEmpId] = useState('');
  const [upTitulo, setUpTitulo] = useState('');
  const [upDisciplina, setUpDisciplina] = useState('');
  const [upRevisao, setUpRevisao] = useState('R00');
  const [upFile, setUpFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Gestão de Disciplinas
  const [novaDisciplinaNome, setNovaDisciplinaNome] = useState('');
  const [salvandoDisc, setSalvandoDisc] = useState(false);
  const [editandoDiscId, setEditandoDiscId] = useState(null);
  const [editandoDiscNome, setEditandoDiscNome] = useState('');

  // Filtros
  const [filtroEmpresa, setFiltroEmpresa] = useState('');
  const [buscaHistorico, setBuscaHistorico] = useState('');
  const [buscaLogs, setBuscaLogs] = useState('');
  const [agruparLogsPor, setAgruparLogsPor] = useState('NENHUM');
  const [gruposLogsExpandidos, setGruposLogsExpandidos] = useState({});

  /* --- Limpeza Automática Silenciosa em Segundo Plano --- */
  const executarLimpezaAutomaticaSilenciosa = async (listaUsers, listaArqs, listaHist) => {
    const expirados = listaUsers.filter((u) => isUsuarioExpirado(u));
    if (expirados.length === 0) return false;

    try {
      const idsExpirados = expirados.map((u) => u.id);

      for (const uExp of expirados) {
        const outrosAtivosNaEmpresa = listaUsers.filter(
          (u) => u.empresaId === uExp.empresaId && !idsExpirados.includes(u.id)
        );

        if (outrosAtivosNaEmpresa.length === 0) {
          const arqsDaEmpresa = listaArqs.filter((a) => a.empresaId === uExp.empresaId);
          for (const arq of arqsDaEmpresa) {
            if (arq.storagePath) {
              await supabase.storage.from(STORAGE_BUCKET).remove([arq.storagePath]);
            }
            await deleteDoc(doc(db, 'arquivos', arq.id));

            const histMatch = listaHist.find((h) => h.arquivoIdOriginal === arq.id);
            if (histMatch) {
              await updateDoc(doc(db, 'historico_entregas', histMatch.id), {
                statusArquivo: 'Expirado (Limpeza Automática)',
                expurgadoEm: serverTimestamp(),
              });
            }
          }
        }

        await deleteDoc(doc(db, 'users', uExp.id));
      }
      return true;
    } catch (err) {
      console.error('Erro na limpeza automática:', err);
      return false;
    }
  };

  const carregarDados = useCallback(async () => {
    setLoading(true);
    try {
      const ler = async (nome, q) =>
        (await getDocs(q || collection(db, nome))).docs.map((d) => ({ id: d.id, ...d.data() }));
      const porNome = (campo) => (a, b) => (a[campo] || '').localeCompare(b[campo] || '', 'pt-BR');
      const porData = (campo) => (a, b) => (b[campo]?.seconds || 0) - (a[campo]?.seconds || 0);
      if (isRHOnly) {
        const [listaEmpresasRH, listaEmpsRH] = await Promise.all([
          ler('empresas'),
          ler('empreendimentos'),
        ]);
        setEmpresas(listaEmpresasRH.sort(porNome('nome')));
        setEmpreendimentos(listaEmpsRH.sort(porNome('nomeObra')));
      } else {
        const carregarTudo = () =>
          Promise.all([
            ler('empresas'),
            ler('users', query(collection(db, 'users'), where('role', 'in', ['client', 'collaborator', 'hr']))),
            ler('empreendimentos'),
            ler('arquivos'),
            ler('historico_entregas'),
            ler('disciplinas'),
            ler('logs_download'),
          ]);

        let [listaEmpresas, listaUsers, listaEmps, listaArqs, listaHist, listaDiscs, listaLogs] =
          await carregarTudo();

        const houveLimpeza = await executarLimpezaAutomaticaSilenciosa(listaUsers, listaArqs, listaHist);
        if (houveLimpeza) {
          [listaEmpresas, listaUsers, listaEmps, listaArqs, listaHist, listaDiscs, listaLogs] =
            await carregarTudo();
        }

        // Migração: apaga senhas provisórias que versões anteriores gravaram em texto puro
        listaUsers
          .filter((u) => u.senhaProvisoria)
          .forEach((u) =>
            updateDoc(doc(db, 'users', u.id), { senhaProvisoria: deleteField() }).catch(console.error)
          );

        if (listaDiscs.length === 0) {
          listaDiscs = await Promise.all(
            DISCIPLINAS_PADRAO.map(async (nome) => {
              const ref = await addDoc(collection(db, 'disciplinas'), { nome, criadoEm: serverTimestamp() });
              return { id: ref.id, nome };
            })
          );
        }

        setEmpresas(listaEmpresas.sort(porNome('nome')));
        setUsuarios(listaUsers.sort(porNome('nome')));
        setEmpreendimentos(listaEmps.sort(porNome('nomeObra')));
        setArquivos(listaArqs.sort(porData('enviadoEm')));
        setHistorico(listaHist.sort(porData('dataPublicacao')));
        setLogs(listaLogs.sort(porData('baixadoEm')));
        listaDiscs.sort(porNome('nome'));
        setDisciplinas(listaDiscs);
        setUpDisciplina((atual) => atual || listaDiscs[0]?.nome || '');
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      notify('Erro ao carregar os dados. Verifique a conexão e recarregue a página.');
    } finally {
      setLoading(false);
    }
  }, [isRHOnly]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const calcularTimestampExpiracao = (modo, dataCustom) => {
    if (modo === 'PERMANENTE') return null;
    if (modo === 'CUSTOM') {
      if (!dataCustom) return null;
      const d = new Date(`${dataCustom}T23:59:59`);
      return Timestamp.fromDate(d);
    }
    const dias = parseInt(modo, 10);
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return Timestamp.fromDate(d);
  };

  /* --- Helper Central de Envio Automático via SMTP (/api/send-email) --- */
  const enviarEmailServidor = async (payload) => {
    const token = await auth.currentUser.getIdToken();
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || data.error || 'Erro ao enviar e-mail pelo servidor.');
    }
    return data;
  };

  const dispararEmailCredenciaisAutomatico = async ({
    nomeUsuario,
    emailUsuario,
    senhaUsuario,
    nomeEmpresa,
    textoValidade,
    escopoProjetos,
  }) => {
    const assunto = `[Grupo Precision] Credenciais de Acesso ao Portal PrecManager — ${nomeEmpresa}`;
    const linhaSenhaTexto = senhaUsuario
      ? `• Senha de Acesso: ${senhaUsuario}\n`
      : `• Senha: Utilize a senha cadastrada (ou clique em "Esqueci minha senha" na tela de login)\n`;

    const textoPlano =
      `Olá, ${nomeUsuario}!\n\n` +
      `Seu acesso ao portal técnico PrecManager da Grupo Precision foi liberado.\n\n` +
      `DADOS DE ACESSO:\n` +
      `• Portal: ${PORTAL_URL}\n` +
      `• Empresa: ${nomeEmpresa}\n` +
      `• Login (E-mail): ${emailUsuario}\n` +
      linhaSenhaTexto +
      `• Escopo Liberado: ${escopoProjetos}\n` +
      `• Validade do Acesso: ${textoValidade}\n\n` +
      `Atenciosamente,\nEquipe Técnica - Grupo Precision`;

    const detalhes = [
      { rotulo: 'Portal de Acesso', valor: PORTAL_URL, mono: true },
      { rotulo: 'Empresa', valor: nomeEmpresa },
      { rotulo: 'Login (E-mail)', valor: emailUsuario, mono: true },
      {
        rotulo: 'Senha de Acesso',
        valor: senhaUsuario || 'Mesma senha definida no cadastro (ou use "Esqueci minha senha")',
        mono: Boolean(senhaUsuario),
      },
      { rotulo: 'Escopo Liberado', valor: escopoProjetos },
      { rotulo: 'Validade do Acesso', valor: textoValidade },
    ];

    await enviarEmailServidor({
      to: emailUsuario,
      subject: assunto,
      text: textoPlano,
      titulo: 'Credenciais de Acesso ao Portal',
      saudacao: `Olá, <strong>${nomeUsuario}</strong>!`,
      introducao:
        'Seu acesso ao portal técnico <strong>PrecManager</strong> da Grupo Precision foi configurado. Confira abaixo os seus dados de entrada:',
      detalhes,
      rodapeNota:
        'Por segurança, recomendamos salvar uma cópia local dos arquivos técnicos baixados. Caso deseje alterar sua senha, utilize a opção "Esqueci minha senha" na tela de login.',
      ctaTexto: 'Acessar Portal PrecManager',
      ctaUrl: PORTAL_URL,
    });
  };

  /* --- Handlers Cadastro Completo de Empresas --- */
  const abrirNovoCadastroEmpresa = () => {
    setEditEmpresaId(null);
    setEmpCadastroNome('');
    setEmpCadastroCnpj('');
    setEmpCadastroIe('');
    setEmpCadastroResponsavel('');
    setEmpCadastroEmail('');
    setEmpCadastroTelefone('');
    setEmpCadastroEndereco('');
    setEmpCadastroCidade('');
    setEmpCadastroObs('');
    setFormEmpresaOpen(true);
  };

  const abrirEdicaoEmpresa = (emp) => {
    setEditEmpresaId(emp.id);
    setEmpCadastroNome(emp.nome || '');
    setEmpCadastroCnpj(emp.cnpj || '');
    setEmpCadastroIe(emp.inscricaoEstadual || '');
    setEmpCadastroResponsavel(emp.responsavel || '');
    setEmpCadastroEmail(emp.email || '');
    setEmpCadastroTelefone(emp.telefone || '');
    setEmpCadastroEndereco(emp.endereco || '');
    setEmpCadastroCidade(emp.cidade || '');
    setEmpCadastroObs(emp.observacoes || '');
    setFormEmpresaOpen(true);
  };

  const handleSalvarEmpresa = async (e) => {
    e.preventDefault();
    if (!empCadastroNome.trim()) {
      notify('Informe pelo menos o Nome / Razão Social da empresa.');
      return;
    }
    setSalvandoEmpresa(true);
    try {
      const dadosEmpresa = {
        nome: empCadastroNome.trim(),
        cnpj: empCadastroCnpj.trim(),
        inscricaoEstadual: empCadastroIe.trim(),
        responsavel: empCadastroResponsavel.trim(),
        email: empCadastroEmail.trim(),
        telefone: empCadastroTelefone.trim(),
        endereco: empCadastroEndereco.trim(),
        cidade: empCadastroCidade.trim(),
        observacoes: empCadastroObs.trim(),
      };

      if (editEmpresaId) {
        await updateDoc(doc(db, 'empresas', editEmpresaId), {
          ...dadosEmpresa,
          atualizadoEm: serverTimestamp(),
        });
        notify('Dados da empresa atualizados com sucesso!');
      } else {
        await addDoc(collection(db, 'empresas'), {
          ...dadosEmpresa,
          criadoEm: serverTimestamp(),
        });
        notify('Empresa cadastrada com sucesso!');
      }

      setFormEmpresaOpen(false);
      setEditEmpresaId(null);
      await carregarDados();
    } catch (err) {
      console.error('Erro Firestore empresas:', err);
      notify(
        'Não foi possível salvar a empresa no banco de dados.\n\n' +
          'Detalhe técnico: ' +
          (err.message || err.code)
      );
    } finally {
      setSalvandoEmpresa(false);
    }
  };

  const handleExcluirEmpresa = async (emp) => {
    const obrasVinculadas = empreendimentos.filter((o) => o.empresaId === emp.id).length;
    const usersVinculados = usuarios.filter((u) => u.empresaId === emp.id).length;

    if (obrasVinculadas > 0 || usersVinculados > 0) {
      notify(
        `Não é possível excluir "${emp.nome}" enquanto houver ${obrasVinculadas} empreendimento(s) e ${usersVinculados} usuário(s) vinculados a ela.`
      );
      return;
    }

    if (!window.confirm(`Deseja realmente excluir o cadastro de "${emp.nome}"?`)) return;

    try {
      await deleteDoc(doc(db, 'empresas', emp.id));
      await carregarDados();
    } catch (err) {
      console.error(err);
      notify('Erro ao excluir empresa: ' + err.message);
    }
  };

  /* --- Handlers Usuários --- */
  const toggleEmpPermitidoNovo = (empId) => {
    setUserEmpsPermitidos((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleCriarUsuario = async (e) => {
    e.preventDefault();
    if (!userEmpresaId) {
      notify('Selecione a empresa à qual este usuário pertence.');
      return;
    }
    if (userSenha.length < 6) {
      notify('A senha provisória deve ter no mínimo 6 caracteres.');
      return;
    }
    const temDiscGlobalNovo =
      userRole === 'collaborator' && (userTodasDisciplinas || userDisciplinasPermitidas.length > 0);
    if (!userAcessoTotal && userEmpsPermitidos.length === 0 && !temDiscGlobalNovo) {
      notify('Selecione pelo menos um empreendimento permitido, marque uma disciplina global ou ative "Acesso Total".');
      return;
    }
    if (userPrazoDias === 'CUSTOM' && !userDataCustom) {
      notify('Informe a data limite de expiração.');
      return;
    }

    setSalvandoUser(true);
    try {
      const empresaObj = empresas.find((emp) => emp.id === userEmpresaId);
      const expiraEmTimestamp = calcularTimestampExpiracao(userPrazoDias, userDataCustom);

      let targetUid = null;
      const emailLimpo = userEmail.trim();

      try {
        const cred = await createUserWithEmailAndPassword(
          secondaryAuth,
          emailLimpo,
          userSenha
        );
        targetUid = cred.user.uid;
        await signOut(secondaryAuth);
      } catch (authErr) {
        if (authErr.code === 'auth/email-already-in-use') {
          // 1. Tenta via API do servidor (se configurada) recriar/atualizar o usuário no Firebase Auth
          try {
            const adminToken = await auth.currentUser.getIdToken();
            const apiRes = await fetch('/api/manage-user', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${adminToken}`,
              },
              body: JSON.stringify({
                action: 'ensure-auth-user',
                email: emailLimpo,
                password: userSenha,
                displayName: userNome.trim(),
              }),
            });
            if (apiRes.ok) {
              const apiData = await apiRes.json();
              targetUid = apiData.uid;
            }
          } catch (apiErr) {
            console.warn('API manage-user indisponível, tentando reativação direta:', apiErr);
          }

          // 2. Fallback client-side: tenta autenticar no secondaryAuth caso a senha informada seja a mesma do cadastro anterior
          if (!targetUid) {
            try {
              const existingCred = await signInWithEmailAndPassword(
                secondaryAuth,
                emailLimpo,
                userSenha
              );
              targetUid = existingCred.user.uid;
              await signOut(secondaryAuth);
            } catch (signInErr) {
              throw new Error(
                'Este e-mail já possui um login ativo no Firebase Authentication de um cadastro anterior com outra senha. ' +
                  'Para recriá-lo sem configurar o Firebase Admin na Vercel, digite a mesma senha usada anteriormente (e depois envie o link de redefinição) ou exclua o e-mail na aba Authentication do Console do Firebase.'
              );
            }
          }
        } else {
          throw authErr;
        }
      }

      const todasDiscsNovo = userRole === 'collaborator' && userTodasDisciplinas;
      const discsLimpa =
        userRole === 'collaborator' && !todasDiscsNovo ? userDisciplinasPermitidas : [];
      await setDoc(doc(db, 'users', targetUid), {
        nome: userNome.trim(),
        cargo: userCargo.trim(),
        empresaId: userEmpresaId,
        empresa: empresaObj ? empresaObj.nome : '',
        email: emailLimpo,
        role: userRole,
        acessoTotal: userAcessoTotal,
        empreendimentosPermitidos: userEmpsPermitidos,
        todasDisciplinas: todasDiscsNovo,
        disciplinasPermitidas: discsLimpa,
        expiraEm: expiraEmTimestamp,
        criadoEm: serverTimestamp(),
      });

      const textoValidade = expiraEmTimestamp
        ? `Válido até ${formatarDataExpiracao(expiraEmTimestamp)}`
        : 'Acesso Permanente';

      const listaNomesExtras = userEmpsPermitidos
        .map((id) => {
          const o = empreendimentos.find((item) => item.id === id);
          if (!o) return null;
          return o.empresaId !== userEmpresaId ? `${o.nomeObra} (${o.empresaNome})` : o.nomeObra;
        })
        .filter(Boolean);

      const nomesObrasPermitidas = userAcessoTotal
        ? listaNomesExtras.length > 0
          ? `Todos os empreendimentos de ${empresaObj?.nome || 'sua empresa'} + Projetos externos: ${listaNomesExtras.join(', ')}`
          : 'Todos os empreendimentos da empresa'
        : listaNomesExtras.join(', ');

      try {
        await dispararEmailCredenciaisAutomatico({
          nomeUsuario: userNome.trim(),
          emailUsuario: userEmail.trim(),
          senhaUsuario: userSenha,
          nomeEmpresa: empresaObj ? empresaObj.nome : '',
          textoValidade,
          escopoProjetos: nomesObrasPermitidas,
        });
        notify(`Usuário cadastrado e credenciais enviadas automaticamente para ${userEmail.trim()}!`);
      } catch (mailErr) {
        console.error(mailErr);
        notify(`Usuário cadastrado, mas houve falha no envio automático do e-mail: ${mailErr.message}`);
      }

      setUserNome('');
      setUserCargo('');
      setUserRole('client');
      setUserEmail('');
      setUserSenha('');
      setUserAcessoTotal(true);
      setUserEmpsPermitidos([]);
      setUserTodasDisciplinas(false);
      setUserDisciplinasPermitidas([]);
      setUserPrazoDias('PERMANENTE');
      setUserDataCustom('');
      carregarDados();
    } catch (err) {
      console.error(err);
      notify('Erro ao criar usuário: ' + (err.message || 'Verifique se o e-mail já está em uso.'));
    } finally {
      setSalvandoUser(false);
    }
  };

  const handleReenviarAcessoUsuario = async (u) => {
    const textoValidade = u.expiraEm
      ? `Válido até ${formatarDataExpiracao(u.expiraEm)}`
      : 'Acesso Permanente';

    const escopoProjetos =
      u.acessoTotal !== false
        ? 'Todos os empreendimentos da empresa'
        : (u.empreendimentosPermitidos || [])
            .map((id) => empreendimentos.find((o) => o.id === id)?.nomeObra)
            .filter(Boolean)
            .join(', ') || 'Projetos vinculados';

    try {
      await dispararEmailCredenciaisAutomatico({
        nomeUsuario: u.nome,
        emailUsuario: u.email,
        senhaUsuario: null,
        nomeEmpresa: u.empresa,
        textoValidade,
        escopoProjetos,
      });
      notify(`E-mail de acesso enviado automaticamente para ${u.email}!`);
    } catch (err) {
      console.error(err);
      notify(`Erro ao enviar e-mail para ${u.email}: ${err.message}`);
    }
  };

  const abrirEditorPermissoes = (u) => {
    setEditUserModal(u);
    setEditUserEmpresaId(u.empresaId || '');
    setEditManterProjetosVigentes('MANTER');
    setEditUserRole(['collaborator', 'hr'].includes(u.role) ? u.role : 'client');
    setEditAcessoTotal(u.acessoTotal !== false);
    setEditEmpsPermitidos(u.empreendimentosPermitidos || []);
    setEditTodasDisciplinas(Boolean(u.todasDisciplinas));
    setEditDisciplinasPermitidas(Array.isArray(u.disciplinasPermitidas) ? u.disciplinasPermitidas : []);
    setEditPrazoModo('MANTER');
    setEditDataCustom('');
  };

  const toggleEmpPermitidoEdicao = (empId) => {
    setEditEmpsPermitidos((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleSalvarPermissoes = async () => {
    if (!editUserModal) return;
    if (!editUserEmpresaId) {
      notify('Selecione a empresa vinculada ao usuário.');
      return;
    }

    const empresaMudou = editUserEmpresaId !== editUserModal.empresaId;
    const novaEmpresaObj = empresas.find((e) => e.id === editUserEmpresaId);

    // Calcula a lista final de empreendimentos permitidos considerando o remanejamento de empresa
    let listaFinalEmps = Array.isArray(editEmpsPermitidos) ? [...editEmpsPermitidos] : [];

    if (empresaMudou) {
      if (editManterProjetosVigentes === 'EXPIRAR') {
        // Expira todos os projetos da empresa anterior, mantendo apenas eventuais projetos marcados da nova empresa
        listaFinalEmps = listaFinalEmps.filter((empId) => {
          const obra = empreendimentos.find((o) => o.id === empId);
          return obra && obra.empresaId === editUserEmpresaId;
        });
      } else {
        // Manter acessos vigentes: se antes tinha acessoTotal na empresa antiga, preserva explicitamente os projetos vigentes dela
        if (editUserModal.acessoTotal !== false && editUserModal.empresaId) {
          const obrasAntigas = empreendimentos
            .filter((o) => o.empresaId === editUserModal.empresaId)
            .map((o) => o.id);
          listaFinalEmps = [...new Set([...listaFinalEmps, ...obrasAntigas])];
        }
      }
    }

    const temDiscGlobalEdit =
      editUserRole === 'collaborator' && (editTodasDisciplinas || editDisciplinasPermitidas.length > 0);
    if (!editAcessoTotal && listaFinalEmps.length === 0 && !temDiscGlobalEdit) {
      notify('Selecione ao menos um empreendimento, marque uma disciplina global ou ative o Acesso Total.');
      return;
    }

    setSalvandoPermissoes(true);
    try {
      const payload = {
        empresaId: editUserEmpresaId,
        empresa: novaEmpresaObj ? novaEmpresaObj.nome : editUserModal.empresa || '',
        role: editUserRole,
        acessoTotal: editAcessoTotal,
        empreendimentosPermitidos: listaFinalEmps,
        todasDisciplinas: editUserRole === 'collaborator' && editTodasDisciplinas,
        disciplinasPermitidas:
          editUserRole === 'collaborator' && !editTodasDisciplinas ? editDisciplinasPermitidas : [],
      };
      if (editPrazoModo !== 'MANTER') {
        payload.expiraEm = calcularTimestampExpiracao(editPrazoModo, editDataCustom);
      }
      await updateDoc(doc(db, 'users', editUserModal.id), payload);
      setEditUserModal(null);
      await carregarDados();
      notify(
        empresaMudou
          ? `Usuário remanejado para "${novaEmpresaObj?.nome}" (${
              editManterProjetosVigentes === 'EXPIRAR'
                ? 'acessos anteriores expirados'
                : 'projetos vigentes mantidos'
            }).`
          : 'Permissões do usuário atualizadas com sucesso!'
      );
    } catch (err) {
      console.error(err);
      notify('Erro ao atualizar permissões: ' + (err.message || err.code));
    } finally {
      setSalvandoPermissoes(false);
    }
  };

  const handleExcluirUsuario = async (u) => {
    if (!u || !u.id) return;
    if (
      !window.confirm(
        `Deseja realmente excluir o usuário "${u.nome}" (${u.email}) da empresa "${u.empresa}"?\n\nO perfil de acesso no portal será removido imediatamente.`
      )
    ) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', u.id));

      // Tenta remover também do Firebase Authentication via servidor (se configurado) para liberar o e-mail imediatamente
      try {
        const adminToken = await auth.currentUser.getIdToken();
        await fetch('/api/manage-user', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            action: 'delete-auth-user',
            uid: u.id,
            email: u.email,
          }),
        });
      } catch (e) {
        console.warn('Exclusão no Auth via servidor não configurada:', e);
      }

      if (editUserModal?.id === u.id) {
        setEditUserModal(null);
      }
      await carregarDados();
      notify(`Usuário "${u.nome}" excluído com sucesso.`);
    } catch (err) {
      console.error('Erro ao excluir usuário:', err);
      notify('Erro ao excluir usuário: ' + (err.message || err.code));
    }
  };

  const handleDispararResetOficialModal = async () => {
    if (!editUserModal?.email) return;
    setEnviandoLinkResetModal(true);
    try {
      await sendPasswordResetEmail(auth, editUserModal.email);
      notify(
        `Link oficial de redefinição de senha enviado para ${editUserModal.email}!\n\nO usuário poderá criar uma nova senha diretamente pelo link recebido.`
      );
    } catch (err) {
      console.error(err);
      notify('Erro ao disparar link de redefinição: ' + err.message);
    } finally {
      setEnviandoLinkResetModal(false);
    }
  };

  /* --- Handlers Empreendimentos (Modal Cadastro/Edição + Dossiê) --- */
  const abrirNovoEmpreendimento = () => {
    setEditEmpId(null);
    setEmpEmpresaId('');
    setEmpNome('');
    setEmpLocal('');
    setEmpStatus('Em Andamento');
    setFormEmpOpen(true);
  };

  const abrirEdicaoEmpreendimento = (emp) => {
    setEditEmpId(emp.id);
    setEmpEmpresaId(emp.empresaId || '');
    setEmpNome(emp.nomeObra || '');
    setEmpLocal(emp.localizacao || '');
    setEmpStatus(emp.status || 'Em Andamento');
    setFormEmpOpen(true);
  };

  const handleSalvarEmpreendimento = async (e) => {
    e.preventDefault();
    if (!empEmpresaId) {
      notify('Selecione a empresa proprietária.');
      return;
    }
    setSalvandoEmp(true);
    try {
      const empresaObj = empresas.find((emp) => emp.id === empEmpresaId);
      const dadosObra = {
        empresaId: empEmpresaId,
        empresaNome: empresaObj ? empresaObj.nome : '',
        nomeObra: empNome.trim(),
        localizacao: empLocal.trim(),
        status: empStatus,
      };

      if (editEmpId) {
        await updateDoc(doc(db, 'empreendimentos', editEmpId), {
          ...dadosObra,
          atualizadoEm: serverTimestamp(),
        });
        notify('Empreendimento atualizado com sucesso!');
      } else {
        await addDoc(collection(db, 'empreendimentos'), {
          ...dadosObra,
          criadoEm: serverTimestamp(),
        });
        notify('Empreendimento cadastrado com sucesso!');
      }

      setFormEmpOpen(false);
      setEditEmpId(null);
      setEmpNome('');
      setEmpLocal('');
      await carregarDados();
    } catch (err) {
      console.error(err);
      notify('Erro ao salvar empreendimento: ' + err.message);
    } finally {
      setSalvandoEmp(false);
    }
  };

  const handleVincularUsuarioAoProjeto = async (emp, userIdOverride) => {
    const targetUserId = userIdOverride || usuarioParaVincularDossie;
    if (!emp || !targetUserId) {
      notify('Selecione um usuário ou colaborador na lista para vincular.');
      return;
    }
    const userObj = usuarios.find((u) => u.id === targetUserId);
    if (!userObj) {
      notify('Usuário não encontrado.');
      return;
    }

    setVinculandoUsuarioDossie(true);
    try {
      const listaAtual = Array.isArray(userObj.empreendimentosPermitidos)
        ? userObj.empreendimentosPermitidos
        : [];
      const novaLista = [...new Set([...listaAtual, emp.id])];

      await updateDoc(doc(db, 'users', userObj.id), {
        empreendimentosPermitidos: novaLista,
      });

      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === userObj.id ? { ...u, empreendimentosPermitidos: novaLista } : u
        )
      );
      setUsuarioParaVincularDossie('');
      setBuscaUsuarioDossie('');
      notify(`"${userObj.nome}" (${userObj.empresa}) vinculado ao projeto "${emp.nomeObra}"!`);
    } catch (err) {
      console.error('Erro ao vincular usuário ao projeto:', err);
      notify('Erro ao vincular usuário: ' + (err.message || err.code));
    } finally {
      setVinculandoUsuarioDossie(false);
    }
  };

  const handleDesvincularUsuarioDoProjeto = async (emp, userObj) => {
    if (!emp || !userObj) return;

    const isProprietarioAcessoTotal =
      userObj.empresaId === emp.empresaId && userObj.acessoTotal !== false;

    const msgConfirm = isProprietarioAcessoTotal
      ? `Remover o acesso de "${userObj.nome}" ao empreendimento "${emp.nomeObra}"?\n\nComo ele possuía "Acesso Total" na ${emp.empresaNome}, passará a ter acesso restrito apenas aos demais projetos da empresa.`
      : `Remover o acesso de "${userObj.nome}" (${userObj.empresa}) ao empreendimento "${emp.nomeObra}"?`;

    if (!window.confirm(msgConfirm)) return;

    try {
      const listaAtual = Array.isArray(userObj.empreendimentosPermitidos)
        ? userObj.empreendimentosPermitidos
        : [];

      if (isProprietarioAcessoTotal) {
        const outrosEmpsDaEmpresa = empreendimentos
          .filter((o) => o.empresaId === emp.empresaId && o.id !== emp.id)
          .map((o) => o.id);
        const novaLista = [...new Set([...listaAtual.filter((id) => id !== emp.id), ...outrosEmpsDaEmpresa])];

        await updateDoc(doc(db, 'users', userObj.id), {
          acessoTotal: false,
          empreendimentosPermitidos: novaLista,
        });

        setUsuarios((prev) =>
          prev.map((u) =>
            u.id === userObj.id
              ? { ...u, acessoTotal: false, empreendimentosPermitidos: novaLista }
              : u
          )
        );
      } else {
        const novaLista = listaAtual.filter((id) => id !== emp.id);

        await updateDoc(doc(db, 'users', userObj.id), {
          empreendimentosPermitidos: novaLista,
        });

        setUsuarios((prev) =>
          prev.map((u) =>
            u.id === userObj.id ? { ...u, empreendimentosPermitidos: novaLista } : u
          )
        );
      }

      notify(`Acesso de "${userObj.nome}" removido deste empreendimento.`);
    } catch (err) {
      console.error('Erro ao desvincular usuário:', err);
      notify('Erro ao remover vínculo: ' + (err.message || err.code));
    }
  };

  const handleExcluirEmpreendimento = async (emp) => {
    const arqsVinculados = arquivos.filter((a) => a.empreendimentoId === emp.id).length;
    if (arqsVinculados > 0) {
      notify(
        `Não é possível excluir "${emp.nomeObra}" enquanto houver ${arqsVinculados} arquivo(s) ativo(s) dentro dele. Remova os arquivos primeiro.`
      );
      return;
    }
    if (!window.confirm(`Deseja realmente excluir o empreendimento "${emp.nomeObra}"?`)) return;

    try {
      await deleteDoc(doc(db, 'empreendimentos', emp.id));
      await carregarDados();
      notify('Empreendimento excluído com sucesso.');
    } catch (err) {
      console.error(err);
      notify('Erro ao excluir empreendimento: ' + err.message);
    }
  };

  /* --- Handlers Disciplinas --- */
  const handleCriarDisciplina = async (e) => {
    e.preventDefault();
    const nomeLimpo = novaDisciplinaNome.trim();
    if (!nomeLimpo) return;
    if (disciplinas.some((d) => d.nome.toLowerCase() === nomeLimpo.toLowerCase())) {
      notify('Já existe uma disciplina cadastrada com esse nome.');
      return;
    }
    setSalvandoDisc(true);
    try {
      await addDoc(collection(db, 'disciplinas'), {
        nome: nomeLimpo,
        criadoEm: serverTimestamp(),
      });
      setNovaDisciplinaNome('');
      await carregarDados();
      setUpDisciplina(nomeLimpo);
    } catch (err) {
      console.error(err);
      notify('Erro ao cadastrar disciplina.');
    } finally {
      setSalvandoDisc(false);
    }
  };

  const handleSalvarEdicaoDisciplina = async (disc) => {
    const novoNome = editandoDiscNome.trim();
    if (!novoNome) return;
    try {
      await updateDoc(doc(db, 'disciplinas', disc.id), { nome: novoNome });
      const arquivosVinculados = arquivos.filter((a) => a.disciplina === disc.nome);
      for (const arq of arquivosVinculados) {
        await updateDoc(doc(db, 'arquivos', arq.id), { disciplina: novoNome });
      }
      setEditandoDiscId(null);
      setEditandoDiscNome('');
      await carregarDados();
    } catch (err) {
      console.error(err);
      notify('Erro ao editar disciplina.');
    }
  };

  const handleExcluirDisciplina = async (disc) => {
    if (!window.confirm(`Deseja realmente excluir a disciplina "${disc.nome}"?`)) return;
    try {
      await deleteDoc(doc(db, 'disciplinas', disc.id));
      await carregarDados();
    } catch (err) {
      console.error(err);
      notify('Erro ao excluir disciplina.');
    }
  };

  /* --- Handlers Arquivos --- */
  const handleUploadArquivo = async (e) => {
    e.preventDefault();
    if (!upEmpId || !upFile) {
      notify('Selecione o empreendimento e o arquivo.');
      return;
    }
    const erroArquivo = validarArquivo(upFile);
    if (erroArquivo) {
      notify(erroArquivo);
      return;
    }
    const tituloFinal = (upTitulo.trim() || upFile.name).toLowerCase();
    const revisaoFinal = mascararRevisaoNumerica(upRevisao);
    const numNovaRev = rankRevisao(revisaoFinal);
    const revsExistentesMesmoDoc = arquivos.filter(
      (a) =>
        a.empreendimentoId === upEmpId &&
        a.disciplina === (upDisciplina || 'Geral') &&
        (a.titulo || '').trim().toLowerCase() === tituloFinal
    );
    if (revsExistentesMesmoDoc.length > 0) {
      const maiorRevExistente = Math.max(...revsExistentesMesmoDoc.map((a) => rankRevisao(a.revisao)));
      if (numNovaRev <= maiorRevExistente) {
        const proximaSugerida = 'R' + String(maiorRevExistente + 1).padStart(2, '0');
        notify(
          `Erro: a revisão deve seguir ordem crescente. A maior revisão cadastrada para este documento é R${String(maiorRevExistente).padStart(2, '0')}; informe uma revisão superior (ex.: ${proximaSugerida}).`
        );
        return;
      }
    }
    setUploading(true);
    try {
      const empObj = empreendimentos.find((item) => item.id === upEmpId);
      const extensao = upFile.name.split('.').pop();
      const nomeLimpo = upFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const caminhoStorage = `${empObj.empresaId}/${upEmpId}/${Date.now()}_${nomeLimpo}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(caminhoStorage, upFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(caminhoStorage);

      const tamanhoMB = (upFile.size / (1024 * 1024)).toFixed(2) + ' MB';

      const docArqRef = await addDoc(collection(db, 'arquivos'), {
        empreendimentoId: upEmpId,
        empreendimentoNome: empObj.nomeObra,
        empresaId: empObj.empresaId,
        empresaNome: empObj.empresaNome,
        titulo: upTitulo.trim() || upFile.name,
        disciplina: upDisciplina || 'Geral',
        revisao: upRevisao.trim().toUpperCase(),
        nomeArquivo: upFile.name,
        extensao: extensao.toUpperCase(),
        tamanho: tamanhoMB,
        storagePath: caminhoStorage,
        storageUrl: publicData.publicUrl,
        enviadoEm: serverTimestamp(),
      });

      const usuariosComAcesso = usuarios
        .filter(
          (u) =>
            u.empresaId === empObj.empresaId &&
            (u.acessoTotal === true || (u.empreendimentosPermitidos || []).includes(upEmpId))
        )
        .map((u) => `${u.nome} (${u.email})`);

      await addDoc(collection(db, 'historico_entregas'), {
        arquivoIdOriginal: docArqRef.id,
        empresaNome: empObj.empresaNome,
        empreendimentoNome: empObj.nomeObra,
        titulo: upTitulo.trim() || upFile.name,
        disciplina: upDisciplina || 'Geral',
        revisao: upRevisao.trim().toUpperCase(),
        nomeArquivoOriginal: upFile.name,
        tamanho: tamanhoMB,
        usuariosLiberados: usuariosComAcesso.join('; ') || 'Nenhum usuário vinculado no envio',
        statusArquivo: 'Ativo no Portal',
        dataPublicacao: serverTimestamp(),
      });

      setUpTitulo('');
      setUpFile(null);
      document.getElementById('file-input').value = '';
      carregarDados();
      notify('Arquivo publicado com sucesso!');
    } catch (err) {
      console.error(err);
      notify('Erro no upload: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleExcluirArquivo = async (arq) => {
    if (
      !window.confirm(
        `Deseja remover "${arq.titulo}" do portal ativo? (O registro no Histórico Permanente será mantido)`
      )
    )
      return;
    try {
      if (arq.storagePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([arq.storagePath]);
      }
      await deleteDoc(doc(db, 'arquivos', arq.id));

      const histCorrespondente = historico.find((h) => h.arquivoIdOriginal === arq.id);
      if (histCorrespondente) {
        await updateDoc(doc(db, 'historico_entregas', histCorrespondente.id), {
          statusArquivo: 'Removido Manualmente',
          expurgadoEm: serverTimestamp(),
        });
      }

      carregarDados();
    } catch (err) {
      console.error(err);
      notify('Erro ao excluir arquivo.');
    }
  };

  const handleNotificarUsuariosDaObra = async (arq) => {
    const destinatarios = usuarios.filter(
      (u) =>
        u.empresaId === arq.empresaId &&
        !isUsuarioExpirado(u) &&
        (u.acessoTotal === true ||
          (u.empreendimentosPermitidos || []).includes(arq.empreendimentoId))
    );

    if (destinatarios.length === 0) {
      notify('Nenhum usuário ativo possui permissão para este empreendimento.');
      return;
    }

    const emails = destinatarios.map((u) => u.email);
    const assunto = `[Grupo Precision] Novo arquivo disponível - ${arq.empreendimentoNome} (${arq.revisao})`;
    const textoPlano =
      `Prezados,\n\nInformamos que um novo arquivo técnico foi disponibilizado no portal PrecManager:\n\n` +
      `• Empresa: ${arq.empresaNome}\n` +
      `• Empreendimento: ${arq.empreendimentoNome}\n` +
      `• Documento: ${arq.titulo}\n` +
      `• Disciplina: ${arq.disciplina}\n` +
      `• Revisão: ${arq.revisao}\n\n` +
      `Acesse a plataforma com seu login individual para realizar o download:\n${PORTAL_URL}\n\n` +
      `Atenciosamente,\nEquipe Técnica - Grupo Precision`;

    try {
      await enviarEmailServidor({
        to: emails,
        subject: assunto,
        text: textoPlano,
        titulo: 'Novo Arquivo Técnico Disponibilizado',
        saudacao: 'Prezados,',
        introducao:
          'Informamos que um novo documento técnico foi publicado no portal <strong>PrecManager</strong> e já está disponível para download:',
        detalhes: [
          { rotulo: 'Empresa', valor: arq.empresaNome },
          { rotulo: 'Empreendimento', valor: arq.empreendimentoNome },
          { rotulo: 'Documento', valor: arq.titulo },
          { rotulo: 'Disciplina', valor: arq.disciplina },
          { rotulo: 'Revisão', valor: arq.revisao, mono: true },
        ],
        rodapeNota:
          'Acesse o portal utilizando o seu e-mail e senha individuais para realizar o download oficial.',
        ctaTexto: 'Acessar Portal e Baixar Arquivo',
        ctaUrl: PORTAL_URL,
      });
      notify(`Notificação enviada automaticamente para ${emails.length} destinatário(s)!`);
    } catch (err) {
      console.error(err);
      notify(`Erro ao enviar notificação por e-mail: ${err.message}`);
    }
  };

  const navGroups = isRHOnly
    ? [
        {
          title: 'Departamento Pessoal',
          items: [
            { id: 'rh', label: 'RH & Vencimentos', icon: UserCheck, count: null },
          ],
        },
      ]
    : [
        {
          title: 'Operacional',
          items: [
            { id: 'visao', label: 'Visão Geral', icon: LayoutDashboard, count: null },
            { id: 'arquivos', label: 'Entregas & Arquivos', icon: FileText, count: arquivos.length },
            { id: 'empresas', label: 'Empresas Clientes', icon: Building2, count: empresas.length },
            { id: 'empreendimentos', label: 'Empreendimentos', icon: FolderKanban, count: empreendimentos.length },
            { id: 'certidoes', label: 'Certidões & Viabilidades', icon: FileCheck2, count: null },
          ],
        },
        {
          title: 'Governança & Acervo',
          items: [
            { id: 'rh', label: 'RH & Vencimentos', icon: UserCheck, count: null },
            { id: 'usuarios', label: 'Usuários & Prazos', icon: Users, count: usuarios.length },
            { id: 'disciplinas', label: 'Disciplinas', icon: Tags, count: disciplinas.length },
            { id: 'historico', label: 'Histórico Permanente', icon: Archive, count: historico.length },
            { id: 'logs', label: 'Protocolo Downloads', icon: CheckCircle2, count: logs.length },
          ],
        },
      ];

  const currentTabInfo =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab) || navGroups[0].items[0];

  const empresasFiltradas = empresas.filter(
    (emp) =>
      (emp.nome || '').toLowerCase().includes(buscaEmpresas.toLowerCase()) ||
      (emp.cnpj || '').toLowerCase().includes(buscaEmpresas.toLowerCase()) ||
      (emp.responsavel || '').toLowerCase().includes(buscaEmpresas.toLowerCase()) ||
      (emp.cidade || '').toLowerCase().includes(buscaEmpresas.toLowerCase()) ||
      (emp.telefone || '').toLowerCase().includes(buscaEmpresas.toLowerCase())
  );

  const empreendimentosFiltrados = empreendimentos.filter((emp) => {
    const termo = buscaEmpreendimentos.toLowerCase();
    const matchBusca =
      (emp.nomeObra || '').toLowerCase().includes(termo) ||
      (emp.empresaNome || '').toLowerCase().includes(termo) ||
      (emp.localizacao || '').toLowerCase().includes(termo);
    const matchStatus = !filtroStatusEmp || emp.status === filtroStatusEmp;
    return matchBusca && matchStatus;
  });

  const vigentes = useMemo(() => calcularVigentes(arquivos), [arquivos]);

  const arquivosFiltrados = filtroEmpresa
    ? arquivos.filter((a) => a.empresaId === filtroEmpresa)
    : arquivos;

  const historicoFiltrado = historico.filter(
    (h) =>
      h.empresaNome?.toLowerCase().includes(buscaHistorico.toLowerCase()) ||
      h.empreendimentoNome?.toLowerCase().includes(buscaHistorico.toLowerCase()) ||
      h.titulo?.toLowerCase().includes(buscaHistorico.toLowerCase()) ||
      h.usuariosLiberados?.toLowerCase().includes(buscaHistorico.toLowerCase())
  );

  const logsFiltrados = logs.filter((log) => {
    const termo = buscaLogs.toLowerCase();
    if (!termo) return true;
    const dataStr = log.baixadoEm?.seconds
      ? new Date(log.baixadoEm.seconds * 1000).toLocaleString('pt-BR')
      : '';
    return (
      (log.clienteNome || '').toLowerCase().includes(termo) ||
      (log.empreendimentoNome || '').toLowerCase().includes(termo) ||
      (log.arquivoNome || '').toLowerCase().includes(termo) ||
      dataStr.toLowerCase().includes(termo)
    );
  });

  const logsAgrupados = useMemo(() => {
    if (agruparLogsPor === 'NENHUM') return [];
    const mapa = {};
    logsFiltrados.forEach((log) => {
      let chave = 'Não identificado';
      if (agruparLogsPor === 'CLIENTE') {
        chave = log.clienteNome || 'Cliente não identificado';
      } else if (agruparLogsPor === 'PROJETO') {
        chave = log.empreendimentoNome || 'Projeto não identificado';
      } else if (agruparLogsPor === 'ARQUIVO') {
        chave = log.arquivoNome || 'Arquivo não identificado';
      }
      if (!mapa[chave]) mapa[chave] = [];
      mapa[chave].push(log);
    });
    return Object.entries(mapa)
      .map(([titulo, itens]) => ({ titulo, itens }))
      .sort((a, b) => b.itens.length - a.itens.length || a.titulo.localeCompare(b.titulo, 'pt-BR'));
  }, [logsFiltrados, agruparLogsPor]);

  const toggleGrupoLog = (titulo) => {
    setGruposLogsExpandidos((prev) => ({
      ...prev,
      [titulo]: prev[titulo] === false ? true : false,
    }));
  };

  const empreendimentosDaEmpresaSelecionada = empreendimentos.filter(
    (emp) => emp.empresaId === userEmpresaId
  );

  const iniciaisAdmin = (userProfile.nome || 'GP')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-[#F7F8F9] flex flex-col text-zinc-800">
      {/* CABEÇALHO SUPERIOR GLOBAL (ESTILO SIENGE) */}
      <header className="h-14 bg-white border-b border-zinc-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-1.5 rounded border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            aria-label="Abrir menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <GrupoPrecisionLogo size="sm" showText={true} variant="light" />
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-zinc-600 bg-zinc-100 border border-zinc-200/80 px-2.5 py-1 rounded">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Limpeza Automática Ativa</span>
          </div>
          <div className="hidden sm:block text-right leading-tight">
            <p className="text-xs font-semibold text-zinc-800">{userProfile.nome}</p>
            <p className="text-[10px] text-zinc-500">Engenharia • Grupo Precision</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-zinc-200 text-zinc-700 font-bold text-xs flex items-center justify-center border border-zinc-300 select-none">
            {iniciaisAdmin}
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-zinc-900/40 z-30 lg:hidden"
          />
        )}

        {/* RAIL LATERAL ESCURO ESTREITO + ÁRVORE DE NAVEGAÇÃO BRANCA (ESTILO SIENGE) */}
        <aside
          className={`fixed lg:sticky top-14 left-0 z-40 h-[calc(100vh-3.5rem)] flex shrink-0 transition-transform duration-200 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Rail Grafite Estreito */}
          <div className="w-12 bg-[#2D2E32] text-zinc-300 flex flex-col items-center py-3 justify-between shrink-0">
            <div className="flex flex-col items-center gap-2">
              {navGroups.flatMap((g) => g.items).slice(0, 5).map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    title={item.label}
                    className={`w-8 h-8 rounded flex items-center justify-center transition ${
                      active
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>

            <button
              onClick={onLogout}
              title="Sair do sistema"
              className="w-8 h-8 rounded flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Painel Branco de Submenus */}
          <div className="w-60 bg-white border-r border-zinc-200 flex flex-col">
            <div className="h-11 px-4 border-b border-zinc-200 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-zinc-700 tracking-wide">
                Engenharia • Gestão
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden text-zinc-400 hover:text-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2">
              {navGroups.map((group) => (
                <div key={group.title} className="border-b border-zinc-100 py-1.5">
                  <p className="px-4 py-1.5 text-[11px] font-semibold text-zinc-500 flex items-center gap-1.5">
                    <ChevronDown className="w-3 h-3 text-zinc-400" />
                    <span>{group.title}</span>
                  </p>
                  <div className="mt-0.5">
                    {group.items.map((item) => {
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between pl-8 pr-4 py-2 text-[13px] transition ${
                            active
                              ? 'bg-[#EAEDF0] text-zinc-900 font-semibold border-l-2 border-[#2B547E]'
                              : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          {item.count !== null && (
                            <span className="text-[11px] text-zinc-500 tabular-nums">
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="px-4 py-2.5 border-t border-zinc-200 bg-zinc-50 text-[11px] text-zinc-500 flex items-center justify-between">
              <span className="truncate">Grupo Precision</span>
              <button
                onClick={onLogout}
                className="text-zinc-600 hover:text-zinc-900 font-medium hover:underline"
              >
                Sair
              </button>
            </div>
          </div>
        </aside>

        {/* ÁREA PRINCIPAL DE CONTEÚDO (OBJETIVA ESTILO SIENGE) */}
        <main className="flex-1 min-w-0 bg-white lg:bg-[#F7F8F9] p-4 sm:p-7">
          <div className="max-w-7xl mx-auto">
            {/* Cabeçalho da Página + Breadcrumb */}
            <div className="mb-6 pb-3 border-b border-zinc-200">
              <h1 className="text-xl font-normal uppercase tracking-wide text-zinc-800">
                {currentTabInfo.label}
              </h1>
              <div className="mt-1 flex items-center gap-2 text-xs">
                <span className="text-[#2B547E] font-medium">PrecManager</span>
                <span className="text-zinc-300">|</span>
                <span className="text-zinc-600">{currentTabInfo.label}</span>
              </div>
            </div>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Carregando dados da plataforma...</div>
          ) : (
            <>
              {activeTab === 'visao' && (
                <VisaoGeral
                  empresas={empresas}
                  empreendimentos={empreendimentos}
                  arquivos={arquivos}
                  usuarios={usuarios}
                  logs={logs}
                  onIrPara={setActiveTab}
                />
              )}

              {activeTab === 'certidoes' && !isRHOnly && (
                <ModuloCertidoes
                  userProfile={userProfile}
                  empresas={empresas}
                  empreendimentos={empreendimentos}
                  notify={notify}
                  abrirDownload={abrirDownload}
                />
              )}

              {activeTab === 'rh' && (
                <ModuloRH
                  userProfile={userProfile}
                  empreendimentos={empreendimentos}
                  notify={notify}
                  abrirDownload={abrirDownload}
                />
              )}

              {/* ABA 1: ENTREGAS & ARQUIVOS */}
              {activeTab === 'arquivos' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
                      <Upload className="w-5 h-5 text-zinc-800" />
                      Publicar Novo Arquivo
                    </h2>

                    <form onSubmit={handleUploadArquivo} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Empreendimento / Obra *
                        </label>
                        <select
                          required
                          value={upEmpId}
                          onChange={(e) => setUpEmpId(e.target.value)}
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

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Título do Documento *
                        </label>
                        <input
                          type="text"
                          required
                          value={upTitulo}
                          onChange={(e) => setUpTitulo(e.target.value)}
                          placeholder="Ex: Projeto Executivo de Drenagem - Prancha 01/04"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2">
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-semibold text-slate-600">
                              Disciplina
                            </label>
                            <button
                              type="button"
                              onClick={() => setActiveTab('disciplinas')}
                              className="text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 hover:underline"
                            >
                              + Gerenciar
                            </button>
                          </div>
                          <select
                            value={upDisciplina}
                            onChange={(e) => setUpDisciplina(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                          >
                            {disciplinas.map((d) => (
                              <option key={d.id} value={d.nome}>
                                {d.nome}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Revisão
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={upRevisao}
                            onKeyDown={(e) => {
                              if (
                                e.ctrlKey ||
                                e.metaKey ||
                                e.altKey ||
                                ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
                              ) {
                                return;
                              }
                              if (!/^[0-9]$/.test(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            onChange={(e) => setUpRevisao(mascararRevisaoNumerica(e.target.value))}
                            placeholder="R00"
                            title="Digite apenas o número da revisão (ex: 0, 1, 2 -> R00, R01, R02)"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Arquivo (PDF, DWG, ZIP, XLSX) *
                        </label>
                        <input
                          id="file-input"
                          type="file"
                          required
                          onChange={(e) => setUpFile(e.target.files[0])}
                          className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-zinc-800 hover:file:bg-stone-200 border border-slate-200 rounded-lg p-1.5"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={uploading}
                        className="w-full py-2.5 bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white font-semibold rounded-lg text-sm transition flex items-center justify-center gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        {uploading ? 'Enviando arquivo...' : 'Disponibilizar para Equipe'}
                      </button>
                    </form>
                  </div>

                  <div className="xl:col-span-2 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                      <h2 className="text-base font-bold text-slate-800">
                        Arquivos Ativos no Portal ({arquivosFiltrados.length})
                      </h2>
                      <select
                        value={filtroEmpresa}
                        onChange={(e) => setFiltroEmpresa(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="">Todas as Empresas</option>
                        {empresas.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.nome}
                          </option>
                        ))}
                      </select>
                    </div>

                    {arquivosFiltrados.length === 0 ? (
                      <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
                        Nenhum arquivo ativo no momento.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {arquivosFiltrados.map((arq) => (
                          <div
                            key={arq.id}
                            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 border border-zinc-200">
                                  {arq.revisao}
                                </span>
                                <BadgesArquivo arq={arq} vigente={vigentes.has(arq.id)} />
                                <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                  {arq.disciplina}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {arq.extensao} • {arq.tamanho}
                                </span>
                              </div>
                              <h3 className="font-semibold text-slate-900 text-sm">{arq.titulo}</h3>
                              <p className="text-xs text-slate-500">
                                <strong>{arq.empreendimentoNome}</strong> • {arq.empresaNome}
                                {arq.enviadoPorNome && (
                                  <span className="ml-2 text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                    Enviado por {arq.enviadoPorNome}
                                  </span>
                                )}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => handleNotificarUsuariosDaObra(arq)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                Notificar
                              </button>
                              <button
                                onClick={() => abrirDownload(arq)}
                                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                                title="Baixar arquivo"
                                aria-label="Baixar arquivo"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleExcluirArquivo(arq)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200"
                                title="Remover do portal ativo"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ABA 2: CADASTRO GERAL & CONSULTA DE EMPRESAS CLIENTES */}
              {activeTab === 'empresas' && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Cadastro Geral de Empresas Clientes ({empresas.length})
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Consulte dados cadastrais, responsáveis, contatos, obras e usuários vinculados.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <div className="relative sm:w-72">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={buscaEmpresas}
                          onChange={(e) => setBuscaEmpresas(e.target.value)}
                          placeholder="Buscar empresa, CNPJ, contato..."
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
                        />
                      </div>

                      <button
                        onClick={abrirNovoCadastroEmpresa}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-[#2B547E] hover:bg-[#224365] text-white font-semibold rounded-lg text-xs transition shadow-sm shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        Nova Empresa
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    {empresasFiltradas.length === 0 ? (
                      <div className="p-12 text-center space-y-2">
                        <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          Nenhuma empresa cadastrada ou encontrada
                        </p>
                        <p className="text-xs text-slate-500">
                          Clique em "+ Nova Empresa" acima para iniciar o cadastro.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#E5E7EB] border-b border-zinc-300 text-[11px] font-semibold text-zinc-700 uppercase tracking-wider">
                              <th className="py-3.5 px-4">Empresa / CNPJ</th>
                              <th className="py-3.5 px-4">Responsável & Contato</th>
                              <th className="py-3.5 px-4">Cidade / UF</th>
                              <th className="py-3.5 px-4">Vínculos</th>
                              <th className="py-3.5 px-4 text-right">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-sm">
                            {empresasFiltradas.map((emp) => {
                              const qtdObras = empreendimentos.filter(
                                (o) => o.empresaId === emp.id
                              ).length;
                              const qtdUsers = usuarios.filter(
                                (u) => u.empresaId === emp.id
                              ).length;

                              return (
                                <tr key={emp.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70 transition">
                                  <td className="py-3.5 px-4">
                                    <p className="font-bold text-slate-900">{emp.nome}</p>
                                    <p className="text-xs font-mono text-slate-500">
                                      {emp.cnpj || 'CNPJ não informado'}
                                    </p>
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <p className="text-xs font-semibold text-slate-800">
                                      {emp.responsavel || '—'}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      {emp.telefone || emp.email || 'Sem contato registrado'}
                                    </p>
                                  </td>
                                  <td className="py-3.5 px-4 text-xs text-slate-600">
                                    {emp.cidade || '—'}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center gap-2 text-xs">
                                      <span className="px-2 py-0.5 rounded bg-stone-100 text-zinc-700 font-semibold">
                                        {qtdObras} obra(s)
                                      </span>
                                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                        {qtdUsers} user(s)
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        onClick={() => setFichaEmpresaModal(emp)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                                        title="Consultar ficha completa"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        Ficha
                                      </button>
                                      <button
                                        onClick={() => abrirEdicaoEmpresa(emp)}
                                        className="p-1.5 rounded-lg text-[#7F091A] hover:bg-stone-100 border border-transparent hover:border-stone-200 transition"
                                        title="Editar cadastro"
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleExcluirEmpresa(emp)}
                                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition"
                                        title="Excluir empresa"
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
                    )}
                  </div>
                </div>
              )}

              {/* ABA 3: EMPREENDIMENTOS (LISTA PESQUISÁVEL + ACESSO AOS ARQUIVOS DA OBRA) */}
              {activeTab === 'empreendimentos' && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Empreendimentos & Obras ({empreendimentos.length})
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Pesquise por obra ou empresa cliente e clique em "Acessar" para consultar os arquivos disponibilizados.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <div className="relative sm:w-64">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={buscaEmpreendimentos}
                          onChange={(e) => setBuscaEmpreendimentos(e.target.value)}
                          placeholder="Buscar obra, cliente, cidade..."
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
                        />
                      </div>

                      <select
                        value={filtroStatusEmp}
                        onChange={(e) => setFiltroStatusEmp(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="">Todos os Status</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Concluído / Entregue">Concluído / Entregue</option>
                      </select>

                      <button
                        onClick={abrirNovoEmpreendimento}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-[#2B547E] hover:bg-[#224365] text-white font-semibold rounded-lg text-xs transition shadow-sm shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        Novo Empreendimento
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    {empreendimentosFiltrados.length === 0 ? (
                      <div className="p-12 text-center space-y-2">
                        <FolderKanban className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          Nenhum empreendimento encontrado
                        </p>
                        <p className="text-xs text-slate-500">
                          Ajuste os filtros de busca ou clique em "+ Novo Empreendimento".
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#E5E7EB] border-b border-zinc-300 text-[11px] font-semibold text-zinc-700 uppercase tracking-wider">
                              <th className="py-3.5 px-4">Empreendimento / Localização</th>
                              <th className="py-3.5 px-4">Empresa Cliente</th>
                              <th className="py-3.5 px-4">Status</th>
                              <th className="py-3.5 px-4">Acervo</th>
                              <th className="py-3.5 px-4 text-right">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-sm">
                            {empreendimentosFiltrados.map((emp) => {
                              const arqsDaObra = arquivos.filter(
                                (a) => a.empreendimentoId === emp.id
                              );
                              const concluido = emp.status === 'Concluído / Entregue';

                              return (
                                <tr key={emp.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70 transition">
                                  <td className="py-3.5 px-4">
                                    <button
                                      onClick={() => {
                                        setFiltroDiscDossie('TODAS');
                                        setBuscaUsuarioDossie('');
                                        setUsuarioParaVincularDossie('');
                                        setEmpresaSelecionadaDossie(null);
                                        setDossieEmpModal(emp);
                                      }}
                                      className="font-bold text-slate-900 hover:text-zinc-950 text-left transition"
                                    >
                                      {emp.nomeObra}
                                    </button>
                                    <p className="text-xs text-slate-500">
                                      {emp.localizacao || 'Localização não informada'}
                                    </p>
                                  </td>
                                  <td className="py-3.5 px-4 font-medium text-slate-700 text-xs">
                                    {emp.empresaNome || '—'}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <span
                                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                        concluido
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-stone-100 text-zinc-700 border border-stone-200'
                                      }`}
                                    >
                                      {emp.status}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-700">
                                      {arqsDaObra.length} arquivo(s)
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-4 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        onClick={() => {
                                          setFiltroDiscDossie('TODAS');
                                          setBuscaUsuarioDossie('');
                                          setUsuarioParaVincularDossie('');
                                          setEmpresaSelecionadaDossie(null);
                                          setDossieEmpModal(emp);
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition shadow-xs"
                                        title="Ver arquivos disponibilizados neste empreendimento"
                                      >
                                        <FolderOpen className="w-3.5 h-3.5" />
                                        Acessar ({arqsDaObra.length})
                                      </button>
                                      <button
                                        onClick={() => abrirEdicaoEmpreendimento(emp)}
                                        className="p-1.5 rounded-lg text-slate-600 hover:bg-stone-100 hover:text-zinc-950 border border-transparent hover:border-stone-200 transition"
                                        title="Editar empreendimento"
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleExcluirEmpreendimento(emp)}
                                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition"
                                        title="Excluir empreendimento"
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
                    )}
                  </div>
                </div>
              )}

              {/* ABA 4: USUÁRIOS, PERMISSÕES & PRAZO LIMITE */}
              {activeTab === 'usuarios' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
                      <Plus className="w-5 h-5 text-zinc-800" />
                      Novo Usuário & Prazo
                    </h2>
                    <form onSubmit={handleCriarUsuario} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Empresa Vinculada *
                        </label>
                        <select
                          required
                          value={userEmpresaId}
                          onChange={(e) => {
                            setUserEmpresaId(e.target.value);
                            setUserEmpsPermitidos([]);
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          <option value="">Selecione a empresa...</option>
                          {empresas.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Nome Completo *
                          </label>
                          <input
                            type="text"
                            required
                            value={userNome}
                            onChange={(e) => setUserNome(e.target.value)}
                            placeholder="Eng. Carlos Silva"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Cargo / Função
                          </label>
                          <input
                            type="text"
                            value={userCargo}
                            onChange={(e) => setUserCargo(e.target.value)}
                            placeholder="Ex: Projetista / Cliente"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Perfil de Permissão *
                        </label>
                        <select
                          value={userRole}
                          onChange={(e) => {
                            const r = e.target.value;
                            setUserRole(r);
                            if (r !== 'collaborator') setUserDisciplinasPermitidas([]);
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          <option value="client">Cliente (Visualizar e Baixar Arquivos)</option>
                          <option value="collaborator">Colaborador (Visualizar, Baixar e Enviar Arquivos)</option>
                          <option value="hr">RH / Departamento Pessoal (Acesso exclusivo ao Módulo RH)</option>
                        </select>
                      </div>

                      {userRole === 'collaborator' && (
                        <div className="p-3 rounded-xl bg-[#2B547E]/5 border border-[#2B547E]/20 space-y-2">
                          <label className="block text-xs font-bold text-[#2B547E] uppercase tracking-wider">
                            Categorias / Disciplinas Globais (Todos os Projetos)
                          </label>
                          <label className="flex items-start gap-2 text-xs font-semibold text-slate-900 p-1.5 rounded bg-white border border-[#2B547E]/20 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={userTodasDisciplinas}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setUserTodasDisciplinas(checked);
                                if (checked) setUserDisciplinasPermitidas([]);
                              }}
                              className="mt-0.5 rounded text-[#2B547E]"
                            />
                            <span>
                              Todas as categorias (inclusive as futuras) + acesso ao módulo de Certidões
                            </span>
                          </label>
                          {!userTodasDisciplinas && (
                            <>
                              <p className="text-[11px] text-slate-600 leading-snug">
                                Ou marque uma ou mais categorias específicas (ex.: Topografia) para acessar <strong>todos os projetos</strong> nessas disciplinas.
                              </p>
                              <div className="space-y-1 max-h-32 overflow-y-auto pt-1">
                                {disciplinas.map((d) => (
                                  <label
                                    key={d.id}
                                    className="flex items-center gap-2 text-xs text-slate-800 p-1 rounded hover:bg-white cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={userDisciplinasPermitidas.includes(d.nome)}
                                      onChange={() =>
                                        setUserDisciplinasPermitidas((prev) =>
                                          prev.includes(d.nome)
                                            ? prev.filter((item) => item !== d.nome)
                                            : [...prev, d.nome]
                                        )
                                      }
                                      className="rounded text-[#2B547E]"
                                    />
                                    <span>{d.nome}</span>
                                  </label>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          E-mail de Login *
                        </label>
                        <input
                          type="email"
                          required
                          value={userEmail}
                          onChange={(e) => setUserEmail(e.target.value)}
                          placeholder="carlos@empresa.com.br"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Senha Provisória (mín. 6 caracteres) *
                        </label>
                        <input
                          type="text"
                          required
                          value={userSenha}
                          onChange={(e) => setUserSenha(e.target.value)}
                          placeholder="Ex: Precision@2026"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>

                      <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider">
                          <CalendarClock className="w-4 h-4 text-zinc-800" />
                          Prazo Limite de Acesso
                        </label>
                        <select
                          value={userPrazoDias}
                          onChange={(e) => setUserPrazoDias(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          <option value="PERMANENTE">Sem expiração (Cliente Recorrente)</option>
                          <option value="30">30 dias (Cliente Esporádico)</option>
                          <option value="60">60 dias (Cliente Esporádico)</option>
                          <option value="90">90 dias — 3 meses (Padrão Esporádico)</option>
                          <option value="180">180 dias — 6 meses</option>
                          <option value="CUSTOM">Definir data específica...</option>
                        </select>

                        {userPrazoDias === 'CUSTOM' && (
                          <input
                            type="date"
                            required
                            value={userDataCustom}
                            onChange={(e) => setUserDataCustom(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                          />
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Permissão de Acesso aos Projetos
                        </label>

                        <div className="space-y-2">
                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="radio"
                              name="nivelAcesso"
                              checked={userAcessoTotal === true}
                              onChange={() => setUserAcessoTotal(true)}
                              className="mt-1 text-zinc-800"
                            />
                            <span className="text-xs font-semibold text-slate-900">
                              Acesso Total (Todos os Projetos)
                            </span>
                          </label>

                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="radio"
                              name="nivelAcesso"
                              checked={userAcessoTotal === false}
                              onChange={() => setUserAcessoTotal(false)}
                              className="mt-1 text-zinc-800"
                            />
                            <span className="text-xs font-semibold text-slate-900">
                              Acesso Restrito (Projetos Específicos)
                            </span>
                          </label>
                        </div>

                        {!userAcessoTotal && (
                          <div className="pt-2 border-t border-slate-200 space-y-1.5 max-h-36 overflow-y-auto">
                            {!userEmpresaId ? (
                              <p className="text-xs text-amber-600">Selecione uma empresa acima.</p>
                            ) : empreendimentosDaEmpresaSelecionada.length === 0 ? (
                              <p className="text-xs text-slate-500">
                                Nenhum empreendimento nesta empresa.
                              </p>
                            ) : (
                              empreendimentosDaEmpresaSelecionada.map((emp) => (
                                <label
                                  key={emp.id}
                                  className="flex items-center gap-2 text-xs text-slate-700 p-1.5 rounded hover:bg-white cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={userEmpsPermitidos.includes(emp.id)}
                                    onChange={() => toggleEmpPermitidoNovo(emp.id)}
                                    className="rounded text-zinc-800"
                                  />
                                  <span>{emp.nomeObra}</span>
                                </label>
                              ))
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={salvandoUser}
                        className="w-full py-2.5 bg-[#2B547E] hover:bg-[#224365] text-white font-semibold rounded-lg text-sm transition flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" />
                        {salvandoUser ? 'Gerando acesso...' : 'Cadastrar & Enviar E-mail'}
                      </button>
                    </form>
                  </div>

                  <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-800">
                        Usuários Ativos ({usuarios.length})
                      </h2>
                      <span className="text-xs text-slate-500">
                        Reenvio de credenciais inclui senha registrada
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#E5E7EB] border-b border-zinc-300 text-[11px] font-semibold text-zinc-700 uppercase tracking-wider">
                            <th className="py-3.5 px-4">Usuário / Empresa</th>
                            <th className="py-3.5 px-4">Validade</th>
                            <th className="py-3.5 px-4">Projetos</th>
                            <th className="py-3.5 px-4 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                          {usuarios.map((u) => {
                            const total = u.acessoTotal !== false;
                            const nomesPermitidos = (u.empreendimentosPermitidos || [])
                              .map((id) => empreendimentos.find((e) => e.id === id)?.nomeObra)
                              .filter(Boolean);

                            return (
                              <tr key={u.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70">
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="font-semibold text-slate-900">{u.nome}</p>
                                    {u.role === 'hr' ? (
                                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                                        RH / DP
                                      </span>
                                    ) : u.role === 'collaborator' ? (
                                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#2B547E]/10 text-[#2B547E] border border-[#2B547E]/25">
                                        Colaborador
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200">
                                        Cliente
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                                  <p className="text-xs font-medium text-zinc-600 mt-0.5">
                                    {u.empresa}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4">
                                  {u.expiraEm ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                      <Clock className="w-3 h-3" />
                                      Até {formatarDataExpiracao(u.expiraEm)}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                                      Permanente
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4">
                                  {u.todasDisciplinas || (Array.isArray(u.disciplinasPermitidas) && u.disciplinasPermitidas.length > 0) ? (
                                    <div className="space-y-0.5">
                                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B547E]">
                                        <Unlock className="w-3.5 h-3.5" />
                                        Todos os clientes (Global)
                                      </span>
                                      <p className="text-[11px] text-slate-600 font-medium">
                                        {u.todasDisciplinas
                                          ? 'Todas as categorias (atuais e futuras) + Certidões'
                                          : `Cat.: ${u.disciplinasPermitidas.join(', ')}`}
                                      </p>
                                    </div>
                                  ) : total ? (
                                    <div className="space-y-0.5">
                                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                        <Unlock className="w-3.5 h-3.5" />
                                        Todos da empresa
                                      </span>
                                      {nomesPermitidos.length > 0 && (
                                        <p className="text-[11px] text-amber-700 font-medium">
                                          + {nomesPermitidos.length} projeto(s) externo(s)
                                        </p>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-700">
                                      <Lock className="w-3 h-3 inline mr-1 text-amber-600" />
                                      {nomesPermitidos.length} obra(s)
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleReenviarAcessoUsuario(u)}
                                      title="Abrir e-mail com dados de acesso e senha"
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                                    >
                                      <Mail className="w-3.5 h-3.5" />
                                      E-mail
                                    </button>
                                    <button
                                      onClick={() => abrirEditorPermissoes(u)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-zinc-800 hover:bg-stone-200/80 border border-stone-200 transition"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                      Editar
                                    </button>
                                    <button
                                      onClick={() => handleExcluirUsuario(u)}
                                      title="Excluir usuário"
                                      aria-label={`Excluir usuário ${u.nome}`}
                                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition"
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
                </div>
              )}

              {/* ABA 5: DISCIPLINAS */}
              {activeTab === 'disciplinas' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
                      <Plus className="w-5 h-5 text-zinc-800" />
                      Nova Disciplina
                    </h2>
                    <form onSubmit={handleCriarDisciplina} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Nome da Disciplina / Categoria *
                        </label>
                        <input
                          type="text"
                          required
                          value={novaDisciplinaNome}
                          onChange={(e) => setNovaDisciplinaNome(e.target.value)}
                          placeholder="Ex: Topografia / Sondagem"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={salvandoDisc}
                        className="w-full py-2.5 bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white font-semibold rounded-lg text-sm transition flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        {salvandoDisc ? 'Adicionando...' : 'Adicionar Disciplina'}
                      </button>
                    </form>
                  </div>

                  <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-800">
                        Disciplinas Cadastradas ({disciplinas.length})
                      </h2>
                    </div>

                    <div className="divide-y divide-slate-200">
                      {disciplinas.map((disc) => {
                        const emEdicao = editandoDiscId === disc.id;
                        const qtdArquivos = arquivos.filter((a) => a.disciplina === disc.nome).length;

                        return (
                          <div
                            key={disc.id}
                            className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                          >
                            {emEdicao ? (
                              <div className="flex-1 flex items-center gap-2">
                                <input
                                  type="text"
                                  autoFocus
                                  value={editandoDiscNome}
                                  onChange={(e) => setEditandoDiscNome(e.target.value)}
                                  className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-700 text-sm"
                                />
                                <button
                                  onClick={() => handleSalvarEdicaoDisciplina(disc)}
                                  className="p-2 rounded-lg bg-emerald-600 text-white"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setEditandoDiscId(null)}
                                  className="p-2 rounded-lg bg-slate-200 text-slate-700"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-3">
                                  <span className="font-medium text-sm text-slate-800">
                                    {disc.nome}
                                  </span>
                                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                    {qtdArquivos} arquivo(s)
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditandoDiscId(disc.id);
                                      setEditandoDiscNome(disc.nome);
                                    }}
                                    className="p-2 rounded-lg text-slate-600 hover:bg-stone-100 hover:text-zinc-950"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleExcluirDisciplina(disc)}
                                    className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 6: HISTÓRICO PERMANENTE */}
              {activeTab === 'historico' && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Archive className="w-5 h-5 text-zinc-800" />
                      Acervo Histórico Permanente de Entregas
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Registro definitivo de todas as entregas realizadas. Quando o prazo de um cliente expira, os arquivos pesados são removidos automaticamente do Storage, mas este histórico permanece salvo.
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs font-bold text-slate-700 uppercase">
                        Registros ({historicoFiltrado.length})
                      </span>
                      <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={buscaHistorico}
                          onChange={(e) => setBuscaHistorico(e.target.value)}
                          placeholder="Buscar empresa, obra, arquivo..."
                          className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-300 text-[11px] font-semibold text-zinc-700 uppercase tracking-wider bg-[#E5E7EB]">
                            <th className="py-3 px-4">Data Entrega</th>
                            <th className="py-3 px-4">Empresa / Empreendimento</th>
                            <th className="py-3 px-4">Arquivo / Revisão</th>
                            <th className="py-3 px-4">Usuários Liberados</th>
                            <th className="py-3 px-4">Status Storage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-xs">
                          {historicoFiltrado.map((h) => {
                            const dataPub = h.dataPublicacao?.seconds
                              ? new Date(h.dataPublicacao.seconds * 1000).toLocaleDateString('pt-BR')
                              : 'Registrado';
                            const ativo = h.statusArquivo === 'Ativo no Portal';

                            return (
                              <tr key={h.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70">
                                <td className="py-3 px-4 font-mono text-slate-600">{dataPub}</td>
                                <td className="py-3 px-4">
                                  <p className="font-bold text-slate-900">{h.empresaNome}</p>
                                  <p className="text-slate-500">{h.empreendimentoNome}</p>
                                </td>
                                <td className="py-3 px-4">
                                  <p className="font-semibold text-slate-800">
                                    [{h.revisao}] {h.titulo}
                                  </p>
                                  <p className="font-mono text-[11px] text-slate-400">
                                    {h.nomeArquivoOriginal} ({h.tamanho})
                                  </p>
                                </td>
                                <td className="py-3 px-4 text-slate-600 max-w-xs">
                                  {h.usuariosLiberados}
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 rounded-full font-semibold ${
                                      ativo
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {h.statusArquivo}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 7: PROTOCOLO DE DOWNLOADS (COM PESQUISA E AGRUPAMENTO) */}
              {activeTab === 'logs' && (
                <div className="space-y-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Registro Oficial de Recebimento de Arquivos • Grupo Precision
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Exibindo {logsFiltrados.length} de {logs.length} download(s) registrado(s)
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <div className="relative sm:w-72">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={buscaLogs}
                          onChange={(e) => setBuscaLogs(e.target.value)}
                          placeholder="Buscar cliente, projeto, arquivo, data..."
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-slate-600 shrink-0">
                          Agrupar por:
                        </label>
                        <select
                          value={agruparLogsPor}
                          onChange={(e) => {
                            setAgruparLogsPor(e.target.value);
                            setGruposLogsExpandidos({});
                          }}
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
                        >
                          <option value="NENHUM">Lista Cronológica (Sem agrupar)</option>
                          <option value="CLIENTE">Cliente / Usuário</option>
                          <option value="PROJETO">Empreendimento / Projeto</option>
                          <option value="ARQUIVO">Arquivo Baixado</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {logsFiltrados.length === 0 ? (
                    <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-sm font-semibold text-slate-700">
                        Nenhum registro de download encontrado
                      </p>
                      <p className="text-xs text-slate-500">
                        Tente limpar o campo de busca ou alterar o critério de pesquisa.
                      </p>
                    </div>
                  ) : agruparLogsPor === 'NENHUM' ? (
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-300 text-[11px] font-semibold text-zinc-700 uppercase tracking-wider bg-[#E5E7EB]">
                              <th className="py-3.5 px-4">Data / Hora</th>
                              <th className="py-3.5 px-4">Empresa / Usuário</th>
                              <th className="py-3.5 px-4">Empreendimento</th>
                              <th className="py-3.5 px-4">Arquivo Baixado</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-sm">
                            {logsFiltrados.map((log) => {
                              const dataFormatada = log.baixadoEm?.seconds
                                ? new Date(log.baixadoEm.seconds * 1000).toLocaleString('pt-BR')
                                : 'Registrado';
                              return (
                                <tr key={log.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70">
                                  <td className="py-3 px-4 text-xs font-mono text-slate-600">
                                    {dataFormatada}
                                  </td>
                                  <td className="py-3 px-4 font-medium text-slate-900">
                                    {log.clienteNome}
                                  </td>
                                  <td className="py-3 px-4 text-slate-600">
                                    {log.empreendimentoNome}
                                  </td>
                                  <td className="py-3 px-4 text-zinc-900 font-medium">
                                    {log.arquivoNome}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {logsAgrupados.map((grupo) => {
                        const aberto = gruposLogsExpandidos[grupo.titulo] !== false;
                        const IconeGrupo =
                          agruparLogsPor === 'CLIENTE'
                            ? Building2
                            : agruparLogsPor === 'PROJETO'
                            ? FolderKanban
                            : FileText;

                        return (
                          <div
                            key={grupo.titulo}
                            className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                          >
                            <button
                              type="button"
                              onClick={() => toggleGrupoLog(grupo.titulo)}
                              className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 border-b border-slate-200 flex items-center justify-between gap-3 text-left transition"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {aberto ? (
                                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                                )}
                                <IconeGrupo className="w-4 h-4 text-zinc-700 shrink-0" />
                                <span className="font-bold text-sm text-slate-900 truncate">
                                  {grupo.titulo}
                                </span>
                              </div>
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-zinc-800 shrink-0">
                                {grupo.itens.length} download(s)
                              </span>
                            </button>

                            {aberto && (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                  <thead>
                                    <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase bg-white">
                                      <th className="py-2.5 px-5">Data / Hora</th>
                                      {agruparLogsPor !== 'CLIENTE' && (
                                        <th className="py-2.5 px-4">Empresa / Usuário</th>
                                      )}
                                      {agruparLogsPor !== 'PROJETO' && (
                                        <th className="py-2.5 px-4">Empreendimento</th>
                                      )}
                                      {agruparLogsPor !== 'ARQUIVO' && (
                                        <th className="py-2.5 px-4">Arquivo Baixado</th>
                                      )}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 text-sm">
                                    {grupo.itens.map((log) => {
                                      const dataFormatada = log.baixadoEm?.seconds
                                        ? new Date(log.baixadoEm.seconds * 1000).toLocaleString(
                                            'pt-BR'
                                          )
                                        : 'Registrado';
                                      return (
                                        <tr key={log.id} className="odd:bg-white even:bg-[#F5F6F8] hover:bg-[#EAEDF0]/70">
                                          <td className="py-2.5 px-5 text-xs font-mono text-slate-600">
                                            {dataFormatada}
                                          </td>
                                          {agruparLogsPor !== 'CLIENTE' && (
                                            <td className="py-2.5 px-4 font-medium text-slate-900">
                                              {log.clienteNome}
                                            </td>
                                          )}
                                          {agruparLogsPor !== 'PROJETO' && (
                                            <td className="py-2.5 px-4 text-slate-600">
                                              {log.empreendimentoNome}
                                            </td>
                                          )}
                                          {agruparLogsPor !== 'ARQUIVO' && (
                                            <td className="py-2.5 px-4 text-zinc-900 font-medium">
                                              {log.arquivoNome}
                                            </td>
                                          )}
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          </div>
        </main>
      </div>

      {/* RODAPÉ TÉCNICO DISCRETO ESTILO SIENGE */}
      <footer className="bg-white border-t border-zinc-200 px-6 py-2 text-[11px] text-zinc-500 flex flex-wrap items-center justify-between gap-2">
        <span>Base: Grupo Precision • Engenharia e Consultoria</span>
        <span>Portal PrecManager • Acesso Rastreado</span>
      </footer>

      {/* MODAL: CADASTRO / EDIÇÃO DE EMPREENDIMENTO */}
      {formEmpOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editEmpId ? 'Editar Empreendimento' : 'Novo Empreendimento'}
                </h3>
                <p className="text-xs text-slate-400">
                  Vincule o empreendimento à empresa cliente proprietária.
                </p>
              </div>
              <button
                onClick={() => setFormEmpOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarEmpreendimento} className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-600">
                    Empresa Proprietária *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setFormEmpOpen(false);
                      setActiveTab('empresas');
                      abrirNovoCadastroEmpresa();
                    }}
                    className="text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 hover:underline"
                  >
                    + Nova Empresa
                  </button>
                </div>
                <select
                  required
                  value={empEmpresaId}
                  onChange={(e) => setEmpEmpresaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione a empresa...</option>
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nome do Empreendimento / Obra *
                </label>
                <input
                  type="text"
                  required
                  value={empNome}
                  onChange={(e) => setEmpNome(e.target.value)}
                  placeholder="Ex: Loteamento Jardim das Acácias"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cidade / Localização
                </label>
                <input
                  type="text"
                  value={empLocal}
                  onChange={(e) => setEmpLocal(e.target.value)}
                  placeholder="Ex: Lorena - SP"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Status
                </label>
                <select
                  value={empStatus}
                  onChange={(e) => setEmpStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Em Andamento">Em Andamento</option>
                  <option value="Concluído / Entregue">Concluído / Entregue</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormEmpOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoEmp}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {salvandoEmp
                    ? 'Salvando...'
                    : editEmpId
                    ? 'Salvar Alterações'
                    : 'Cadastrar Empreendimento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DOSSIÊ / ACERVO INTERNO DO EMPREENDIMENTO */}
      {dossieEmpModal && (() => {
        const arqsDesteEmp = arquivos.filter((a) => a.empreendimentoId === dossieEmpModal.id);
        const disciplinasDesteEmp = [...new Set(arqsDesteEmp.map((a) => a.disciplina))].sort(
          (a, b) => a.localeCompare(b, 'pt-BR')
        );
        const arqsFiltradosDossie =
          filtroDiscDossie === 'TODAS'
            ? arqsDesteEmp
            : arqsDesteEmp.filter((a) => a.disciplina === filtroDiscDossie);

        const usuariosAutorizadosObra = usuarios.filter(
          (u) =>
            (u.empresaId === dossieEmpModal.empresaId && u.acessoTotal !== false) ||
            (u.empreendimentosPermitidos || []).includes(dossieEmpModal.id)
        );

        const idsJaAutorizados = new Set(usuariosAutorizadosObra.map((u) => u.id));
        const termoUserDossie = buscaUsuarioDossie.toLowerCase();
        const usuariosDisponiveisParaVincular = usuarios.filter((u) => {
          if (idsJaAutorizados.has(u.id)) return false;
          if (!termoUserDossie) return true;
          return (
            (u.nome || '').toLowerCase().includes(termoUserDossie) ||
            (u.empresa || '').toLowerCase().includes(termoUserDossie) ||
            (u.email || '').toLowerCase().includes(termoUserDossie) ||
            (u.role === 'collaborator' ? 'colaborador' : 'cliente').includes(termoUserDossie)
          );
        });

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
              <div className="px-6 py-5 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-white border border-white/20">
                      {dossieEmpModal.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {dossieEmpModal.localizacao || 'Local não informado'}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg mt-1.5">{dossieEmpModal.nomeObra}</h3>
                  <p className="text-xs text-slate-300">
                    Empresa Cliente: <strong>{dossieEmpModal.empresaNome}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const empId = dossieEmpModal.id;
                      setDossieEmpModal(null);
                      setUpEmpId(empId);
                      setActiveTab('arquivos');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Publicar Arquivo Aqui
                  </button>
                  <button
                    onClick={() => setDossieEmpModal(null)}
                    className="p-2 text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Usuários & Colaboradores vinculados a este empreendimento */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Equipe & Colaboradores com Acesso ({usuariosAutorizadosObra.length})
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Pesquise por usuário ou empresa para localizar e vincular colaboradores ao projeto.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-80">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={buscaUsuarioDossie}
                        onChange={(e) => {
                          setBuscaUsuarioDossie(e.target.value);
                          if (!e.target.value.trim()) {
                            setEmpresaSelecionadaDossie(null);
                          }
                        }}
                        placeholder="Buscar por usuário ou empresa..."
                        className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#2B547E]/30 focus:border-[#2B547E]"
                      />
                      {buscaUsuarioDossie && (
                        <button
                          type="button"
                          onClick={() => {
                            setBuscaUsuarioDossie('');
                            setEmpresaSelecionadaDossie(null);
                          }}
                          className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                          title="Limpar pesquisa"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Resultados da pesquisa: somente visível quando o usuário digita algo */}
                  {buscaUsuarioDossie.trim() !== '' && (() => {
                    const termo = buscaUsuarioDossie.trim().toLowerCase();
                    const empresasEncontradas = empresas.filter(
                      (emp) =>
                        (emp.nome || '').toLowerCase().includes(termo) ||
                        (emp.cnpj || '').toLowerCase().includes(termo)
                    );
                    const usuariosEncontrados = usuariosDisponiveisParaVincular.filter(
                      (u) =>
                        (u.nome || '').toLowerCase().includes(termo) ||
                        (u.email || '').toLowerCase().includes(termo) ||
                        (u.empresa || '').toLowerCase().includes(termo)
                    );

                    const usuariosDaEmpresaClicada = empresaSelecionadaDossie
                      ? usuarios.filter((u) => u.empresaId === empresaSelecionadaDossie.id)
                      : [];

                    return (
                      <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3 shadow-xs">
                        {/* Empresas encontradas na pesquisa */}
                        {empresasEncontradas.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              Empresas encontradas — clique para ver os usuários ({empresasEncontradas.length})
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {empresasEncontradas.map((emp) => {
                                const selecionada = empresaSelecionadaDossie?.id === emp.id;
                                const qtdUsersEmp = usuarios.filter(
                                  (u) => u.empresaId === emp.id
                                ).length;
                                return (
                                  <button
                                    key={emp.id}
                                    type="button"
                                    onClick={() =>
                                      setEmpresaSelecionadaDossie(selecionada ? null : emp)
                                    }
                                    className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
                                      selecionada
                                        ? 'bg-[#2B547E] text-white border-[#2B547E] font-semibold'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                                    }`}
                                  >
                                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>{emp.nome}</span>
                                    <span
                                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                                        selecionada
                                          ? 'bg-white/20 text-white'
                                          : 'bg-slate-200/80 text-slate-600'
                                      }`}
                                    >
                                      {qtdUsersEmp} usuário(s)
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Caixa secundária com os usuários cadastrados dentro da empresa selecionada */}
                        {empresaSelecionadaDossie && (
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-700">
                                Usuários cadastrados em: {empresaSelecionadaDossie.nome}
                              </span>
                              <button
                                type="button"
                                onClick={() => setEmpresaSelecionadaDossie(null)}
                                className="text-[11px] text-slate-400 hover:text-slate-700"
                              >
                                Fechar caixa
                              </button>
                            </div>

                            {usuariosDaEmpresaClicada.length === 0 ? (
                              <p className="text-xs text-slate-400">
                                Nenhum usuário cadastrado nesta empresa.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {usuariosDaEmpresaClicada.map((u) => {
                                  const jaVinculado = idsJaAutorizados.has(u.id);
                                  return (
                                    <div
                                      key={u.id}
                                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-slate-200"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-xs font-bold text-slate-800 truncate">
                                            {u.nome}
                                          </span>
                                          {u.role === 'collaborator' && (
                                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.2 rounded bg-[#2B547E]/10 text-[#2B547E]">
                                              Colaborador
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-slate-500 font-mono truncate">
                                          {u.email}
                                        </p>
                                      </div>

                                      {jaVinculado ? (
                                        <span className="text-[10px] font-semibold px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                          Já vinculado
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          disabled={vinculandoUsuarioDossie}
                                          onClick={() =>
                                            handleVincularUsuarioAoProjeto(dossieEmpModal, u.id)
                                          }
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-300 text-white transition shrink-0"
                                        >
                                          <Plus className="w-3 h-3" />
                                          Vincular
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Usuários encontrados diretamente pelo nome/e-mail */}
                        {!empresaSelecionadaDossie && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              Usuários disponíveis encontrados ({usuariosEncontrados.length})
                            </span>
                            {usuariosEncontrados.length === 0 ? (
                              <p className="text-xs text-slate-400">
                                {empresasEncontradas.length > 0
                                  ? 'Clique em uma empresa acima para visualizar e vincular seus usuários.'
                                  : `Nenhum usuário ou empresa encontrado para "${buscaUsuarioDossie}".`}
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                                {usuariosEncontrados.map((u) => {
                                  const externo = u.empresaId !== dossieEmpModal.empresaId;
                                  return (
                                    <div
                                      key={u.id}
                                      className="flex items-center justify-between gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50/70"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-xs font-bold text-slate-800 truncate">
                                            {u.nome}
                                          </span>
                                          {u.role === 'collaborator' && (
                                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.2 rounded bg-[#2B547E]/10 text-[#2B547E]">
                                              Colaborador
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-slate-500 truncate">
                                          {externo ? `Empresa: ${u.empresa}` : u.empresa}
                                        </p>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={vinculandoUsuarioDossie}
                                        onClick={() =>
                                          handleVincularUsuarioAoProjeto(dossieEmpModal, u.id)
                                        }
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-300 text-white transition shrink-0"
                                      >
                                        <Plus className="w-3 h-3" />
                                        Vincular
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Membros já vinculados ao projeto */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                      Vinculados ao projeto ({usuariosAutorizadosObra.length})
                    </span>

                    {usuariosAutorizadosObra.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Nenhum usuário ou colaborador vinculado a este empreendimento ainda. Use a pesquisa acima para adicionar.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {usuariosAutorizadosObra.map((u) => {
                          const isEmpresaExterna = u.empresaId !== dossieEmpModal.empresaId;
                          const isColab = u.role === 'collaborator';
                          const isAcessoTotalProprietario =
                            u.empresaId === dossieEmpModal.empresaId && u.acessoTotal !== false;

                          return (
                            <span
                              key={u.id}
                              className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border ${
                                isEmpresaExterna
                                  ? 'bg-amber-50/80 border-amber-200 text-slate-800'
                                  : 'bg-white border-slate-200 text-slate-700'
                              }`}
                            >
                              <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <strong>{u.nome}</strong>
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                  isEmpresaExterna
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-zinc-100 text-zinc-600'
                                }`}
                              >
                                {isEmpresaExterna ? `Empresa: ${u.empresa}` : u.empresa}
                              </span>
                              {isColab && (
                                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#2B547E]/10 text-[#2B547E]">
                                  Colaborador
                                </span>
                              )}
                              {isAcessoTotalProprietario && (
                                <span
                                  title="Acesso herdado da empresa proprietária"
                                  className="text-[10px] text-slate-400"
                                >
                                  (Acesso Total)
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDesvincularUsuarioDoProjeto(dossieEmpModal, u)}
                                title="Retirar acesso deste usuário neste projeto"
                                aria-label={`Retirar ${u.nome} do projeto`}
                                className="ml-1 p-0.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Filtro de Disciplina dentro do Empreendimento */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Arquivos Disponibilizados ({arqsFiltradosDossie.length})
                    </h4>

                    {disciplinasDesteEmp.length > 0 && (
                      <select
                        value={filtroDiscDossie}
                        onChange={(e) => setFiltroDiscDossie(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="TODAS">Todas as Disciplinas ({arqsDesteEmp.length})</option>
                        {disciplinasDesteEmp.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {arqsFiltradosDossie.length === 0 ? (
                    <div className="p-10 rounded-xl border border-dashed border-slate-300 text-center space-y-2">
                      <HardDrive className="w-7 h-7 text-slate-400 mx-auto" />
                      <p className="text-sm font-semibold text-slate-700">
                        Nenhum arquivo publicado neste empreendimento
                      </p>
                      <p className="text-xs text-slate-500">
                        Clique em "Publicar Arquivo Aqui" no topo para enviar plantas ou memoriais.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                      {arqsFiltradosDossie.map((arq) => {
                        const dataEnvio = formatarDataHoraEnvio(arq.enviadoEm);

                        return (
                          <div
                            key={arq.id}
                            className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 border border-zinc-200">
                                  {arq.revisao}
                                </span>
                                <BadgesArquivo arq={arq} vigente={vigentes.has(arq.id)} />
                                <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                  {arq.disciplina}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {arq.extensao} • {arq.tamanho} • {dataEnvio}
                                </span>
                              </div>
                              <p className="font-semibold text-sm text-slate-900">{arq.titulo}</p>
                              <p className="text-[11px] font-mono text-slate-400">
                                {arq.nomeArquivo}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => handleNotificarUsuariosDaObra(arq)}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                Notificar
                              </button>
                              <button
                                onClick={() => abrirDownload(arq)}
                                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                                title="Baixar arquivo"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleExcluirArquivo(arq)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200"
                                title="Remover arquivo"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end">
                  <button
                    onClick={() => setDossieEmpModal(null)}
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

      {/* MODAL: FORMULÁRIO COMPLETO DE CADASTRO / EDIÇÃO DE EMPRESA */}
      {formEmpresaOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editEmpresaId
                    ? 'Editar Cadastro da Empresa'
                    : 'Cadastro Completo de Empresa Cliente'}
                </h3>
                <p className="text-xs text-slate-400">
                  Apenas o Nome / Razão Social é obrigatório; preencha o restante conforme necessário.
                </p>
              </div>
              <button
                onClick={() => setFormEmpresaOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarEmpresa} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Razão Social / Nome Fantasia *
                  </label>
                  <input
                    type="text"
                    required
                    value={empCadastroNome}
                    onChange={(e) => setEmpCadastroNome(e.target.value)}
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
                    value={empCadastroCnpj}
                    onChange={(e) => setEmpCadastroCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Inscrição Estadual / Municipal
                  </label>
                  <input
                    type="text"
                    value={empCadastroIe}
                    onChange={(e) => setEmpCadastroIe(e.target.value)}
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
                    value={empCadastroResponsavel}
                    onChange={(e) => setEmpCadastroResponsavel(e.target.value)}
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
                    value={empCadastroTelefone}
                    onChange={(e) => setEmpCadastroTelefone(e.target.value)}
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
                    value={empCadastroEmail}
                    onChange={(e) => setEmpCadastroEmail(e.target.value)}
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
                    value={empCadastroEndereco}
                    onChange={(e) => setEmpCadastroEndereco(e.target.value)}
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
                    value={empCadastroCidade}
                    onChange={(e) => setEmpCadastroCidade(e.target.value)}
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
                    value={empCadastroObs}
                    onChange={(e) => setEmpCadastroObs(e.target.value)}
                    placeholder="Anotações de contrato, escopo ou preferências de entrega..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormEmpresaOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoEmpresa}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {salvandoEmpresa
                    ? 'Salvando...'
                    : editEmpresaId
                    ? 'Salvar Alterações'
                    : 'Cadastrar Empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FICHA COMPLETA DE CONSULTA DA EMPRESA */}
      {fichaEmpresaModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{fichaEmpresaModal.nome}</h3>
                <p className="text-xs text-slate-400">
                  Ficha Cadastral Completa • Grupo Precision
                </p>
              </div>
              <button
                onClick={() => setFichaEmpresaModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block">CNPJ / CPF</span>
                  <span className="font-semibold text-slate-800 font-mono">
                    {fichaEmpresaModal.cnpj || 'Não informado'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Inscrição Estadual / Municipal</span>
                  <span className="font-semibold text-slate-800">
                    {fichaEmpresaModal.inscricaoEstadual || 'Não informado'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Responsável
                  </span>
                  <span className="font-semibold text-slate-800">
                    {fichaEmpresaModal.responsavel || 'Não informado'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> Telefone / WhatsApp
                  </span>
                  <span className="font-semibold text-slate-800">
                    {fichaEmpresaModal.telefone || 'Não informado'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block">E-mail Corporativo</span>
                  <span className="font-semibold text-slate-800">
                    {fichaEmpresaModal.email || 'Não informado'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Endereço / Cidade
                  </span>
                  <span className="font-semibold text-slate-800">
                    {[fichaEmpresaModal.endereco, fichaEmpresaModal.cidade]
                      .filter(Boolean)
                      .join(' — ') || 'Não informado'}
                  </span>
                </div>
                {fichaEmpresaModal.observacoes && (
                  <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                    <span className="text-slate-400 block">Observações</span>
                    <p className="text-slate-700 mt-0.5">{fichaEmpresaModal.observacoes}</p>
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Empreendimentos Vinculados
                </h4>
                {empreendimentos.filter((o) => o.empresaId === fichaEmpresaModal.id).length ===
                0 ? (
                  <p className="text-xs text-slate-400">Nenhum empreendimento cadastrado.</p>
                ) : (
                  <div className="space-y-1.5">
                    {empreendimentos
                      .filter((o) => o.empresaId === fichaEmpresaModal.id)
                      .map((obra) => (
                        <div
                          key={obra.id}
                          className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 text-xs"
                        >
                          <span className="font-semibold text-slate-800">{obra.nomeObra}</span>
                          <span className="text-slate-500">
                            {obra.localizacao} • {obra.status}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Usuários com Acesso ao Portal
                </h4>
                {usuarios.filter((u) => u.empresaId === fichaEmpresaModal.id).length === 0 ? (
                  <p className="text-xs text-slate-400">Nenhum usuário cadastrado.</p>
                ) : (
                  <div className="space-y-1.5">
                    {usuarios
                      .filter((u) => u.empresaId === fichaEmpresaModal.id)
                      .map((usr) => (
                        <div
                          key={usr.id}
                          className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-slate-800">{usr.nome}</span>
                            <span className="text-slate-500 ml-2 font-mono">{usr.email}</span>
                          </div>
                          <span className="text-slate-500">
                            {formatarDataExpiracao(usr.expiraEm)}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => {
                    const emp = fichaEmpresaModal;
                    setFichaEmpresaModal(null);
                    abrirEdicaoEmpresa(emp);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-stone-100 text-zinc-800 hover:bg-stone-200/80"
                >
                  Editar Dados
                </button>
                <button
                  onClick={() => setFichaEmpresaModal(null)}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#27272A] hover:bg-zinc-700 text-white"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE EDIÇÃO DE PERMISSÕES, SENHA PROVISÓRIA E PRAZO */}
      {editUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Permissões, Senha & Prazo</h3>
                <p className="text-xs text-slate-400">
                  {editUserModal.nome} • {editUserModal.empresa}
                </p>
              </div>
              <button
                onClick={() => setEditUserModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Gestão de Senha do Usuário */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <KeyRound className="w-3.5 h-3.5 text-zinc-800" />
                  Senha do usuário</label>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Por segurança, senhas não ficam armazenadas. Envie o link oficial abaixo para o próprio usuário definir uma nova senha.
                </p>
                <button
                  type="button"
                  onClick={handleDispararResetOficialModal}
                  disabled={enviandoLinkResetModal}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-white hover:bg-stone-100 text-[#7F091A] border border-stone-200 transition flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {enviandoLinkResetModal
                    ? 'Enviando link oficial...'
                    : 'Enviar Link Oficial de Redefinição ao Usuário'}
                </button>
              </div>

              {/* Remanejamento de Empresa Vinculada */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Empresa Vinculada
                </label>
                <select
                  value={editUserEmpresaId}
                  onChange={(e) => {
                    const novaEmp = e.target.value;
                    setEditUserEmpresaId(novaEmp);
                    if (novaEmp !== editUserModal.empresaId) {
                      setEditManterProjetosVigentes('MANTER');
                    }
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nome}
                    </option>
                  ))}
                </select>

                {editUserEmpresaId && editUserEmpresaId !== editUserModal.empresaId && (
                  <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 space-y-2">
                    <p className="text-[11px] font-semibold text-amber-900 leading-snug">
                      Você está remanejando este usuário de <strong>{editUserModal.empresa}</strong> para{' '}
                      <strong>{empresas.find((e) => e.id === editUserEmpresaId)?.nome}</strong>. O que fazer com os acessos nos projetos vigentes?
                    </p>
                    <label className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="remanejarProjetos"
                        checked={editManterProjetosVigentes === 'MANTER'}
                        onChange={() => setEditManterProjetosVigentes('MANTER')}
                        className="mt-0.5 text-[#2B547E]"
                      />
                      <span>
                        <strong>Permanecem:</strong> manter acesso aos projetos em que já atua
                      </span>
                    </label>
                    <label className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="remanejarProjetos"
                        checked={editManterProjetosVigentes === 'EXPIRAR'}
                        onChange={() => setEditManterProjetosVigentes('EXPIRAR')}
                        className="mt-0.5 text-[#2B547E]"
                      />
                      <span>
                        <strong>Expiram:</strong> revogar acessos aos projetos anteriores
                      </span>
                    </label>
                  </div>
                )}
              </div>

              {/* Perfil de Permissão */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <label className="block text-xs font-bold text-slate-800">
                  Perfil de Permissão no Portal
                </label>
                <select
                  value={editUserRole}
                  onChange={(e) => {
                    const r = e.target.value;
                    setEditUserRole(r);
                    if (r !== 'collaborator') setEditDisciplinasPermitidas([]);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="client">Cliente (Visualizar e Baixar Arquivos)</option>
                  <option value="collaborator">Colaborador (Visualizar, Baixar e Enviar Arquivos)</option>
                          <option value="hr">RH / Departamento Pessoal (Acesso exclusivo ao Módulo RH)</option>
                </select>
              </div>

              {editUserRole === 'collaborator' && (
                <div className="p-3 rounded-xl bg-[#2B547E]/5 border border-[#2B547E]/20 space-y-2">
                  <label className="block text-xs font-bold text-[#2B547E] uppercase tracking-wider">
                    Categorias / Disciplinas Globais (Todos os Projetos)
                  </label>
                  <label className="flex items-start gap-2 text-xs font-semibold text-slate-900 p-1.5 rounded bg-white border border-[#2B547E]/20 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editTodasDisciplinas}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEditTodasDisciplinas(checked);
                        if (checked) setEditDisciplinasPermitidas([]);
                      }}
                      className="mt-0.5 rounded text-[#2B547E]"
                    />
                    <span>
                      Todas as categorias (inclusive as futuras) + acesso ao módulo de Certidões
                    </span>
                  </label>
                  {!editTodasDisciplinas && (
                    <>
                      <p className="text-[11px] text-slate-600 leading-snug">
                        Marque as categorias que este colaborador atende em <strong>todos os projetos</strong> (ex.: Topografia).
                      </p>
                      <div className="space-y-1 max-h-32 overflow-y-auto pt-1">
                        {disciplinas.map((d) => (
                          <label
                            key={d.id}
                            className="flex items-center gap-2 text-xs text-slate-800 p-1 rounded hover:bg-white cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={editDisciplinasPermitidas.includes(d.nome)}
                              onChange={() =>
                                setEditDisciplinasPermitidas((prev) =>
                                  prev.includes(d.nome)
                                    ? prev.filter((item) => item !== d.nome)
                                    : [...prev, d.nome]
                                )
                              }
                              className="rounded text-[#2B547E]"
                            />
                            <span>{d.nome}</span>
                          </label>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Ajuste de Prazo */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Validade Atual: {formatarDataExpiracao(editUserModal.expiraEm)}
                </label>
                <select
                  value={editPrazoModo}
                  onChange={(e) => setEditPrazoModo(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="MANTER">Manter prazo atual</option>
                  <option value="PERMANENTE">Tornar Permanente (Sem expiração)</option>
                  <option value="30">Renovar por +30 dias a partir de hoje</option>
                  <option value="60">Renovar por +60 dias a partir de hoje</option>
                  <option value="90">Renovar por +90 dias (3 meses) a partir de hoje</option>
                  <option value="CUSTOM">Definir nova data específica...</option>
                </select>
                {editPrazoModo === 'CUSTOM' && (
                  <input
                    type="date"
                    value={editDataCustom}
                    onChange={(e) => setEditDataCustom(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                )}
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  checked={editAcessoTotal === true}
                  onChange={() => setEditAcessoTotal(true)}
                  className="mt-1 text-zinc-800"
                />
                <span className="text-xs font-bold text-slate-900">
                  Acesso Total (Todos os Empreendimentos)
                </span>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  checked={editAcessoTotal === false}
                  onChange={() => setEditAcessoTotal(false)}
                  className="mt-1 text-zinc-800"
                />
                <span className="text-xs font-bold text-slate-900">
                  Acesso Restrito (Selecionar Obras)
                </span>
              </label>

              {!editAcessoTotal && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 max-h-40 overflow-y-auto">
                  {empreendimentos
                    .filter((emp) => emp.empresaId === editUserEmpresaId)
                    .map((emp) => (
                      <label
                        key={emp.id}
                        className="flex items-center gap-2.5 text-xs font-medium text-slate-800 p-1.5 rounded hover:bg-white cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={editEmpsPermitidos.includes(emp.id)}
                          onChange={() => toggleEmpPermitidoEdicao(emp.id)}
                          className="rounded text-zinc-800"
                        />
                        <span>{emp.nomeObra}</span>
                      </label>
                    ))}
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleExcluirUsuario(editUserModal)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir Usuário
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditUserModal(null)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                <button
                  onClick={handleSalvarPermissoes}
                  disabled={salvandoPermissoes}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {salvandoPermissoes ? 'Salvando...' : 'Salvar Alterações'}
                </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   PAINEL DO CLIENTE (SIDEBAR LATERAL COM ITENS = PROJETOS E SUBITENS = DISCIPLINAS)
============================================================================ */
function ClientDashboard({ userProfile, onLogout }) {
  const isColaborador = userProfile.role === 'collaborator';
  const [empreendimentos, setEmpreendimentos] = useState([]);
  const [arquivos, setArquivos] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [clientSection, setClientSection] = useState('PROJETOS'); // 'PROJETOS' | 'CERTIDOES'
  const [selectedEmp, setSelectedEmp] = useState('TODOS');
  const [selectedDisc, setSelectedDisc] = useState('TODAS');
  const [selectedExt, setSelectedExt] = useState('TODAS');
  const [expandedEmps, setExpandedEmps] = useState({});
  const [expandedDiscs, setExpandedDiscs] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal de envio de arquivo pelo Colaborador
  const [uploadColabOpen, setUploadColabOpen] = useState(false);
  const [colabEmpId, setColabEmpId] = useState('');
  const [colabTitulo, setColabTitulo] = useState('');
  const [colabDisciplina, setColabDisciplina] = useState('');
  const [colabRevisao, setColabRevisao] = useState('R00');
  const [colabFile, setColabFile] = useState(null);
  const [colabUploading, setColabUploading] = useState(false);

  const hasTodasDisciplinas = isColaborador && Boolean(userProfile.todasDisciplinas);

  // Dados e Modais de Gestão Operacional do Colaborador (Novo Empreendimento, Novo Usuário, Alocar Usuário em Projeto)
  const isColabGestor =
    isColaborador &&
    (hasTodasDisciplinas ||
      (Array.isArray(userProfile.disciplinasPermitidas) &&
        userProfile.disciplinasPermitidas.length > 0));

  const [empresasColab, setEmpresasColab] = useState([]);
  const [usuariosColab, setUsuariosColab] = useState([]);

  // Modal Nova Empresa (Colaborador)
  const [colabNovaEmpresaOpen, setColabNovaEmpresaOpen] = useState(false);
  const [cEmpNome, setCEmpNome] = useState('');
  const [cEmpCnpj, setCEmpCnpj] = useState('');
  const [cEmpIe, setCEmpIe] = useState('');
  const [cEmpResponsavel, setCEmpResponsavel] = useState('');
  const [cEmpEmail, setCEmpEmail] = useState('');
  const [cEmpTelefone, setCEmpTelefone] = useState('');
  const [cEmpEndereco, setCEmpEndereco] = useState('');
  const [cEmpCidade, setCEmpCidade] = useState('');
  const [cEmpObs, setCEmpObs] = useState('');
  const [colabSalvandoEmpresa, setColabSalvandoEmpresa] = useState(false);

  // Modal Novo Empreendimento (Colaborador)
  const [colabNovoEmpOpen, setColabNovoEmpOpen] = useState(false);
  const [colabEmpEmpresaId, setColabEmpEmpresaId] = useState('');
  const [colabEmpNome, setColabEmpNome] = useState('');
  const [colabEmpLocal, setColabEmpLocal] = useState('');
  const [colabEmpStatus, setColabEmpStatus] = useState('Em Andamento');
  const [colabSalvandoEmp, setColabSalvandoEmp] = useState(false);

  // Modal Novo Usuário (Colaborador)
  const [colabNovoUserOpen, setColabNovoUserOpen] = useState(false);
  const [cUserEmpresaId, setCUserEmpresaId] = useState('');
  const [cUserNome, setCUserNome] = useState('');
  const [cUserCargo, setCUserCargo] = useState('');
  const [cUserRole, setCUserRole] = useState('client');
  const [cUserEmail, setCUserEmail] = useState('');
  const [cUserSenha, setCUserSenha] = useState('');
  const [cUserAcessoTotal, setCUserAcessoTotal] = useState(true);
  const [cUserEmpsPermitidos, setCUserEmpsPermitidos] = useState([]);
  const [cUserPrazoDias, setCUserPrazoDias] = useState('PERMANENTE');
  const [cUserDataCustom, setCUserDataCustom] = useState('');
  const [colabSalvandoUser, setColabSalvandoUser] = useState(false);

  // Modal Alocar Usuário em Projeto (Colaborador)
  const [colabAlocarOpen, setColabAlocarOpen] = useState(false);
  const [colabAlocarEmpId, setColabAlocarEmpId] = useState('');
  const [colabAlocarBusca, setColabAlocarBusca] = useState('');
  const [colabVinculando, setColabVinculando] = useState(false);

  const carregarPortalCliente = useCallback(async () => {
    setLoading(true);
    try {
      const mapaEmps = new Map();

      if (userProfile.empresaId && userProfile.acessoTotal === true) {
        const qEmpsProprios = query(
          collection(db, 'empreendimentos'),
          where('empresaId', '==', userProfile.empresaId)
        );
        const snapEmpsProprios = await getDocs(qEmpsProprios);
        snapEmpsProprios.docs.forEach((d) => {
          mapaEmps.set(d.id, { id: d.id, ...d.data() });
        });
      }

      const permitidos = Array.isArray(userProfile.empreendimentosPermitidos)
        ? userProfile.empreendimentosPermitidos
        : [];

      for (const empId of permitidos) {
        if (!mapaEmps.has(empId)) {
          try {
            const empSnap = await getDoc(doc(db, 'empreendimentos', empId));
            if (empSnap.exists()) {
              mapaEmps.set(empSnap.id, { id: empSnap.id, ...empSnap.data() });
            }
          } catch (e) {
            console.warn('Sem permissão ou projeto não encontrado:', empId, e);
          }
        }
      }

      const todasDiscsUser =
        userProfile.role === 'collaborator' && Boolean(userProfile.todasDisciplinas);
      const discsGlobaisColab =
        userProfile.role === 'collaborator' && Array.isArray(userProfile.disciplinasPermitidas)
          ? userProfile.disciplinasPermitidas
          : [];

      if (todasDiscsUser || discsGlobaisColab.length > 0) {
        try {
          const snapTodosEmps = await getDocs(collection(db, 'empreendimentos'));
          snapTodosEmps.docs.forEach((d) => {
            mapaEmps.set(d.id, { id: d.id, ...d.data() });
          });
        } catch (e) {
          console.warn('Erro ao listar empreendimentos para colaborador por categoria:', e);
        }
      }

      const listaEmps = Array.from(mapaEmps.values()).sort((a, b) =>
        (a.nomeObra || '').localeCompare(b.nomeObra || '', 'pt-BR')
      );
      setEmpreendimentos(listaEmps);

      if (listaEmps.length > 0) {
        setExpandedEmps((prev) =>
          Object.keys(prev).length > 0 ? prev : { [listaEmps[0].id]: true }
        );
      }

      const idsPermitidos = listaEmps.map((e) => e.id);

      const discsColabFiltro =
        userProfile.role === 'collaborator' &&
        Array.isArray(userProfile.disciplinasPermitidas) &&
        userProfile.disciplinasPermitidas.length > 0
          ? userProfile.disciplinasPermitidas
          : null;

      if (todasDiscsUser) {
        const snapAllArqs = await getDocs(collection(db, 'arquivos'));
        const listaAllArqs = snapAllArqs.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.enviadoEm?.seconds || 0) - (a.enviadoEm?.seconds || 0));
        setArquivos(listaAllArqs);
      } else if (discsColabFiltro) {
        const mapaArqsGlobal = new Map();
        for (let i = 0; i < discsColabFiltro.length; i += 10) {
          const loteDisc = discsColabFiltro.slice(i, i + 10);
          const qDisc = query(
            collection(db, 'arquivos'),
            where('disciplina', 'in', loteDisc)
          );
          const snapDisc = await getDocs(qDisc);
          snapDisc.docs.forEach((d) => mapaArqsGlobal.set(d.id, { id: d.id, ...d.data() }));
        }
        const qProprios = query(
          collection(db, 'arquivos'),
          where('enviadoPorId', '==', userProfile.id)
        );
        const snapProprios = await getDocs(qProprios);
        snapProprios.docs.forEach((d) => mapaArqsGlobal.set(d.id, { id: d.id, ...d.data() }));

        const listaGlobal = Array.from(mapaArqsGlobal.values()).sort(
          (a, b) => (b.enviadoEm?.seconds || 0) - (a.enviadoEm?.seconds || 0)
        );
        setArquivos(listaGlobal);
      } else if (idsPermitidos.length > 0) {
        const listaArqs = [];
        for (let i = 0; i < idsPermitidos.length; i += 10) {
          const lote = idsPermitidos.slice(i, i + 10);
          const qArqs = query(
            collection(db, 'arquivos'),
            where('empreendimentoId', 'in', lote)
          );
          const snapArqs = await getDocs(qArqs);
          snapArqs.docs.forEach((d) => {
            listaArqs.push({ id: d.id, ...d.data() });
          });
        }
        listaArqs.sort((a, b) => (b.enviadoEm?.seconds || 0) - (a.enviadoEm?.seconds || 0));
        setArquivos(listaArqs);
      } else {
        setArquivos([]);
      }

      if (userProfile.role === 'collaborator') {
        const snapDiscs = await getDocs(collection(db, 'disciplinas'));
        let listaDiscs = snapDiscs.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (listaDiscs.length === 0) {
          listaDiscs = DISCIPLINAS_PADRAO.map((nome, idx) => ({ id: String(idx), nome }));
        }
        listaDiscs.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
        setDisciplinas(listaDiscs);
        setColabDisciplina((atual) => atual || listaDiscs[0]?.nome || 'Geral / Implantação');

        if (todasDiscsUser || discsGlobaisColab.length > 0) {
          try {
            const [snapEmpsAll, snapUsersAll] = await Promise.all([
              getDocs(collection(db, 'empresas')),
              getDocs(query(collection(db, 'users'), where('role', 'in', ['client', 'collaborator']))),
            ]);
            const lEmpsAll = snapEmpsAll.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
            const lUsersAll = snapUsersAll.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
            setEmpresasColab(lEmpsAll);
            setUsuariosColab(lUsersAll);
          } catch (gestErr) {
            console.warn('Erro ao carregar empresas/usuários para colaborador gestor:', gestErr);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userProfile]);

  useEffect(() => {
    carregarPortalCliente();
  }, [carregarPortalCliente]);

  const calcExpiracaoColab = (modo, dataCustom) => {
    if (modo === 'PERMANENTE') return null;
    if (modo === 'CUSTOM') {
      if (!dataCustom) return null;
      return Timestamp.fromDate(new Date(`${dataCustom}T23:59:59`));
    }
    const d = new Date();
    d.setDate(d.getDate() + parseInt(modo, 10));
    return Timestamp.fromDate(d);
  };

  const abrirModalNovaEmpresaColab = () => {
    setCEmpNome('');
    setCEmpCnpj('');
    setCEmpIe('');
    setCEmpResponsavel('');
    setCEmpEmail('');
    setCEmpTelefone('');
    setCEmpEndereco('');
    setCEmpCidade('');
    setCEmpObs('');
    setColabNovaEmpresaOpen(true);
  };

  const handleSalvarEmpresaColab = async (e) => {
    e.preventDefault();
    if (!cEmpNome.trim()) {
      notify('Informe a Razão Social / Nome Fantasia da empresa.');
      return;
    }
    setColabSalvandoEmpresa(true);
    try {
      const novaEmpRef = await addDoc(collection(db, 'empresas'), {
        nome: cEmpNome.trim(),
        cnpj: cEmpCnpj.trim(),
        inscricaoEstadual: cEmpIe.trim(),
        responsavel: cEmpResponsavel.trim(),
        email: cEmpEmail.trim(),
        telefone: cEmpTelefone.trim(),
        endereco: cEmpEndereco.trim(),
        cidade: cEmpCidade.trim(),
        observacoes: cEmpObs.trim(),
        criadoPorId: userProfile.id,
        criadoPorNome: userProfile.nome,
        criadoEm: serverTimestamp(),
      });
      setColabNovaEmpresaOpen(false);
      await carregarPortalCliente();
      setColabEmpEmpresaId(novaEmpRef.id);
      setCUserEmpresaId(novaEmpRef.id);
      notify(`Empresa "${cEmpNome.trim()}" cadastrada com sucesso!`);
    } catch (err) {
      console.error('Erro ao cadastrar empresa (colaborador):', err);
      notify('Erro ao cadastrar empresa: ' + (err.message || err.code));
    } finally {
      setColabSalvandoEmpresa(false);
    }
  };

  const abrirModalNovoEmpreendimentoColab = () => {
    setColabEmpEmpresaId(empresasColab[0]?.id || userProfile.empresaId || '');
    setColabEmpNome('');
    setColabEmpLocal('');
    setColabEmpStatus('Em Andamento');
    setColabNovoEmpOpen(true);
  };

  const handleSalvarEmpreendimentoColab = async (e) => {
    e.preventDefault();
    if (!colabEmpEmpresaId || !colabEmpNome.trim()) {
      notify('Selecione a empresa cliente e informe o nome do empreendimento.');
      return;
    }
    setColabSalvandoEmp(true);
    try {
      const empObj = empresasColab.find((item) => item.id === colabEmpEmpresaId);
      const novoDoc = await addDoc(collection(db, 'empreendimentos'), {
        empresaId: colabEmpEmpresaId,
        empresaNome: empObj ? empObj.nome : '',
        nomeObra: colabEmpNome.trim(),
        localizacao: colabEmpLocal.trim(),
        status: colabEmpStatus,
        criadoPorId: userProfile.id,
        criadoPorNome: userProfile.nome,
        criadoEm: serverTimestamp(),
      });
      setColabNovoEmpOpen(false);
      setColabEmpNome('');
      setColabEmpLocal('');
      await carregarPortalCliente();
      setSelectedEmp(novoDoc.id);
      notify('Empreendimento cadastrado com sucesso!');
    } catch (err) {
      console.error('Erro ao cadastrar empreendimento (colaborador):', err);
      notify('Erro ao cadastrar empreendimento: ' + (err.message || err.code));
    } finally {
      setColabSalvandoEmp(false);
    }
  };

  const abrirModalNovoUsuarioColab = () => {
    setCUserEmpresaId(empresasColab[0]?.id || userProfile.empresaId || '');
    setCUserNome('');
    setCUserCargo('');
    setCUserRole('client');
    setCUserEmail('');
    setCUserSenha('');
    setCUserAcessoTotal(true);
    setCUserEmpsPermitidos([]);
    setCUserPrazoDias('PERMANENTE');
    setCUserDataCustom('');
    setColabNovoUserOpen(true);
  };

  const handleCriarUsuarioColab = async (e) => {
    e.preventDefault();
    if (!cUserEmpresaId) {
      notify('Selecione a empresa vinculada ao usuário.');
      return;
    }
    if (cUserSenha.length < 6) {
      notify('A senha provisória deve ter no mínimo 6 caracteres.');
      return;
    }
    if (!cUserAcessoTotal && cUserEmpsPermitidos.length === 0) {
      notify('Selecione ao menos um empreendimento permitido ou marque "Acesso Total".');
      return;
    }
    if (cUserPrazoDias === 'CUSTOM' && !cUserDataCustom) {
      notify('Informe a data limite de expiração.');
      return;
    }

    setColabSalvandoUser(true);
    try {
      const empresaObj = empresasColab.find((emp) => emp.id === cUserEmpresaId);
      const expiraEmTimestamp = calcExpiracaoColab(cUserPrazoDias, cUserDataCustom);
      const emailLimpo = cUserEmail.trim();
      let targetUid = null;

      try {
        const cred = await createUserWithEmailAndPassword(secondaryAuth, emailLimpo, cUserSenha);
        targetUid = cred.user.uid;
        await signOut(secondaryAuth);
      } catch (authErr) {
        if (authErr.code === 'auth/email-already-in-use') {
          try {
            const adminToken = await auth.currentUser.getIdToken();
            const apiRes = await fetch('/api/manage-user', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${adminToken}`,
              },
              body: JSON.stringify({
                action: 'ensure-auth-user',
                email: emailLimpo,
                password: cUserSenha,
                displayName: cUserNome.trim(),
              }),
            });
            if (apiRes.ok) {
              const apiData = await apiRes.json();
              targetUid = apiData.uid;
            }
          } catch (apiErr) {
            console.warn('API manage-user indisponível:', apiErr);
          }

          if (!targetUid) {
            try {
              const existingCred = await signInWithEmailAndPassword(
                secondaryAuth,
                emailLimpo,
                cUserSenha
              );
              targetUid = existingCred.user.uid;
              await signOut(secondaryAuth);
            } catch (signInErr) {
              throw new Error(
                'Este e-mail já possui um login ativo no Firebase Authentication com outra senha. Utilize a senha anterior ou solicite ao administrador.'
              );
            }
          }
        } else {
          throw authErr;
        }
      }

      await setDoc(doc(db, 'users', targetUid), {
        nome: cUserNome.trim(),
        cargo: cUserCargo.trim(),
        empresaId: cUserEmpresaId,
        empresa: empresaObj ? empresaObj.nome : '',
        email: emailLimpo,
        role: cUserRole,
        acessoTotal: cUserAcessoTotal,
        empreendimentosPermitidos: cUserEmpsPermitidos,
        disciplinasPermitidas: [],
        expiraEm: expiraEmTimestamp,
        criadoPorId: userProfile.id,
        criadoPorNome: userProfile.nome,
        criadoEm: serverTimestamp(),
      });

      setColabNovoUserOpen(false);
      await carregarPortalCliente();
      notify(`Usuário "${cUserNome.trim()}" cadastrado com sucesso!`);
    } catch (err) {
      console.error('Erro ao cadastrar usuário (colaborador):', err);
      notify('Erro ao cadastrar usuário: ' + (err.message || err.code));
    } finally {
      setColabSalvandoUser(false);
    }
  };

  const abrirModalAlocarColab = () => {
    const obraDefault =
      selectedEmp !== 'TODOS' ? selectedEmp : empreendimentos[0]?.id || '';
    setColabAlocarEmpId(obraDefault);
    setColabAlocarBusca('');
    setColabAlocarOpen(true);
  };

  const handleVincularUsuarioColab = async (empObj, userObj) => {
    if (!empObj || !userObj) return;
    setColabVinculando(true);
    try {
      const listaAtual = Array.isArray(userObj.empreendimentosPermitidos)
        ? userObj.empreendimentosPermitidos
        : [];
      const novaLista = [...new Set([...listaAtual, empObj.id])];
      await updateDoc(doc(db, 'users', userObj.id), {
        empreendimentosPermitidos: novaLista,
      });
      setUsuariosColab((prev) =>
        prev.map((u) =>
          u.id === userObj.id ? { ...u, empreendimentosPermitidos: novaLista } : u
        )
      );
      notify(`"${userObj.nome}" (${userObj.empresa}) alocado em "${empObj.nomeObra}"!`);
    } catch (err) {
      console.error('Erro ao alocar usuário:', err);
      notify('Erro ao alocar usuário: ' + (err.message || err.code));
    } finally {
      setColabVinculando(false);
    }
  };

  const handleDesvincularUsuarioColab = async (empObj, userObj) => {
    if (!empObj || !userObj) return;
    const isPropTotal = userObj.empresaId === empObj.empresaId && userObj.acessoTotal !== false;
    if (
      !window.confirm(
        `Remover o acesso de "${userObj.nome}" ao projeto "${empObj.nomeObra}"?`
      )
    ) {
      return;
    }
    setColabVinculando(true);
    try {
      const listaAtual = Array.isArray(userObj.empreendimentosPermitidos)
        ? userObj.empreendimentosPermitidos
        : [];
      if (isPropTotal) {
        const outros = empreendimentos
          .filter((o) => o.empresaId === empObj.empresaId && o.id !== empObj.id)
          .map((o) => o.id);
        const novaLista = [...new Set([...listaAtual.filter((id) => id !== empObj.id), ...outros])];
        await updateDoc(doc(db, 'users', userObj.id), {
          acessoTotal: false,
          empreendimentosPermitidos: novaLista,
        });
        setUsuariosColab((prev) =>
          prev.map((u) =>
            u.id === userObj.id
              ? { ...u, acessoTotal: false, empreendimentosPermitidos: novaLista }
              : u
          )
        );
      } else {
        const novaLista = listaAtual.filter((id) => id !== empObj.id);
        await updateDoc(doc(db, 'users', userObj.id), {
          empreendimentosPermitidos: novaLista,
        });
        setUsuariosColab((prev) =>
          prev.map((u) =>
            u.id === userObj.id ? { ...u, empreendimentosPermitidos: novaLista } : u
          )
        );
      }
      notify(`Acesso de "${userObj.nome}" removido deste projeto.`);
    } catch (err) {
      console.error('Erro ao remover acesso:', err);
      notify('Erro ao remover acesso: ' + (err.message || err.code));
    } finally {
      setColabVinculando(false);
    }
  };

  const abrirModalUploadColaborador = () => {
    const obraInicial =
      selectedEmp !== 'TODOS' ? selectedEmp : empreendimentos[0]?.id || '';
    setColabEmpId(obraInicial);
    setColabTitulo('');
    const discsPermitidasUser =
      !hasTodasDisciplinas &&
      Array.isArray(userProfile.disciplinasPermitidas) &&
      userProfile.disciplinasPermitidas.length > 0
        ? userProfile.disciplinasPermitidas
        : null;
    setColabDisciplina(
      discsPermitidasUser
        ? discsPermitidasUser.includes(selectedDisc)
          ? selectedDisc
          : discsPermitidasUser[0]
        : selectedDisc !== 'TODAS'
        ? selectedDisc
        : disciplinas[0]?.nome || 'Geral / Implantação'
    );
    setColabRevisao('R00');
    setColabFile(null);
    setUploadColabOpen(true);
  };

  const handleUploadColaborador = async (e) => {
    e.preventDefault();
    if (!colabEmpId || !colabFile) {
      notify('Selecione o empreendimento e o arquivo.');
      return;
    }

    const empObj = empreendimentos.find((item) => item.id === colabEmpId);
    if (!empObj) {
      notify('Você não tem permissão para publicar neste empreendimento.');
      return;
    }

    const erroArquivo = validarArquivo(colabFile);
    if (erroArquivo) {
      notify(erroArquivo);
      return;
    }

    const tituloFinal = (colabTitulo.trim() || colabFile.name).toLowerCase();
    const revisaoFinal = mascararRevisaoNumerica(colabRevisao);
    const numNovaRevColab = rankRevisao(revisaoFinal);
    const revsExistentesColab = arquivos.filter(
      (a) =>
        a.empreendimentoId === colabEmpId &&
        a.disciplina === (colabDisciplina || 'Geral') &&
        (a.titulo || '').trim().toLowerCase() === tituloFinal
    );
    if (revsExistentesColab.length > 0) {
      const maiorRevColab = Math.max(...revsExistentesColab.map((a) => rankRevisao(a.revisao)));
      if (numNovaRevColab <= maiorRevColab) {
        const proximaSugeridaColab = 'R' + String(maiorRevColab + 1).padStart(2, '0');
        notify(
          `Erro: a revisão deve seguir ordem crescente. A maior revisão deste documento é R${String(maiorRevColab).padStart(2, '0')}; informe uma revisão superior (ex.: ${proximaSugeridaColab}).`
        );
        return;
      }
    }

    setColabUploading(true);
    try {
      const extensao = colabFile.name.split('.').pop();
      const nomeLimpo = colabFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const caminhoStorage = `${empObj.empresaId}/${colabEmpId}/${Date.now()}_${nomeLimpo}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(caminhoStorage, colabFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(caminhoStorage);

      const tamanhoMB = (colabFile.size / (1024 * 1024)).toFixed(2) + ' MB';
      const assinaturaColaborador = `${userProfile.nome} (${userProfile.empresa})`;

      const docArqRef = await addDoc(collection(db, 'arquivos'), {
        empreendimentoId: colabEmpId,
        empreendimentoNome: empObj.nomeObra,
        empresaId: empObj.empresaId,
        empresaNome: empObj.empresaNome,
        titulo: colabTitulo.trim() || colabFile.name,
        disciplina: colabDisciplina || 'Geral',
        revisao: revisaoFinal,
        nomeArquivo: colabFile.name,
        extensao: extensao.toUpperCase(),
        tamanho: tamanhoMB,
        storagePath: caminhoStorage,
        storageUrl: publicData.publicUrl,
        enviadoPorId: userProfile.id,
        enviadoPorNome: assinaturaColaborador,
        enviadoPorRole: 'collaborator',
        enviadoEm: serverTimestamp(),
      });

      await addDoc(collection(db, 'historico_entregas'), {
        arquivoIdOriginal: docArqRef.id,
        empresaNome: empObj.empresaNome,
        empreendimentoNome: empObj.nomeObra,
        titulo: colabTitulo.trim() || colabFile.name,
        disciplina: colabDisciplina || 'Geral',
        revisao: revisaoFinal,
        nomeArquivoOriginal: colabFile.name,
        tamanho: tamanhoMB,
        usuariosLiberados: `Enviado pelo Colaborador: ${assinaturaColaborador}`,
        statusArquivo: 'Ativo no Portal',
        dataPublicacao: serverTimestamp(),
      });

      setUploadColabOpen(false);
      setColabTitulo('');
      setColabFile(null);
      await carregarPortalCliente();
      notify('Arquivo enviado e publicado no empreendimento com sucesso!');
    } catch (err) {
      console.error('Erro upload colaborador:', err);
      notify('Erro ao enviar arquivo: ' + (err.message || err.code));
    } finally {
      setColabUploading(false);
    }
  };

  const handleExcluirArquivoColaborador = async (arq) => {
    if (!arq || arq.enviadoPorId !== userProfile.id) {
      notify('Você só pode excluir arquivos enviados por você mesmo.');
      return;
    }
    if (
      !window.confirm(
        `Deseja realmente excluir o arquivo "${arq.titulo}" (${arq.revisao})?\n\nO arquivo será removido do empreendimento para que você possa reenviá-lo corrigido.`
      )
    ) {
      return;
    }

    try {
      if (arq.storagePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([arq.storagePath]);
      }
      await deleteDoc(doc(db, 'arquivos', arq.id));

      // Apenas o Admin lê/atualiza historico_entregas; para colaborador, não executa leitura bloqueada pelas rules
      if (userProfile.role === 'admin') {
        const qHist = query(
          collection(db, 'historico_entregas'),
          where('arquivoIdOriginal', '==', arq.id)
        );
        const snapHist = await getDocs(qHist);
        for (const hDoc of snapHist.docs) {
          await updateDoc(doc(db, 'historico_entregas', hDoc.id), {
            statusArquivo: 'Removido pelo Colaborador',
            expurgadoEm: serverTimestamp(),
          });
        }
      }

      setArquivos((prev) => prev.filter((item) => item.id !== arq.id));
      notify(`Arquivo "${arq.titulo}" excluído com sucesso.`);
    } catch (err) {
      console.error('Erro ao excluir arquivo do colaborador:', err);
      notify('Erro ao excluir arquivo: ' + (err.message || err.code));
    }
  };

  const handleDownloadComProtocolo = async (arq) => {
    const liberado = await abrirDownload(arq);
    if (!liberado) return;
    try {
      await addDoc(collection(db, 'logs_download'), {
        arquivoId: arq.id,
        arquivoNome: `${arq.titulo} (${arq.revisao})`,
        empreendimentoNome: arq.empreendimentoNome,
        clienteId: userProfile.id,
        clienteNome: `${userProfile.empresa} - ${userProfile.nome}`,
        baixadoEm: serverTimestamp(),
      });
    } catch (err) {
      console.error('Erro ao registrar protocolo:', err);
    }
  };

  const toggleExpandEmp = (empId) => {
    setExpandedEmps((prev) => ({
      ...prev,
      [empId]: !prev[empId],
    }));
  };

  const toggleExpandDisc = (chaveDisc) => {
    setExpandedDiscs((prev) => ({
      ...prev,
      [chaveDisc]: !prev[chaveDisc],
    }));
  };

  const selecionarTodosProjetos = () => {
    setClientSection('PROJETOS');
    setSelectedEmp('TODOS');
    setSelectedDisc('TODAS');
    setSelectedExt('TODAS');
    setMobileMenuOpen(false);
  };

  const selecionarEmpreendimento = (empId) => {
    setClientSection('PROJETOS');
    setSelectedEmp(empId);
    setSelectedDisc('TODAS');
    setSelectedExt('TODAS');
    setExpandedEmps((prev) => ({ ...prev, [empId]: true }));
    setMobileMenuOpen(false);
  };

  const selecionarDisciplina = (empId, discNome) => {
    setClientSection('PROJETOS');
    setSelectedEmp(empId);
    setSelectedDisc(discNome);
    setSelectedExt('TODAS');
    setExpandedEmps((prev) => ({ ...prev, [empId]: true }));
    setExpandedDiscs((prev) => ({ ...prev, [`${empId}::${discNome}`]: true }));
    setMobileMenuOpen(false);
  };

  const selecionarExtensao = (empId, discNome, extNome) => {
    setClientSection('PROJETOS');
    setSelectedEmp(empId);
    setSelectedDisc(discNome);
    setSelectedExt(extNome);
    setExpandedEmps((prev) => ({ ...prev, [empId]: true }));
    setExpandedDiscs((prev) => ({ ...prev, [`${empId}::${discNome}`]: true }));
    setMobileMenuOpen(false);
  };

  const [mostrarAnteriores, setMostrarAnteriores] = useState(false);
  const [selectedArqIds, setSelectedArqIds] = useState([]);
  const [baixandoLote, setBaixandoLote] = useState(false);
  const vigentes = useMemo(() => calcularVigentes(arquivos), [arquivos]);

  const arquivosBaseEscopo = useMemo(() => {
    return arquivos.filter((arq) => {
      const matchEmp = selectedEmp === 'TODOS' || arq.empreendimentoId === selectedEmp;
      const matchDisc = selectedDisc === 'TODAS' || arq.disciplina === selectedDisc;
      const matchVigencia = mostrarAnteriores || vigentes.has(arq.id);
      return matchEmp && matchDisc && matchVigencia;
    });
  }, [arquivos, selectedEmp, selectedDisc, mostrarAnteriores, vigentes]);

  const extensoesDisponiveisEscopo = useMemo(() => {
    const counts = {};
    arquivosBaseEscopo.forEach((a) => {
      const ext = (a.extensao || a.nomeArquivo?.split('.').pop() || 'OUTROS').toUpperCase();
      counts[ext] = (counts[ext] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([ext, qtd]) => ({ ext, qtd }))
      .sort((a, b) => a.ext.localeCompare(b.ext, 'pt-BR'));
  }, [arquivosBaseEscopo]);

  const arquivosVisiveis = arquivos.filter((arq) => {
    const matchEmp = selectedEmp === 'TODOS' || arq.empreendimentoId === selectedEmp;
    const matchDisc = selectedDisc === 'TODAS' || arq.disciplina === selectedDisc;
    const extArq = (arq.extensao || arq.nomeArquivo?.split('.').pop() || 'OUTROS').toUpperCase();
    const matchExt = selectedExt === 'TODAS' || extArq === selectedExt;
    const matchBusca =
      arq.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      arq.disciplina.toLowerCase().includes(busca.toLowerCase()) ||
      arq.nomeArquivo.toLowerCase().includes(busca.toLowerCase()) ||
      extArq.toLowerCase().includes(busca.toLowerCase());
    const matchVigencia = mostrarAnteriores || vigentes.has(arq.id);
    return matchEmp && matchDisc && matchExt && matchBusca && matchVigencia;
  });

  const toggleSelecionarArquivo = (arqId) => {
    setSelectedArqIds((prev) =>
      prev.includes(arqId) ? prev.filter((id) => id !== arqId) : [...prev, arqId]
    );
  };

  const handleBaixarSelecionados = async () => {
    const alvos = arquivosVisiveis.filter(
      (a) => selectedArqIds.includes(a.id) && vigentes.has(a.id)
    );
    if (alvos.length === 0) {
      notify('Selecione ao menos um arquivo vigente para baixar.');
      return;
    }

    setBaixandoLote(true);
    let sucessos = 0;
    try {
      for (const arq of alvos) {
        const liberado = await abrirDownload(arq);
        if (liberado) {
          sucessos += 1;
          try {
            await addDoc(collection(db, 'logs_download'), {
              arquivoId: arq.id,
              arquivoNome: `${arq.titulo} (${arq.revisao})`,
              empreendimentoNome: arq.empreendimentoNome,
              clienteId: userProfile.id,
              clienteNome: `${userProfile.empresa} - ${userProfile.nome}`,
              baixadoEm: serverTimestamp(),
            });
          } catch (err) {
            console.error('Erro ao registrar protocolo em lote:', err);
          }
          // Pequena pausa para o navegador processar múltiplos downloads sem engasgar
          await new Promise((r) => setTimeout(r, 350));
        }
      }
      setSelectedArqIds([]);
      notify(`${sucessos} de ${alvos.length} arquivo(s) enviado(s) para download.`);
    } finally {
      setBaixandoLote(false);
    }
  };

  const empAtualObj = empreendimentos.find((e) => e.id === selectedEmp);

  const iniciaisCliente = (userProfile.nome || 'CL')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-[#F7F8F9] flex flex-col text-zinc-800">
      {/* CABEÇALHO SUPERIOR GLOBAL (ESTILO SIENGE) */}
      <header className="h-14 bg-white border-b border-zinc-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-1.5 rounded border border-zinc-200 text-zinc-600 hover:bg-zinc-50 shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <GrupoPrecisionLogo size="sm" showText={true} variant="light" />
        </div>

        <div className="flex items-center gap-3">
          {isColabGestor && (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={abrirModalNovaEmpresaColab}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-zinc-800 border border-stone-300 transition"
                title="Cadastrar nova empresa cliente"
              >
                <Building2 className="w-3.5 h-3.5 text-[#2B547E]" />
                <span>+ Empresa</span>
              </button>
              <button
                type="button"
                onClick={abrirModalNovoEmpreendimentoColab}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-zinc-800 border border-stone-300 transition"
                title="Cadastrar novo empreendimento"
              >
                <FolderKanban className="w-3.5 h-3.5 text-[#2B547E]" />
                <span>+ Obra</span>
              </button>
              <button
                type="button"
                onClick={abrirModalNovoUsuarioColab}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-zinc-800 border border-stone-300 transition"
                title="Cadastrar novo usuário"
              >
                <Users className="w-3.5 h-3.5 text-[#2B547E]" />
                <span>+ Usuário</span>
              </button>
              <button
                type="button"
                onClick={abrirModalAlocarColab}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-zinc-800 border border-stone-300 transition"
                title="Alocar usuários em projetos"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#2B547E]" />
                <span>Alocar Equipe</span>
              </button>
            </div>
          )}

          {isColaborador && empreendimentos.length > 0 && (
            <button
              onClick={abrirModalUploadColaborador}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white transition shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Enviar Arquivo</span>
            </button>
          )}
          <div className="hidden sm:block text-right leading-tight">
            <p className="text-xs font-semibold text-zinc-800">
              {userProfile.empresa}
              {isColaborador && (
                <span className="ml-1.5 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#2B547E]/10 text-[#2B547E]">
                  Colaborador
                </span>
              )}
            </p>
            <p className="text-[10px] text-zinc-500">
              {userProfile.nome} {userProfile.cargo ? `• ${userProfile.cargo}` : ''}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-zinc-200 text-zinc-700 font-bold text-xs flex items-center justify-center border border-zinc-300 select-none">
            {iniciaisCliente}
          </div>
        </div>
      </header>

      {userProfile.expiraEm && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-center text-xs text-amber-900">
          <Clock className="w-3.5 h-3.5 inline mr-1.5 text-amber-700" />
          Acesso temporário válido até{' '}
          <strong>{formatarDataExpiracao(userProfile.expiraEm)}</strong>. Salve uma cópia local dos arquivos.
        </div>
      )}

      <div className="flex-1 flex min-h-0">
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-zinc-900/40 z-30 lg:hidden"
          />
        )}

        {/* RAIL ESCURO ESTREITO + ÁRVORE BRANCA DE EMPREENDIMENTOS (ESTILO SIENGE) */}
        <aside
          className={`fixed lg:sticky top-14 left-0 z-40 h-[calc(100vh-3.5rem)] flex shrink-0 transition-transform duration-200 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="w-12 bg-[#2D2E32] text-zinc-300 flex flex-col items-center py-3 justify-between shrink-0">
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={selecionarTodosProjetos}
                title="Projetos & Entregas"
                className={`w-8 h-8 rounded flex items-center justify-center transition ${
                  clientSection === 'PROJETOS'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setClientSection('CERTIDOES');
                  setMobileMenuOpen(false);
                }}
                title="Certidões, Viabilidades & Protocolos"
                className={`w-8 h-8 rounded flex items-center justify-center transition ${
                  clientSection === 'CERTIDOES'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <FileCheck2 className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={onLogout}
              title="Sair do portal"
              className="w-8 h-8 rounded flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="w-64 bg-white border-r border-zinc-200 flex flex-col">
            <div className="h-11 px-4 border-b border-zinc-200 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-zinc-700 tracking-wide">
                Acervo Técnico
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden text-zinc-400 hover:text-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2">
              <button
                onClick={selecionarTodosProjetos}
                className={`w-full flex items-center justify-between px-4 py-2 text-[13px] transition ${
                  clientSection === 'PROJETOS' && selectedEmp === 'TODOS'
                    ? 'bg-[#EAEDF0] text-zinc-900 font-semibold border-l-2 border-[#2B547E]'
                    : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <span>Todos os Projetos</span>
                <span className="text-[11px] text-zinc-500 tabular-nums">{arquivos.length}</span>
              </button>

              {(!isColaborador || isColabGestor) && (
                <button
                  onClick={() => {
                    setClientSection('CERTIDOES');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2 text-[13px] transition ${
                    clientSection === 'CERTIDOES'
                      ? 'bg-[#EAEDF0] text-zinc-900 font-semibold border-l-2 border-[#2B547E]'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <FileCheck2 className="w-3.5 h-3.5 text-[#2B547E] shrink-0" />
                    <span>Certidões & Viabilidades</span>
                  </span>
                </button>
              )}

              {isColabGestor && (
                <div className="mt-2 pt-2 border-t border-zinc-100 px-3 space-y-1">
                  <p className="px-1 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Coordenação Técnica
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      abrirModalNovaEmpresaColab();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition text-left"
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#2B547E]" />
                    <span>Nova Empresa Cliente</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      abrirModalNovoEmpreendimentoColab();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition text-left"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#2B547E]" />
                    <span>Novo Empreendimento</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      abrirModalNovoUsuarioColab();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition text-left"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#2B547E]" />
                    <span>Cadastrar Usuário</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      abrirModalAlocarColab();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition text-left"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#2B547E]" />
                    <span>Alocar Usuário em Projeto</span>
                  </button>
                </div>
              )}

              <div className="mt-2 pt-2 border-t border-zinc-100">
                <p className="px-4 py-1 text-[11px] font-semibold text-zinc-500">
                  Empreendimentos ({empreendimentos.length})
                </p>

                {empreendimentos.map((emp) => {
                  const arqsDoEmp = arquivos.filter((a) => a.empreendimentoId === emp.id);
                  const disciplinasDoEmp = [...new Set(arqsDoEmp.map((a) => a.disciplina))].sort(
                    (a, b) => a.localeCompare(b, 'pt-BR')
                  );
                  const isExpanded = !!expandedEmps[emp.id];
                  const isEmpSelected = selectedEmp === emp.id && selectedDisc === 'TODAS';

                  return (
                    <div key={emp.id}>
                      <div
                        className={`flex items-center transition ${
                          isEmpSelected
                            ? 'bg-[#EAEDF0] text-zinc-900 font-semibold border-l-2 border-[#2B547E]'
                            : selectedEmp === emp.id
                            ? 'bg-zinc-50 text-zinc-900 font-medium'
                            : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                        }`}
                      >
                        <button
                          onClick={() => toggleExpandEmp(emp.id)}
                          className="pl-3 pr-1.5 py-2 text-zinc-400 hover:text-zinc-700 shrink-0"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          onClick={() => selecionarEmpreendimento(emp.id)}
                          className="flex-1 flex items-center justify-between py-2 pr-4 text-left text-[13px] min-w-0"
                        >
                          <span className="truncate">
                            {emp.nomeObra}
                            {isColaborador && emp.empresaNome && emp.empresaId !== userProfile.empresaId && (
                              <span className="block text-[10px] font-normal text-zinc-400 truncate">
                                {emp.empresaNome}
                              </span>
                            )}
                          </span>
                          <span className="ml-2 text-[11px] text-zinc-500 shrink-0 tabular-nums">
                            {arqsDoEmp.length}
                          </span>
                        </button>
                      </div>

                      {isExpanded && disciplinasDoEmp.length > 0 && (
                        <div className="bg-zinc-50/60 border-y border-zinc-100 py-0.5">
                          {disciplinasDoEmp.map((discNome) => {
                            const arqsDisc = arqsDoEmp.filter((a) => a.disciplina === discNome);
                            const qtdDisc = arqsDisc.length;
                            const chaveDisc = `${emp.id}::${discNome}`;
                            const isDiscExpanded = !!expandedDiscs[chaveDisc];
                            const isDiscSelected =
                              selectedEmp === emp.id &&
                              selectedDisc === discNome &&
                              selectedExt === 'TODAS';

                            const extsDaDisc = [
                              ...new Set(
                                arqsDisc.map((a) =>
                                  (a.extensao || a.nomeArquivo?.split('.').pop() || 'OUTROS').toUpperCase()
                                )
                              ),
                            ].sort((a, b) => a.localeCompare(b, 'pt-BR'));

                            return (
                              <div key={discNome}>
                                <div
                                  className={`flex items-center transition ${
                                    isDiscSelected
                                      ? 'bg-[#EAEDF0] text-zinc-900 font-semibold border-l-2 border-[#2B547E]'
                                      : 'text-zinc-500 hover:bg-zinc-100/70 hover:text-zinc-900'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleExpandDisc(chaveDisc)}
                                    className="pl-7 pr-1 py-1.5 text-zinc-400 hover:text-zinc-700 shrink-0"
                                    title="Expandir tipos de arquivo"
                                  >
                                    {isDiscExpanded ? (
                                      <ChevronDown className="w-3 h-3" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3" />
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => selecionarDisciplina(emp.id, discNome)}
                                    className="flex-1 flex items-center justify-between pr-4 py-1.5 text-xs text-left min-w-0"
                                  >
                                    <span className="truncate">{discNome}</span>
                                    <span className="ml-2 text-[10px] text-zinc-400 shrink-0 tabular-nums">
                                      {qtdDisc}
                                    </span>
                                  </button>
                                </div>

                                {isDiscExpanded && extsDaDisc.length > 0 && (
                                  <div className="bg-white/70 py-0.5 border-y border-zinc-100/80">
                                    {extsDaDisc.map((extNome) => {
                                      const qtdExt = arqsDisc.filter(
                                        (a) =>
                                          (a.extensao || a.nomeArquivo?.split('.').pop() || 'OUTROS').toUpperCase() ===
                                          extNome
                                      ).length;
                                      const isExtSelected =
                                        selectedEmp === emp.id &&
                                        selectedDisc === discNome &&
                                        selectedExt === extNome;

                                      return (
                                        <button
                                          key={extNome}
                                          type="button"
                                          onClick={() => selecionarExtensao(emp.id, discNome, extNome)}
                                          className={`w-full flex items-center justify-between pl-12 pr-4 py-1 text-[11px] transition ${
                                            isExtSelected
                                              ? 'bg-[#EAEDF0] text-zinc-900 font-semibold border-l-2 border-[#2B547E]'
                                              : 'text-zinc-500 hover:bg-zinc-100/60 hover:text-zinc-900'
                                          }`}
                                        >
                                          <span className="inline-flex items-center gap-1.5 truncate">
                                            <Folder className="w-3 h-3 text-zinc-400 shrink-0" />
                                            <span className="font-mono uppercase">{extNome}</span>
                                          </span>
                                          <span className="ml-2 text-[10px] text-zinc-400 shrink-0 tabular-nums">
                                            {qtdExt}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </nav>

            <div className="px-4 py-2.5 border-t border-zinc-200 bg-zinc-50 text-[11px] text-zinc-500 flex items-center justify-between">
              <span className="truncate">{userProfile.empresa}</span>
              <button
                onClick={onLogout}
                className="text-zinc-600 hover:text-zinc-900 font-medium hover:underline"
              >
                Sair
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 bg-white lg:bg-[#F7F8F9] p-4 sm:p-7 space-y-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {clientSection === 'CERTIDOES' ? (
              <>
                <div className="pb-3 border-b border-zinc-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={selecionarTodosProjetos}
                      className="text-[#2B547E] font-medium hover:underline"
                    >
                      Portal
                    </button>
                    <span className="text-zinc-300">|</span>
                    <span className="text-zinc-800 font-semibold">
                      Certidões, Diretrizes, Viabilidades & Protocolos
                    </span>
                  </div>
                </div>
                <ModuloCertidoes
                  userProfile={userProfile}
                  empreendimentos={empreendimentos}
                  notify={notify}
                  abrirDownload={abrirDownload}
                />
              </>
            ) : (
              <>
            {/* Breadcrumb objetivo estilo Sienge */}
            <div className="pb-3 border-b border-zinc-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs min-w-0">
                <button
                  onClick={selecionarTodosProjetos}
                  className="text-[#2B547E] font-medium hover:underline shrink-0"
                >
                  Projetos
                </button>
                {empAtualObj && (
                  <>
                    <span className="text-zinc-300">|</span>
                    <button
                      onClick={() => selecionarEmpreendimento(empAtualObj.id)}
                      className={`truncate ${
                        selectedDisc === 'TODAS'
                          ? 'text-zinc-800 font-semibold'
                          : 'text-[#2B547E] hover:underline'
                      }`}
                    >
                      {empAtualObj.nomeObra}
                    </button>
                  </>
                )}
                {selectedDisc !== 'TODAS' && (
                  <>
                    <span className="text-zinc-300">|</span>
                    <button
                      type="button"
                      onClick={() => selecionarDisciplina(selectedEmp, selectedDisc)}
                      className={`truncate ${
                        selectedExt === 'TODAS'
                          ? 'text-zinc-800 font-semibold'
                          : 'text-[#2B547E] hover:underline'
                      }`}
                    >
                      {selectedDisc}
                    </button>
                  </>
                )}
                {selectedExt !== 'TODAS' && (
                  <>
                    <span className="text-zinc-300">|</span>
                    <span className="text-zinc-800 font-mono font-semibold uppercase truncate">
                      {selectedExt}
                    </span>
                  </>
                )}
              </div>

              <span className="text-xs text-zinc-500 tabular-nums shrink-0">
                {arquivosVisiveis.length} arquivo(s)
              </span>
            </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {selectedExt !== 'TODAS'
                  ? `${selectedDisc !== 'TODAS' ? `${selectedDisc} • ` : ''}Arquivos .${selectedExt.toLowerCase()}`
                  : selectedDisc !== 'TODAS'
                  ? selectedDisc
                  : empAtualObj
                  ? empAtualObj.nomeObra
                  : 'Central de Projetos e Entregas Técnicas'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {empAtualObj?.localizacao
                  ? `${empAtualObj.localizacao} • `
                  : 'Grupo Precision • '}
                Clique em "Baixar Arquivo" para obter a versão técnica oficial.
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-80">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={mostrarAnteriores}
                  onChange={(e) => setMostrarAnteriores(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Mostrar revisões anteriores
              </label>
              <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar documento, prancha, DWG..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-700"
              />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Carregando seus projetos...</div>
          ) : arquivosVisiveis.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
              <HardDrive className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">Nenhum arquivo encontrado</p>
              <p className="text-xs text-slate-500">
                Selecione outro empreendimento ou disciplina no menu lateral esquerdo.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedArqIds.length > 0 && (
                <div className="bg-[#2D2E32] text-white px-4 py-3 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{selectedArqIds.length} arquivo(s) marcado(s) para download</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedArqIds([])}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition"
                    >
                      Limpar seleção
                    </button>
                    <button
                      type="button"
                      disabled={baixandoLote}
                      onClick={handleBaixarSelecionados}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-500 text-white transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {baixandoLote
                        ? 'Baixando arquivos...'
                        : `Baixar Selecionados (${selectedArqIds.length})`}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
              {arquivosVisiveis.map((arq) => {
                const dataEnvio = formatarDataHoraEnvio(arq.enviadoEm);

                return (
                  <div
                    key={arq.id}
                    className={`bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-stone-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      vigentes.has(arq.id) ? '' : 'opacity-70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {vigentes.has(arq.id) && (
                        <input
                          type="checkbox"
                          checked={selectedArqIds.includes(arq.id)}
                          onChange={() => toggleSelecionarArquivo(arq.id)}
                          aria-label={`Selecionar ${arq.titulo} para download em lote`}
                          className="mt-1 w-4 h-4 rounded border-slate-300 text-[#2B547E] focus:ring-[#2B547E] cursor-pointer shrink-0"
                        />
                      )}
                      <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-zinc-800 text-white">
                          {arq.revisao}
                        </span>
                        <BadgesArquivo arq={arq} vigente={vigentes.has(arq.id)} />
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {arq.disciplina}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Publicado em {dataEnvio}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">{arq.titulo}</h3>

                      <p className="text-xs text-slate-500">
                        Empreendimento: <strong>{arq.empreendimentoNome}</strong> • Arquivo:{' '}
                        <span className="font-mono">{arq.nomeArquivo}</span> ({arq.tamanho})
                        {arq.enviadoPorNome && (
                          <span className="ml-2 text-[11px] px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                            Colaboração: {arq.enviadoPorNome}
                          </span>
                        )}
                      </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {vigentes.has(arq.id) ? (
                        <button
                          onClick={() => handleDownloadComProtocolo(arq)}
                          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#2B547E] hover:bg-[#224365] text-white font-semibold rounded-lg text-sm transition shadow-sm"
                        >
                          <Download className="w-4 h-4" />
                          Baixar Arquivo
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          title="Versão superada — download indisponível"
                          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-100 text-zinc-400 border border-zinc-200 font-semibold rounded-lg text-xs cursor-not-allowed"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          Download Indisponível
                        </button>
                      )}

                      {isColaborador && arq.enviadoPorId === userProfile.id && (
                        <button
                          type="button"
                          onClick={() => handleExcluirArquivoColaborador(arq)}
                          title="Excluir este arquivo enviado por você"
                          aria-label={`Excluir arquivo ${arq.titulo}`}
                          className="p-2.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          )}
              </>
            )}
          </div>
        </main>
      </div>

      <footer className="bg-white border-t border-zinc-200 px-6 py-2 text-[11px] text-zinc-500 flex flex-wrap items-center justify-between gap-2">
        <span>Base: Grupo Precision • Engenharia e Consultoria</span>
        <span>Portal PrecManager • Acesso Rastreado</span>
      </footer>

      {/* MODAL COLABORADOR: NOVA EMPRESA CLIENTE */}
      {isColabGestor && colabNovaEmpresaOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Cadastrar Nova Empresa Cliente</h3>
                <p className="text-xs text-slate-300">
                  Apenas a Razão Social / Nome Fantasia é obrigatória.
                </p>
              </div>
              <button
                onClick={() => setColabNovaEmpresaOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarEmpresaColab} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Razão Social / Nome Fantasia *
                  </label>
                  <input
                    type="text"
                    required
                    value={cEmpNome}
                    onChange={(e) => setCEmpNome(e.target.value)}
                    placeholder="Ex: Construtora Horizonte Ltda"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    CNPJ / CPF
                  </label>
                  <input
                    type="text"
                    value={cEmpCnpj}
                    onChange={(e) => setCEmpCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Inscrição Estadual / Municipal
                  </label>
                  <input
                    type="text"
                    value={cEmpIe}
                    onChange={(e) => setCEmpIe(e.target.value)}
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
                    value={cEmpResponsavel}
                    onChange={(e) => setCEmpResponsavel(e.target.value)}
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
                    value={cEmpTelefone}
                    onChange={(e) => setCEmpTelefone(e.target.value)}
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
                    value={cEmpEmail}
                    onChange={(e) => setCEmpEmail(e.target.value)}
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
                    value={cEmpEndereco}
                    onChange={(e) => setCEmpEndereco(e.target.value)}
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
                    value={cEmpCidade}
                    onChange={(e) => setCEmpCidade(e.target.value)}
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
                    value={cEmpObs}
                    onChange={(e) => setCEmpObs(e.target.value)}
                    placeholder="Anotações de contrato, escopo ou preferências de entrega..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setColabNovaEmpresaOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={colabSalvandoEmpresa}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {colabSalvandoEmpresa ? 'Salvando...' : 'Cadastrar Empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL COLABORADOR: NOVO EMPREENDIMENTO */}
      {isColabGestor && colabNovoEmpOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Cadastrar Novo Empreendimento</h3>
                <p className="text-xs text-slate-300">Coordenação técnica • {userProfile.nome}</p>
              </div>
              <button
                onClick={() => setColabNovoEmpOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarEmpreendimentoColab} className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-600">
                    Empresa Cliente *
                  </label>
                  <button
                    type="button"
                    onClick={abrirModalNovaEmpresaColab}
                    className="text-[11px] font-semibold text-[#2B547E] hover:underline"
                  >
                    + Nova Empresa
                  </button>
                </div>
                <select
                  required
                  value={colabEmpEmpresaId}
                  onChange={(e) => setColabEmpEmpresaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione a empresa...</option>
                  {empresasColab.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nome do Empreendimento / Obra *
                </label>
                <input
                  type="text"
                  required
                  value={colabEmpNome}
                  onChange={(e) => setColabEmpNome(e.target.value)}
                  placeholder="Ex: Loteamento Jardim das Acácias"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cidade / Localização
                </label>
                <input
                  type="text"
                  value={colabEmpLocal}
                  onChange={(e) => setColabEmpLocal(e.target.value)}
                  placeholder="Ex: Guaratinguetá - SP"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                <select
                  value={colabEmpStatus}
                  onChange={(e) => setColabEmpStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Em Andamento">Em Andamento</option>
                  <option value="Concluído / Entregue">Concluído / Entregue</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setColabNovoEmpOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={colabSalvandoEmp}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {colabSalvandoEmp ? 'Salvando...' : 'Cadastrar Empreendimento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL COLABORADOR: CADASTRAR USUÁRIO */}
      {isColabGestor && colabNovoUserOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Cadastrar Novo Usuário</h3>
                <p className="text-xs text-slate-300">
                  Libere acesso para clientes ou equipe técnica nos empreendimentos.
                </p>
              </div>
              <button
                onClick={() => setColabNovoUserOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCriarUsuarioColab} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-600">
                    Empresa Vinculada *
                  </label>
                  <button
                    type="button"
                    onClick={abrirModalNovaEmpresaColab}
                    className="text-[11px] font-semibold text-[#2B547E] hover:underline"
                  >
                    + Nova Empresa
                  </button>
                </div>
                <select
                  required
                  value={cUserEmpresaId}
                  onChange={(e) => {
                    setCUserEmpresaId(e.target.value);
                    setCUserEmpsPermitidos([]);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione a empresa...</option>
                  {empresasColab.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={cUserNome}
                    onChange={(e) => setCUserNome(e.target.value)}
                    placeholder="Ex: Eng. Carlos Silva"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Cargo / Função
                  </label>
                  <input
                    type="text"
                    value={cUserCargo}
                    onChange={(e) => setCUserCargo(e.target.value)}
                    placeholder="Ex: Engenheiro / Cliente"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Perfil de Permissão *
                </label>
                <select
                  value={cUserRole}
                  onChange={(e) => setCUserRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="client">Cliente (Visualizar e Baixar Arquivos)</option>
                  <option value="collaborator">Colaborador (Visualizar, Baixar e Enviar Arquivos)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    E-mail de Login *
                  </label>
                  <input
                    type="email"
                    required
                    value={cUserEmail}
                    onChange={(e) => setCUserEmail(e.target.value)}
                    placeholder="usuario@empresa.com.br"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Senha Provisória (mín. 6) *
                  </label>
                  <input
                    type="text"
                    required
                    value={cUserSenha}
                    onChange={(e) => setCUserSenha(e.target.value)}
                    placeholder="Ex: Precision@2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Prazo Limite de Acesso
                </label>
                <select
                  value={cUserPrazoDias}
                  onChange={(e) => setCUserPrazoDias(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="PERMANENTE">Sem expiração (Permanente)</option>
                  <option value="30">30 dias</option>
                  <option value="60">60 dias</option>
                  <option value="90">90 dias (3 meses)</option>
                  <option value="180">180 dias (6 meses)</option>
                  <option value="CUSTOM">Data específica...</option>
                </select>
                {cUserPrazoDias === 'CUSTOM' && (
                  <input
                    type="date"
                    required
                    value={cUserDataCustom}
                    onChange={(e) => setCUserDataCustom(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                )}
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">
                  Acesso aos Empreendimentos
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    checked={cUserAcessoTotal === true}
                    onChange={() => setCUserAcessoTotal(true)}
                  />
                  <span>Acesso Total (Todos os projetos da empresa)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    checked={cUserAcessoTotal === false}
                    onChange={() => setCUserAcessoTotal(false)}
                  />
                  <span>Acesso Restrito (Selecionar projetos específicos)</span>
                </label>

                {!cUserAcessoTotal && (
                  <div className="pt-2 border-t border-slate-200 space-y-1 max-h-32 overflow-y-auto">
                    {empreendimentos
                      .filter((emp) => emp.empresaId === cUserEmpresaId)
                      .map((emp) => (
                        <label
                          key={emp.id}
                          className="flex items-center gap-2 text-xs text-slate-700 p-1 rounded hover:bg-white cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={cUserEmpsPermitidos.includes(emp.id)}
                            onChange={() =>
                              setCUserEmpsPermitidos((prev) =>
                                prev.includes(emp.id)
                                  ? prev.filter((id) => id !== emp.id)
                                  : [...prev, emp.id]
                              )
                            }
                          />
                          <span>{emp.nomeObra}</span>
                        </label>
                      ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setColabNovoUserOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={colabSalvandoUser}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] text-white"
                >
                  {colabSalvandoUser ? 'Cadastrando...' : 'Cadastrar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL COLABORADOR: ALOCAR USUÁRIOS EM PROJETOS */}
      {isColabGestor && colabAlocarOpen && (() => {
        const obraAlocar = empreendimentos.find((o) => o.id === colabAlocarEmpId);
        const vinculadosObra = obraAlocar
          ? usuariosColab.filter(
              (u) =>
                (u.empresaId === obraAlocar.empresaId && u.acessoTotal !== false) ||
                (u.empreendimentosPermitidos || []).includes(obraAlocar.id)
            )
          : [];
        const idsVinculados = new Set(vinculadosObra.map((u) => u.id));
        const termoBuscaAlocar = colabAlocarBusca.trim().toLowerCase();
        const disponiveisAlocar = obraAlocar
          ? usuariosColab.filter((u) => {
              if (idsVinculados.has(u.id)) return false;
              if (!termoBuscaAlocar) return true;
              return (
                (u.nome || '').toLowerCase().includes(termoBuscaAlocar) ||
                (u.empresa || '').toLowerCase().includes(termoBuscaAlocar) ||
                (u.email || '').toLowerCase().includes(termoBuscaAlocar)
              );
            })
          : [];

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
              <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base">Alocar Usuários em Empreendimento</h3>
                  <p className="text-xs text-slate-300">
                    Selecione o projeto e vincule clientes ou colaboradores autorizados.
                  </p>
                </div>
                <button
                  onClick={() => setColabAlocarOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Empreendimento / Obra *
                  </label>
                  <select
                    value={colabAlocarEmpId}
                    onChange={(e) => setColabAlocarEmpId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="">Selecione o projeto...</option>
                    {empreendimentos.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.nomeObra} {emp.empresaNome ? `— Cliente: ${emp.empresaNome}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {obraAlocar && (
                  <>
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                        Usuários atualmente alocados neste projeto ({vinculadosObra.length})
                      </span>
                      {vinculadosObra.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Nenhum usuário alocado ainda.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {vinculadosObra.map((u) => (
                            <span
                              key={u.id}
                              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border bg-slate-50 border-slate-200 text-slate-800"
                            >
                              <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <strong>{u.nome}</strong>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200/70 text-zinc-700">
                                {u.empresa}
                              </span>
                              <button
                                type="button"
                                disabled={colabVinculando}
                                onClick={() => handleDesvincularUsuarioColab(obraAlocar, u)}
                                title="Remover acesso deste usuário"
                                className="ml-1 text-slate-400 hover:text-red-600"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-200">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Adicionar Usuário / Colaborador ao Projeto
                      </label>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={colabAlocarBusca}
                          onChange={(e) => setColabAlocarBusca(e.target.value)}
                          placeholder="Filtrar por nome, e-mail ou empresa..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pt-1">
                        {disponiveisAlocar.length === 0 ? (
                          <p className="text-xs text-slate-400 col-span-2 py-2">
                            Nenhum usuário disponível encontrado.
                          </p>
                        ) : (
                          disponiveisAlocar.map((u) => (
                            <div
                              key={u.id}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate">{u.nome}</p>
                                <p className="text-[11px] text-slate-500 truncate">{u.empresa}</p>
                              </div>
                              <button
                                type="button"
                                disabled={colabVinculando}
                                onClick={() => handleVincularUsuarioColab(obraAlocar, u)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#2B547E] hover:bg-[#224365] text-white shrink-0"
                              >
                                <Plus className="w-3 h-3" />
                                Alocar
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div className="pt-3 border-t border-slate-200 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setColabAlocarOpen(false)}
                    className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#27272A] hover:bg-zinc-700 text-white"
                  >
                    Concluir
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL DE ENVIO DE ARQUIVO PELO COLABORADOR */}
      {isColaborador && uploadColabOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#2D2E32] text-white border-b-2 border-[#2B547E] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Enviar Arquivo ao Empreendimento</h3>
                <p className="text-xs text-slate-300">
                  Colaboração técnica • {userProfile.nome}
                </p>
              </div>
              <button
                onClick={() => setUploadColabOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadColaborador} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Empreendimento / Obra *
                </label>
                <select
                  required
                  value={colabEmpId}
                  onChange={(e) => setColabEmpId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Selecione o empreendimento...</option>
                  {empreendimentos.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nomeObra}
                      {emp.empresaNome ? ` — Cliente: ${emp.empresaNome}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Título do Documento *
                </label>
                <input
                  type="text"
                  required
                  value={colabTitulo}
                  onChange={(e) => setColabTitulo(e.target.value)}
                  placeholder="Ex: Levantamento Planialtimétrico - Prancha 01"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Disciplina
                  </label>
                  <select
                    value={colabDisciplina}
                    onChange={(e) => setColabDisciplina(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {(!hasTodasDisciplinas &&
                    Array.isArray(userProfile.disciplinasPermitidas) &&
                    userProfile.disciplinasPermitidas.length > 0
                      ? disciplinas.filter((d) =>
                          userProfile.disciplinasPermitidas.includes(d.nome)
                        )
                      : disciplinas
                    ).map((d) => (
                      <option key={d.id} value={d.nome}>
                        {d.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Revisão
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={colabRevisao}
                    onKeyDown={(e) => {
                      if (
                        e.ctrlKey ||
                        e.metaKey ||
                        e.altKey ||
                        ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
                      ) {
                        return;
                      }
                      if (!/^[0-9]$/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => setColabRevisao(mascararRevisaoNumerica(e.target.value))}
                    placeholder="R00"
                    title="Digite apenas o número da revisão (ex: 0, 1, 2 -> R00, R01, R02)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Arquivo (PDF, DWG, ZIP, XLSX) *
                </label>
                <input
                  type="file"
                  required
                  onChange={(e) => setColabFile(e.target.files[0])}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-zinc-800 hover:file:bg-stone-200 border border-slate-200 rounded-lg p-1.5"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUploadColabOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={colabUploading}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2B547E] hover:bg-[#224365] disabled:bg-zinc-400 text-white flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {colabUploading ? 'Enviando...' : 'Publicar Arquivo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <>
      <AppInner />
      <ToastHost />
    </>
  );
}
