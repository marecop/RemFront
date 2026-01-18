import React, { useState, useEffect } from 'react';
import { getContacts, createContact, updateContact, deleteContact } from '../services/api';
import { Plus, X, Trash2, User, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newContact, setNewContact] = useState({
    name: '',
    identity: '',
    tags: '',
    description: '',
    avatar_url: ''
  });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await getContacts();
      setContacts(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (newContact.id) {
        await updateContact(newContact.id, newContact);
      } else {
        await createContact(newContact);
      }
      setShowAddModal(false);
      setNewContact({ name: '', identity: '', tags: '', description: '', avatar_url: '' });
      fetchContacts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEdit = (contact) => {
    setNewContact(contact);
    setSelectedContact(null);
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('確定要刪除此人員嗎？')) return;
    try {
      await deleteContact(id);
      fetchContacts();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchText.toLowerCase()) ||
    (c.identity && c.identity.toLowerCase().includes(searchText.toLowerCase()))
  );

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
          <User className="mr-3 text-purple-500" />
          人際關係
        </h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <Plus size={18} className="mr-2" /> 新增人員
        </motion.button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" size={18} />
        <input
          type="text"
          placeholder="搜索人員..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-10 pr-4 py-2 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
        />
      </div>

      <div className="flex-1 overflow-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredContacts.map((contact, index) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 cursor-pointer group hover:border-purple-500/50 transition-all"
              onClick={() => setSelectedContact(contact)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  {contact.avatar_url ? (
                    <img
                      src={`data:image/png;base64,${contact.avatar_url}`}
                      alt={contact.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-purple-500/30"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center border-2 border-purple-500/30">
                      <User size={32} className="text-purple-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-100">{contact.name}</h3>
                    {contact.identity && (
                      <p className="text-sm text-zinc-400">{contact.identity}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(contact.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {contact.tags && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {contact.tags.split(',').map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 rounded-full"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}

              {contact.description && (
                <p className="text-sm text-zinc-500 line-clamp-2">{contact.description}</p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {showAddModal && (
        <ContactModal
          contact={newContact}
          setContact={setNewContact}
          onClose={() => {
            setShowAddModal(false);
            setNewContact({ name: '', identity: '', tags: '', description: '', avatar_url: '' });
          }}
          onSubmit={handleSave}
        />
      )}

      {selectedContact && (
        <ContactDetailModal
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
          onEdit={() => handleEdit(selectedContact)}
          onDelete={() => {
            handleDelete(selectedContact.id);
            setSelectedContact(null);
          }}
        />
      )}
    </div>
  );
};

const ContactModal = ({ contact, setContact, onClose, onSubmit }) => {
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        const base64 = reader.result.split(',')[1];
        setContact({ ...contact, avatar_url: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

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
        className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl w-full max-w-md shadow-2xl"
      >
        <h2 className="text-xl font-bold mb-4 text-zinc-100">{contact.id ? '編輯人員' : '新增人員'}</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="flex justify-center mb-4">
            <label className="cursor-pointer">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-purple-500" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-purple-500/20 flex items-center justify-center border-2 border-purple-500/30">
                  <User size={40} className="text-purple-400" />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">名字</label>
            <input
              value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">身份</label>
            <input
              value={contact.identity}
              onChange={(e) => setContact({ ...contact, identity: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100"
              placeholder="如: 同學、老師"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">標籤 (用逗號分隔)</label>
            <input
              value={contact.tags}
              onChange={(e) => setContact({ ...contact, tags: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">描述</label>
            <textarea
              value={contact.description}
              onChange={(e) => setContact({ ...contact, description: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-zinc-100 h-24"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded text-zinc-400 hover:text-zinc-100">
              取消
            </button>
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded">
              {contact.id ? '保存' : '創建'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const ContactDetailModal = ({ contact, onClose, onEdit, onDelete }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl w-full max-w-md shadow-2xl"
      >
        <div className="flex justify-center mb-4">
          {contact.avatar_url ? (
            <img
              src={`data:image/png;base64,${contact.avatar_url}`}
              alt={contact.name}
              className="w-32 h-32 rounded-full object-cover border-4 border-purple-500/30"
            />
          ) : (
            <div className="w-32 h-32 rounded-full bg-purple-500/20 flex items-center justify-center border-4 border-purple-500/30">
              <User size={64} className="text-purple-400" />
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold text-center mb-2 text-zinc-100">{contact.name}</h2>
        {contact.identity && (
          <p className="text-center text-zinc-400 mb-4">{contact.identity}</p>
        )}

        {contact.tags && (
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {contact.tags.split(',').map((tag, i) => (
              <span key={i} className="text-xs px-3 py-1 bg-purple-500/10 text-purple-400 rounded-full">
                {tag.trim()}
              </span>
            ))}
          </div>
        )}

        {contact.description && (
          <div className="bg-zinc-800 rounded-lg p-4 mb-4">
            <p className="text-zinc-300">{contact.description}</p>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button 
            onClick={onDelete} 
            className="flex-1 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg flex items-center justify-center transition-colors"
          >
            <Trash2 size={18} className="mr-2" /> 刪除
          </button>
          <button 
            onClick={onEdit} 
            className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center justify-center transition-colors"
          >
            <Plus size={18} className="mr-2 rotate-45" /> 編輯
          </button>
        </div>
        
        <button onClick={onClose} className="w-full mt-3 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg">
          關閉
        </button>
      </motion.div>
    </motion.div>
  );
};

export default ContactsPage;
