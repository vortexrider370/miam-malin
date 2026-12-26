import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { reminderDue, reminderMessage, notificationsSupported } from './lib/reminders.js';
import { toDateStr } from './lib/utils.js';
import { reducer } from './lib/reducer.js';
import { loadState, saveState } from './lib/storage.js';
import { getCurrentAccount, logout, deleteAccount } from './lib/accounts.js';
import Auth from './screens/Auth.jsx';
import Home from './screens/Home.jsx';
import Stock from './screens/Stock.jsx';
import Recipes, { RecipeDetail } from './screens/Recipes.jsx';
import Shopping from './screens/Shopping.jsx';
import Planning from './screens/Planning.jsx';
import Profile from './screens/Profile.jsx';

const TABS = [
  { id: 'home', label: 'Accueil', icon: '🏠' },
  { id: 'stock', label: 'Mon stock', icon: '🧺' },
  { id: 'recipes', label: 'Recettes', icon: '📖' },
  { id: 'shopping', label: 'Courses', icon: '🛒' },
  { id: 'planning', label: 'Planning', icon: '📅' },
  { id: 'profile', label: 'Profil', icon: '👤' },
];

export default function App() {
  const [account, setAccount] = useState(() => getCurrentAccount());

  if (!account) {
    return <Auth onAuthenticated={setAccount} />;
  }

  return (
    <Workspace
      key={account.id}
      account={account}
      onLogout={() => {
        logout();
        setAccount(null);
      }}
      onDelete={() => {
        deleteAccount(account.id);
        setAccount(null);
      }}
    />
  );
}

function Workspace({ account, onLogout, onDelete }) {
  const [state, dispatch] = useReducer(reducer, account.id, loadState);
  const [route, setRoute] = useState({ screen: 'home', params: {} });
  const [toast, setToast] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);

  // `now` est recalculé à chaque rendu : les statuts de date restent justes.
  const now = new Date();

  useEffect(() => {
    setSaveFailed(!saveState(account.id, state));
  }, [state, account.id]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.prefs.theme === 'sombre' ? 'sombre' : 'clair';
  }, [state.prefs.theme]);

  // Rappels de péremption (Premium) : une notification par jour, si l'autorisation est accordée.
  useEffect(() => {
    const items = reminderDue(state.prefs, state.stock, new Date());
    if (!items || !notificationsSupported() || Notification.permission !== 'granted') return;
    new Notification('Miam Malin', { body: reminderMessage(items) });
    dispatch({ type: 'prefs/update', prefs: { lastReminderDay: toDateStr(new Date()) } });
  }, [state.prefs, state.stock]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((message) => setToast({ message, id: Date.now() }), []);
  const go = useCallback((screen, params = {}) => {
    setRoute({ screen, params });
    window.scrollTo({ top: 0 });
  }, []);
  const clearParams = useCallback(() => setRoute((r) => ({ ...r, params: {} })), []);

  const recipe = useMemo(
    () => (route.screen === 'recipe' ? state.recipes.find((r) => r.id === route.params.id) : null),
    [route, state.recipes]
  );

  const shared = { state, dispatch, notify, go, now, account, onLogout, onDelete };
  const activeTab = route.screen === 'recipe' ? 'recipes' : route.screen;

  let content;
  switch (route.screen) {
    case 'home':
      content = <Home {...shared} />;
      break;
    case 'stock':
      content = <Stock {...shared} params={route.params} clearParams={clearParams} />;
      break;
    case 'recipes':
      content = <Recipes {...shared} />;
      break;
    case 'recipe':
      content = recipe ? (
        <RecipeDetail {...shared} recipe={recipe} />
      ) : (
        <p className="muted">Cette recette n’existe plus.</p>
      );
      break;
    case 'shopping':
      content = <Shopping {...shared} />;
      break;
    case 'planning':
      content = <Planning {...shared} params={route.params} clearParams={clearParams} />;
      break;
    case 'profile':
      content = <Profile {...shared} />;
      break;
    default:
      content = <Home {...shared} />;
  }

  return (
    <div className="app">
      <a href="#contenu" className="skip-link">Aller au contenu</a>
      <main id="contenu" className="content">
        {saveFailed && (
          <p className="notice warn" role="alert">
            Vos modifications ne peuvent pas être enregistrées sur cet appareil. Vérifiez les réglages de stockage du navigateur.
          </p>
        )}
        {content}
      </main>

      <nav className="tabbar" aria-label="Navigation principale">
        <div className="side-brand" aria-hidden="true">🥕 Frigo Futé</div>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="tab"
            aria-current={activeTab === tab.id ? 'page' : undefined}
            onClick={() => go(tab.id)}
          >
            <span aria-hidden="true" className="tab-icon">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
        <a className="side-home" href="index.html">← Page d’accueil</a>
      </nav>

      <div className="toast-zone" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
