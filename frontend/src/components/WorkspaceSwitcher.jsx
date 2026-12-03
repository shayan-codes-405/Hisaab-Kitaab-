import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { STATES_LIST, UT_LIST } from '../constants/states';

const CATEGORY_LABELS = {
  stationery: 'Stationery',
  pharmacy: 'Pharmacy',
  electronics: 'Electronics',
  electricals: 'Electricals',
  automobile: 'Automobile',
  garments: 'Garments',
  cafe: 'Cafe & Food',
  general: 'Retail'
};

export const WorkspaceSwitcher = ({ collapsed = false, onCloseMobile }) => {
  const { business, businesses, switchBusiness, createBusiness, deleteBusiness, fetchBusinesses, isAdmin } = useAuth();

  const [open, setOpen] = useState(false);
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [deleteStoreTarget, setDeleteStoreTarget] = useState(null);
  const [isDeletingStore, setIsDeletingStore] = useState(false);
  const [isSubmittingStore, setIsSubmittingStore] = useState(false);
  const [newStoreForm, setNewStoreForm] = useState({
    business_name: '',
    business_category: 'stationery',
    phone: '',
    state: 'Maharashtra',
    gstin: '',
    address: ''
  });

  const containerRef = useRef(null);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const sectorLabel = CATEGORY_LABELS[business?.business_category] || business?.business_category || 'Retail';

  const handleCreateNewStore = async (e) => {
    e.preventDefault();
    if (!newStoreForm.business_name.trim()) return;
    setIsSubmittingStore(true);
    const success = await createBusiness(newStoreForm);
    setIsSubmittingStore(false);
    if (success) {
      setShowAddStoreModal(false);
      setNewStoreForm({
        business_name: '',
        business_category: 'stationery',
        phone: business?.phone || '',
        state: business?.state || 'Maharashtra',
        gstin: '',
        address: ''
      });
    }
  };

  const handleDeleteStore = async (store) => {
    if (!store?.id) return;
    setIsDeletingStore(true);
    const success = await deleteBusiness(store.id);
    setIsDeletingStore(false);
    if (success) {
      setDeleteStoreTarget(null);
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        padding: collapsed ? '10px 10px 4px' : '12px 12px 4px',
        position: 'relative'
      }}
    >
      {/* Sleek Workspace Card (or Compact Icon when Sidebar Collapsed) */}
      {isAdmin ? (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="workspace-switcher-card"
          title={collapsed ? `${business?.business_name || 'Workspace'} — Switch Store` : 'Switch or add store workspace'}
          style={{
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: collapsed ? '9px' : '9px 10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: collapsed ? 0 : 1 }}>
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                backgroundColor: 'rgba(59, 130, 246, 0.18)',
                border: '1px solid rgba(96, 165, 250, 0.28)',
                color: '#60A5FA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>

            {!collapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#F8FAFC',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    lineHeight: 1.25
                  }}
                >
                  {business?.business_name || 'My Store'}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'rgba(203, 213, 225, 0.7)',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    marginTop: '1px'
                  }}
                >
                  {sectorLabel} • Workspace
                </div>
              </div>
            )}
          </div>

          {!collapsed && (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(203, 213, 225, 0.75)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                flexShrink: 0,
                transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.18s ease'
              }}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          )}
        </button>
      ) : (
        <div
          className="workspace-switcher-card"
          style={{
            cursor: 'default',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '9px' : '9px 10px'
          }}
          title={`${business?.business_name || 'Assigned Store'} (${sectorLabel})`}
        >
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              backgroundColor: 'rgba(148, 163, 184, 0.14)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              color: '#CBD5E1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          {!collapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#F8FAFC',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  lineHeight: 1.25
                }}
              >
                {business?.business_name || 'Assigned Store'}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(203, 213, 225, 0.7)', marginTop: '1px' }}>
                {sectorLabel} • Branch
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Popover Dropdown (Admin Only) */}
      {isAdmin && open && (
        <div
          className="workspace-popover"
          style={{
            left: collapsed ? 'calc(100% + 8px)' : '12px',
            right: collapsed ? 'auto' : '12px',
            top: collapsed ? '10px' : 'calc(100% + 4px)',
            width: collapsed ? '270px' : 'auto'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 8px 8px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
              marginBottom: '6px'
            }}
          >
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Workspaces ({businesses?.length || 1})
            </span>
            <span style={{ fontSize: '10px', color: '#64748B' }}>Switch branch</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '240px', overflowY: 'auto' }}>
            {businesses && businesses.length > 0 ? (
              businesses.map((b) => {
                const isCurrent = b.id === business?.id;
                const canDelete = businesses.length > 1;
                const catName = CATEGORY_LABELS[b.business_category] || b.business_category || 'Retail';
                return (
                  <div
                    key={b.id}
                    className={`workspace-item ${isCurrent ? 'active' : ''}`}
                    onClick={() => {
                      if (!isCurrent) {
                        switchBusiness(b.id);
                        setOpen(false);
                        if (onCloseMobile) onCloseMobile();
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          backgroundColor: isCurrent ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                          color: isCurrent ? '#60A5FA' : '#94A3B8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          fontSize: '11px',
                          fontWeight: 700
                        }}
                      >
                        {(b.business_name || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              fontSize: '12.5px',
                              fontWeight: isCurrent ? 700 : 500,
                              color: '#F8FAFC',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {b.business_name}
                          </span>
                          {isCurrent && (
                            <span
                              style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                backgroundColor: '#60A5FA',
                                flexShrink: 0
                              }}
                            />
                          )}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '1px' }}>
                          {catName} • {b.state || 'India'}
                        </div>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen(false);
                          setDeleteStoreTarget(b);
                        }}
                        title={`Delete ${b.business_name}`}
                        style={{
                          backgroundColor: 'transparent',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '4px 6px',
                          color: '#64748B',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          flexShrink: 0
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#F87171';
                          e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = '#64748B';
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div style={{ padding: '8px', fontSize: '12px', color: '#94A3B8' }}>
                {business?.business_name || 'Primary Store'}
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid rgba(148, 163, 184, 0.16)', marginTop: '8px', paddingTop: '8px' }}>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setShowAddStoreModal(true);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 10px',
                backgroundColor: 'rgba(59, 130, 246, 0.16)',
                color: '#93C5FD',
                border: '1px dashed rgba(96, 165, 250, 0.4)',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add New Store / Branch
            </button>
          </div>
        </div>
      )}

      {/* Add New Store / Outlet Modal (portaled to body so sidebar transforms on mobile do not clip fixed position) */}
      {showAddStoreModal &&
        createPortal(
          <div className="modal-backdrop" style={{ zIndex: 2000 }} onClick={() => !isSubmittingStore && setShowAddStoreModal(false)}>
            <div
              className="modal-sheet"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '520px', borderRadius: '14px', overflow: 'hidden' }}
            >
              <div style={{ backgroundColor: '#041B4E', padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(96, 165, 250, 0.2)' }}>
                <div>
                  <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, backgroundColor: 'rgba(59, 130, 246, 0.25)', color: '#93C5FD', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginBottom: '5px' }}>
                    Multi-Branch Workspace
                  </span>
                  <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700, color: '#FFFFFF' }}>
                    Add New Store / Branch Outlet
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: '#CBD5E1' }}>
                    Create a separate store workspace under your HisabKitab account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddStoreModal(false)}
                  disabled={isSubmittingStore}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#CBD5E1',
                    fontSize: '18px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    lineHeight: 1
                  }}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateNewStore}>
                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px', backgroundColor: 'var(--color-paper)' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Store / Business Name *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. Apex Pharmacy, Metro Electronics"
                      value={newStoreForm.business_name}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, business_name: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Trade Category *</label>
                    <select
                      className="form-select"
                      required
                      value={newStoreForm.business_category}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, business_category: e.target.value })}
                    >
                      <option value="stationery">Books &amp; Stationery</option>
                      <option value="pharmacy">Pharmacy &amp; Healthcare</option>
                      <option value="electronics">Mobile, Computers &amp; Electronics</option>
                      <option value="electricals">Electricals, Hardware &amp; Lighting</option>
                      <option value="automobile">Automobile &amp; Spare Parts</option>
                      <option value="garments">Garments, Apparel &amp; Fashion</option>
                      <option value="cafe">Cafe, Bakery &amp; Fast Food</option>
                      <option value="general">General Retail &amp; Grocery</option>
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Store Phone *</label>
                      <input
                        type="tel"
                        required
                        className="form-input"
                        placeholder="e.g. 9876543210"
                        value={newStoreForm.phone}
                        onChange={(e) => setNewStoreForm({ ...newStoreForm, phone: e.target.value })}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">State *</label>
                      <select
                        className="form-select"
                        required
                        value={newStoreForm.state}
                        onChange={(e) => setNewStoreForm({ ...newStoreForm, state: e.target.value })}
                      >
                        <optgroup label="States (28)">
                          {STATES_LIST.map((s) => (
                            <option key={s.code} value={s.name}>
                              {s.name} ({s.code})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Union Territories (8)">
                          {UT_LIST.map((u) => (
                            <option key={u.code} value={u.name}>
                              {u.name} ({u.code})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">GSTIN (Optional)</label>
                    <input
                      type="text"
                      maxLength={15}
                      className="form-input"
                      style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}
                      placeholder="e.g. 27AAAAA0000A1Z5"
                      value={newStoreForm.gstin}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, gstin: e.target.value.toUpperCase() })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Shop Address (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Shop #12, Market Complex"
                      value={newStoreForm.address}
                      onChange={(e) => setNewStoreForm({ ...newStoreForm, address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    disabled={isSubmittingStore}
                    onClick={() => setShowAddStoreModal(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingStore}
                    className="btn btn-primary btn-sm"
                  >
                    {isSubmittingStore ? 'Creating Outlet...' : 'Create Store & Switch'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Store Confirmation Modal */}
      {deleteStoreTarget &&
        createPortal(
          <div className="modal-backdrop" style={{ zIndex: 2000 }} onClick={() => !isDeletingStore && setDeleteStoreTarget(null)}>
            <div
              className="modal-sheet"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '440px', borderRadius: '14px', overflow: 'hidden' }}
            >
              <div style={{ backgroundColor: 'var(--status-unpaid-bg)', padding: '16px 20px', borderBottom: '1px solid var(--status-unpaid-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(239,68,68,0.18)', color: 'var(--status-unpaid-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--status-unpaid-text)' }}>
                    Delete Store Outlet
                  </h4>
                  <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: 'var(--status-unpaid-text)', opacity: 0.85 }}>
                    Permanent removal of commercial branch
                  </p>
                </div>
              </div>

              <div className="modal-body" style={{ backgroundColor: 'var(--color-paper)' }}>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-charcoal)', lineHeight: 1.5 }}>
                  Are you sure you want to delete outlet <b>&quot;{deleteStoreTarget.business_name}&quot;</b>?
                </p>
                <div style={{ marginTop: '12px', padding: '10px 12px', backgroundColor: 'var(--color-stone-light)', borderRadius: '8px', border: '1px solid var(--color-stone)', fontSize: '11.5px', color: 'var(--color-muted)', lineHeight: 1.45 }}>
                  All previous invoices, stock ledger, and assigned staff will be safely preserved under your primary store.
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  disabled={isDeletingStore}
                  onClick={() => setDeleteStoreTarget(null)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeletingStore}
                  onClick={() => handleDeleteStore(deleteStoreTarget)}
                  style={{
                    backgroundColor: '#DC2626',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '7px',
                    padding: '7px 16px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: isDeletingStore ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isDeletingStore ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
