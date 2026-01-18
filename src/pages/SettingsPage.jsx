import React, { useState, useEffect } from 'react';
import { getUser, updateUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SettingsPage = () => {
  const { user, logoutUser } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [showLegal, setShowLegal] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await getUser();
      setDisplayName(res.data.display_name || '');
      if (res.data.avatar_url) {
        setAvatarPreview(`data:image/png;base64,${res.data.avatar_url}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const data = { display_name: displayName };
      if (password) data.password = password;
      if (avatarFile) {
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(avatarFile);
        });
        data.avatar_url = base64;
      }
      await updateUser(data);
      setIsSaving(false);
      alert('設置已保存');
      fetchUser();
    } catch (e) {
      console.error(e);
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col max-w-2xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-zinc-100 mb-6 flex items-center">
        <User className="mr-3 text-purple-500" />
        設置
      </h1>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-zinc-100 mb-4">個人資料</h2>
          
          <div className="flex justify-center mb-6">
            <label className="cursor-pointer">
              {avatarPreview ? (
                <motion.img
                  whileHover={{ scale: 1.05 }}
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-32 h-32 rounded-full object-cover border-4 border-purple-500/30"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-purple-500/20 flex items-center justify-center border-4 border-purple-500/30">
                  <User size={64} className="text-purple-400" />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-2">顯示名稱</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm text-zinc-400 mb-2">用戶名</label>
            <input
              type="text"
              value={user?.username || ''}
              disabled
              className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-zinc-100 mb-4">安全性</h2>
          <div>
            <label className="block text-sm text-zinc-400 mb-2">新密碼 (留空則不修改)</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-zinc-100 mb-4">關於</h2>
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setShowTeam(true)}
              className="w-full flex items-center justify-between p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg transition-colors"
            >
              <span className="text-zinc-100">開發團隊</span>
              <span className="text-zinc-500">→</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setShowLegal(true)}
              className="w-full flex items-center justify-between p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg transition-colors"
            >
              <span className="text-zinc-100">法律條款</span>
              <span className="text-zinc-500">→</span>
            </motion.button>
            <div className="flex items-center justify-between p-3">
              <span className="text-zinc-100">版本</span>
              <span className="text-zinc-500">1.0.0</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSaving}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <Save size={18} className="mr-2" />
            {isSaving ? '保存中...' : '保存更改'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={logoutUser}
            className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 px-6 py-3 rounded-lg flex items-center justify-center border border-red-500/30 transition-colors"
          >
            <LogOut size={18} className="mr-2" />
            登出
          </motion.button>
        </div>
      </form>

      <AnimatePresence>
        {showTeam && <TeamModal onClose={() => setShowTeam(false)} />}
        {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
      </AnimatePresence>
    </div>
  );
};

const TeamModal = ({ onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-auto shadow-2xl"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-zinc-100">開發團隊</h2>
            <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100">
              <X size={24} />
            </button>
          </div>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-purple-500/20 mb-4">
              <img src="/logo.png" alt="Agenda+ Logo" className="w-24 h-24" />
            </div>
            <h3 className="text-3xl font-bold text-zinc-100 mb-2">Agenda+</h3>
            <p className="text-zinc-400">個人行程管理工具</p>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-zinc-100 mb-4">開發者</h4>
              <div className="bg-zinc-800 rounded-lg p-4">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <User size={24} className="text-purple-400" />
                  </div>
                  <div>
                    <p className="text-zinc-100 font-semibold">Jason Huang</p>
                    <p className="text-zinc-400 text-sm">開發者</p>
                  </div>
                </div>
                <p className="text-zinc-400 text-sm">全棧開發與設計</p>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-zinc-100 mb-4">技術棧</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-zinc-800 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <span className="text-purple-400 font-bold">S</span>
                    </div>
                    <div>
                      <p className="text-zinc-100 font-semibold">SwiftUI</p>
                      <p className="text-zinc-400 text-xs">iOS 開發</p>
                    </div>
                  </div>
                </div>
                <div className="bg-zinc-800 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <span className="text-purple-400 font-bold">R</span>
                    </div>
                    <div>
                      <p className="text-zinc-100 font-semibold">React</p>
                      <p className="text-zinc-400 text-xs">網頁前端</p>
                    </div>
                  </div>
                </div>
                <div className="bg-zinc-800 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <span className="text-purple-400 font-bold">N</span>
                    </div>
                    <div>
                      <p className="text-zinc-100 font-semibold">Node.js</p>
                      <p className="text-zinc-400 text-xs">後端服務</p>
                    </div>
                  </div>
                </div>
                <div className="bg-zinc-800 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <span className="text-purple-400 font-bold text-xs">SQL</span>
                    </div>
                    <div>
                      <p className="text-zinc-100 font-semibold">SQLite</p>
                      <p className="text-zinc-400 text-xs">數據存儲</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const LegalModal = ({ onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-auto shadow-2xl"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6 sticky top-0 bg-zinc-900 pb-4 border-b border-zinc-800">
            <h2 className="text-2xl font-bold text-zinc-100">法律條款</h2>
            <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100">
              <X size={24} />
            </button>
          </div>

          <div className="space-y-6">
            <section>
              <h3 className="text-xl font-semibold text-zinc-100 mb-3">服務條款</h3>
              <div className="text-zinc-400 text-sm leading-relaxed space-y-2">
                <p>歡迎使用 Agenda+。使用本應用即表示您同意以下條款：</p>
                <div className="pl-4 space-y-2">
                  <p><strong className="text-zinc-300">1. 使用條款</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>本應用僅供個人使用</li>
                    <li>您有責任保護您的帳號安全</li>
                    <li>禁止將本應用用於任何非法用途</li>
                  </ul>
                  <p><strong className="text-zinc-300">2. 隱私政策</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>您的數據存儲在本地服務器</li>
                    <li>我們不會分享您的個人信息給第三方</li>
                    <li>您可以隨時刪除您的帳號和數據</li>
                  </ul>
                  <p><strong className="text-zinc-300">3. 免責聲明</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>本應用按「現狀」提供，不提供任何明示或暗示的保證</li>
                    <li>我們不對數據丟失或服務中斷負責</li>
                    <li>建議定期備份您的數據</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold text-zinc-100 mb-3">隱私政策</h3>
              <div className="text-zinc-400 text-sm leading-relaxed space-y-2">
                <p><strong className="text-zinc-300">Agenda+ 重視您的隱私：</strong></p>
                <div className="pl-4 space-y-2">
                  <p><strong className="text-zinc-300">1. 數據收集</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>我們僅收集必要的帳號信息（用戶名、密碼）</li>
                    <li>所有數據加密存儲</li>
                    <li>密碼使用 bcrypt 加密</li>
                  </ul>
                  <p><strong className="text-zinc-300">2. 數據使用</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>數據僅用於提供服務</li>
                    <li>不會用於廣告或營銷</li>
                    <li>不會出售給第三方</li>
                  </ul>
                  <p><strong className="text-zinc-300">3. 數據安全</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>使用 HTTPS 加密傳輸</li>
                    <li>服務器安全防護</li>
                    <li>定期安全更新</li>
                  </ul>
                  <p><strong className="text-zinc-300">4. 您的權利</strong></p>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    <li>隨時查看您的數據</li>
                    <li>隨時刪除您的帳號</li>
                    <li>導出您的數據</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold text-zinc-100 mb-3">版權信息</h3>
              <div className="text-zinc-400 text-sm leading-relaxed">
                <p>© {new Date().getFullYear()} Jason Huang & Agenda+ Team</p>
                <p className="mt-2">本應用的所有代碼和設計均受版權保護。</p>
                <p>未經許可，不得複製、修改或分發本應用的任何部分。</p>
              </div>
            </section>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SettingsPage;
