import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function initFirebaseAdmin() {
  if (getApps().length > 0) return;

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!rawServiceAccount) {
    throw new Error('Variável FIREBASE_SERVICE_ACCOUNT não configurada na Vercel.');
  }

  const serviceAccount = JSON.parse(rawServiceAccount);
  initializeApp({
    credential: cert(serviceAccount),
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação ausente.' });
  }

  try {
    initFirebaseAdmin();
    const adminAuth = getAuth();
    const adminDb = getFirestore();

    const idToken = authHeader.replace('Bearer ', '').trim();
    const decoded = await adminAuth.verifyIdToken(idToken);
    const callerSnap = await adminDb.collection('users').doc(decoded.uid).get();

    if (!callerSnap.exists || callerSnap.data()?.role !== 'admin') {
      return res.status(403).json({ error: 'Apenas administradores podem gerenciar contas.' });
    }

    const { action, uid, email, password, displayName } = req.body || {};

    if (action === 'delete-auth-user') {
      if (uid) {
        await adminAuth.deleteUser(uid).catch(() => {});
      } else if (email) {
        const u = await adminAuth.getUserByEmail(email).catch(() => null);
        if (u) await adminAuth.deleteUser(u.uid);
      }
      return res.status(200).json({ ok: true });
    }

    if (action === 'ensure-auth-user') {
      if (!email || !password) {
        return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
      }
      const existing = await adminAuth.getUserByEmail(email).catch(() => null);
      if (existing) {
        await adminAuth.updateUser(existing.uid, {
          password,
          displayName: displayName || existing.displayName,
          disabled: false,
        });
        return res.status(200).json({ uid: existing.uid, updated: true });
      } else {
        const created = await adminAuth.createUser({
          email,
          password,
          displayName: displayName || '',
        });
        return res.status(200).json({ uid: created.uid, created: true });
      }
    }

    return res.status(400).json({ error: 'Ação inválida.' });
  } catch (err) {
    console.error('Erro em /api/manage-user:', err);
    return res.status(500).json({ error: err.message || 'Erro interno.' });
  }
}
