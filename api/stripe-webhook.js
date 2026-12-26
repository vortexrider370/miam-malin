// Webhook Stripe : reçoit les événements d'abonnement et met à jour le statut Premium dans Supabase.
// Variables d'environnement (Vercel uniquement, jamais dans le dépôt) :
//   STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
const Stripe = require('stripe');
const { createClient } = require('@supabase/supabase-js');

const EVENEMENTS_ABONNEMENT = [
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
];
const STATUTS_ACTIFS = ['active', 'trialing'];

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    const morceaux = [];
    req.on('data', (m) => morceaux.push(m));
    req.on('end', () => resolve(Buffer.concat(morceaux)));
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  // 1. Vérifier que l'événement vient bien de Stripe (signature).
  let evenement;
  try {
    const corps = await lireCorps(req);
    evenement = stripe.webhooks.constructEvent(corps, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send('Signature invalide');
  }

  // 2. Ignorer les événements qui ne concernent pas les abonnements.
  if (!EVENEMENTS_ABONNEMENT.includes(evenement.type)) {
    return res.status(200).json({ ignore: true });
  }

  // 3. Mettre à jour le statut du client.
  try {
    const abonnement = evenement.data.object;
    const client = await stripe.customers.retrieve(abonnement.customer);
    const email = (client.email || '').toLowerCase();
    if (!email) return res.status(200).json({ sans_email: true });

    const annule = evenement.type === 'customer.subscription.deleted';
    const statut = annule ? 'canceled' : abonnement.status;

    const { error } = await supabase.from('abonnements').upsert(
      {
        email,
        stripe_customer_id: abonnement.customer,
        stripe_subscription_id: abonnement.id,
        statut,
        premium: !annule && STATUTS_ACTIFS.includes(statut),
        current_period_end: abonnement.current_period_end
          ? new Date(abonnement.current_period_end * 1000).toISOString()
          : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'email' }
    );
    if (error) throw error;
  } catch (err) {
    // 500 : Stripe renverra l'événement plus tard.
    return res.status(500).send('Erreur de mise à jour');
  }

  return res.status(200).json({ recu: true });
};
