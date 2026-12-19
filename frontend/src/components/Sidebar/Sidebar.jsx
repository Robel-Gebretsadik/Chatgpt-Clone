import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
  Trash2,
  Pencil,
  Check,
  X,
  LogOut,
  LogIn,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const API_BASE_URL = 'https://chatgpt-clone-backend-rvih.onrender.com/api';

/** Group sessions by Today / Yesterday / Previous 7 days / Older */
function groupSessions(sessions) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday - 86400000);
  const startOf7Days = new Date(startOfToday - 6 * 86400000);

  const groups = { Today: [], Yesterday: [], 'Previous 7 days': [], Older: [] };

  sessions.forEach(s => {
    const d = new Date(s.updated_at);
    if (d >= startOfToday) groups['Today'].push(s);
    else if (d >= startOfYesterday) groups['Yesterday'].push(s);
    else if (d >= startOf7Days) groups['Previous 7 days'].push(s);
    else groups['Older'].push(s);
  });

  return groups;
}

export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  collapsed,
  onToggleCollapse,
  user,
  onLogout,
  isGuest,
}) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const editRef = useRef(null);

  useEffect(() => {
    if (editingId && editRef.current) editRef.current.focus();
  }, [editingId]);

  const startEdit = (e, session) => {
    e.stopPropagation();
    setEditingId(session.id);
    setEditTitle(session.title);
  };

  const confirmEdit = async (e, id) => {
    e?.stopPropagation();
    if (editTitle.trim()) await onRenameSession(id, editTitle.trim());
    setEditingId(null);
  };

  const cancelEdit = e => {
    e?.stopPropagation();
    setEditingId(null);
  };

  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') confirmEdit(e, id);
    if (e.key === 'Escape') cancelEdit(e);
  };

  const filtered = sessions.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );
  const groups = groupSessions(filtered);

  if (collapsed) {
    return (
      <>
        {/* Mobile backdrop — tap to close */}
        <div className={styles.mobileBackdrop} onClick={onToggleCollapse} />
        <aside className={`${styles.sidebar} ${styles.collapsed}`}>
          <div className={styles.collapsedActions}>
            <button className={styles.iconBtn} onClick={onToggleCollapse} title='Expand sidebar'>
              <PanelLeftOpen size={20} />
            </button>
            <button className={styles.iconBtn} onClick={onNewChat} title='New chat'>
              <SquarePen size={20} />
            </button>
          </div>
        </aside>
      </>
    );
  }

  return (
    <aside className={styles.sidebar}>
      {/* Header */}
      <div className={styles.header}>
        <button className={styles.iconBtn} onClick={onToggleCollapse} title='Collapse sidebar'>
          <PanelLeftClose size={20} />
        </button>
        <button className={styles.newChatBtn} onClick={onNewChat} title='New chat'>
          <SquarePen size={18} />
          <span>New chat</span>
        </button>
      </div>

      {/* Search */}
      <div className={styles.searchWrap}>
        <Search size={14} className={styles.searchIcon} />
        <input
          className={styles.searchInput}
          placeholder='Search chats'
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button className={styles.clearSearch} onClick={() => setSearch('')}>
            <X size={12} />
          </button>
        )}
      </div>

      {/* Session List */}
      <nav className={styles.nav}>
        {Object.entries(groups).map(([label, items]) =>
          items.length === 0 ? null : (
            <div key={label} className={styles.group}>
              <div className={styles.groupLabel}>{label}</div>
              {items.map(session => (
                <div
                  key={session.id}
                  className={`${styles.item} ${session.id === activeSessionId ? styles.active : ''}`}
                  onClick={() => onSelectSession(session.id)}
                >
                  {editingId === session.id ? (
                    <div className={styles.editRow} onClick={e => e.stopPropagation()}>
                      <input
                        ref={editRef}
                        className={styles.editInput}
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        onKeyDown={e => handleEditKeyDown(e, session.id)}
                      />
                      <button className={styles.iconBtn} onClick={e => confirmEdit(e, session.id)}>
                        <Check size={13} />
                      </button>
                      <button className={styles.iconBtn} onClick={cancelEdit}>
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <MessageSquare size={15} className={styles.chatIcon} />
                      <span className={styles.itemTitle}>{session.title}</span>
                      <div className={styles.itemActions}>
                        <button
                          className={styles.iconBtn}
                          title='Rename'
                          onClick={e => startEdit(e, session)}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          className={`${styles.iconBtn} ${styles.deleteBtn}`}
                          title='Delete'
                          onClick={e => {
                            e.stopPropagation();
                            setConfirmDeleteId(session.id);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {sessions.length === 0 && (
          <div className={styles.emptyHint}>No chats yet — start a conversation!</div>
        )}
        {sessions.length > 0 && filtered.length === 0 && (
          <div className={styles.emptyHint}>No results for "{search}"</div>
        )}
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        {isGuest ? (
          <div className={styles.guestFooter}>
            <p className={styles.guestHint}>Sign in to save your chats</p>
            <button className={styles.signInBtn} onClick={onLogout}>
              <LogIn size={15} />
              Sign in
            </button>
          </div>
        ) : (
          <div className={styles.user}>
            <div className={styles.avatar}>
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'U'}
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user?.name || 'User'}</span>
              <span className={styles.userPlan}>{user?.email || ''}</span>
            </div>
            <button className={styles.iconBtn} onClick={onLogout} title='Log out' style={{ marginLeft: 'auto' }}>
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {confirmDeleteId && (
        <div className={styles.confirmOverlay} onClick={() => setConfirmDeleteId(null)}>
          <div className={styles.confirmBox} onClick={e => e.stopPropagation()}>
            <p className={styles.confirmText}>Delete this chat? This cannot be undone.</p>
            <div className={styles.confirmActions}>
              <button className={styles.confirmCancel} onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </button>
              <button
                className={styles.confirmDelete}
                onClick={() => {
                  onDeleteSession(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
