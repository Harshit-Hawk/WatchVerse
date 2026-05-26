import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiCog6Tooth, HiPaintBrush, HiBell, HiUser, HiShieldExclamation, HiArrowLeftOnRectangle, HiTrash } from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import './SettingsPage.css';

function Toggle({ checked, onChange }) {
  return (
    <label className="wv-settings__toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="wv-settings__toggle-track" />
      <span className="wv-settings__toggle-knob" />
    </label>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { addToast } = useUIStore();

  // Local settings state (UI-only, no backend persistence yet)
  const [autoplay, setAutoplay] = useState(true);
  const [spoilers, setSpoilers] = useState(false);
  const [notifyNewEpisodes, setNotifyNewEpisodes] = useState(true);
  const [notifyRecommendations, setNotifyRecommendations] = useState(true);
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(false);
  const [language, setLanguage] = useState('en');
  const [defaultTab, setDefaultTab] = useState('watching');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleDeleteAccount = () => {
    addToast({
      type: 'info',
      message: 'Account deletion is not yet available.',
    });
  };

  const email = user?.email || 'Not set';

  return (
    <div className="wv-settings">
      <div className="wv-settings__header">
        <h1 className="wv-settings__title">
          <HiCog6Tooth style={{ color: 'var(--color-text-muted)' }} /> Settings
        </h1>
        <p className="wv-settings__subtitle">Customize your WatchVerse experience</p>
      </div>

      {/* Appearance */}
      <motion.div
        className="wv-settings__section"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h3 className="wv-settings__section-title">
          <HiPaintBrush style={{ color: 'var(--color-accent-light)' }} /> Appearance
        </h3>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Theme</div>
            <div className="wv-settings__row-desc">App color scheme</div>
          </div>
          <select className="wv-settings__select" value="dark" disabled>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </div>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Language</div>
            <div className="wv-settings__row-desc">Interface language</div>
          </div>
          <select className="wv-settings__select" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="ja">日本語</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Autoplay Trailers</div>
            <div className="wv-settings__row-desc">Automatically play trailer videos on detail pages</div>
          </div>
          <Toggle checked={autoplay} onChange={setAutoplay} />
        </div>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Hide Spoilers</div>
            <div className="wv-settings__row-desc">Blur episode descriptions for unwatched episodes</div>
          </div>
          <Toggle checked={spoilers} onChange={setSpoilers} />
        </div>
      </motion.div>

      {/* Tracking Preferences */}
      <motion.div
        className="wv-settings__section"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="wv-settings__section-title">
          <HiUser style={{ color: 'var(--color-info)' }} /> Tracking
        </h3>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Default List Tab</div>
            <div className="wv-settings__row-desc">Which tab to show first on My List page</div>
          </div>
          <select className="wv-settings__select" value={defaultTab} onChange={(e) => setDefaultTab(e.target.value)}>
            <option value="watching">Watching</option>
            <option value="plan_to_watch">Plan to Watch</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div
        className="wv-settings__section"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h3 className="wv-settings__section-title">
          <HiBell style={{ color: 'var(--color-warning)' }} /> Notifications
        </h3>
        <p className="wv-settings__section-desc">These settings will take effect when notifications are implemented.</p>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">New Episodes</div>
            <div className="wv-settings__row-desc">Get notified when tracked shows release new episodes</div>
          </div>
          <Toggle checked={notifyNewEpisodes} onChange={setNotifyNewEpisodes} />
        </div>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Recommendations</div>
            <div className="wv-settings__row-desc">Receive AI-powered content suggestions</div>
          </div>
          <Toggle checked={notifyRecommendations} onChange={setNotifyRecommendations} />
        </div>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Weekly Digest</div>
            <div className="wv-settings__row-desc">Summary of your watching activity each week</div>
          </div>
          <Toggle checked={notifyWeeklyDigest} onChange={setNotifyWeeklyDigest} />
        </div>
      </motion.div>

      {/* Account */}
      <motion.div
        className="wv-settings__section"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="wv-settings__section-title">
          <HiShieldExclamation style={{ color: 'var(--color-error)' }} /> Account
        </h3>

        <div className="wv-settings__row">
          <div className="wv-settings__row-info">
            <div className="wv-settings__row-label">Email</div>
            <div className="wv-settings__row-desc">Your account email address</div>
          </div>
          <span className="wv-settings__row-value">{email}</span>
        </div>

        <div className="wv-settings__danger">
          <h4 className="wv-settings__danger-title">Danger Zone</h4>
          <div className="wv-settings__danger-btns">
            <button className="wv-settings__danger-btn" onClick={handleLogout}>
              <HiArrowLeftOnRectangle style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Logout
            </button>
            <button className="wv-settings__danger-btn wv-settings__danger-btn--destructive" onClick={handleDeleteAccount}>
              <HiTrash style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Delete Account
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
