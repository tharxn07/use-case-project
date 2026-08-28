import React, { useState, useEffect } from 'react';
import { Users, Shield, Check, AlertCircle, Loader2 } from 'lucide-react';
import { userApi } from '../../api';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userApi.getUsers();
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      await userApi.updateRole(userId, { role: newRole });
      setUsers(prev => prev.map(u => (u._id === userId ? { ...u, role: newRole } : u)));
    } catch (err) {
      console.error('Failed to update role:', err);
      alert('Error updating user role.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            <span>Enterprise User Governance & RBAC Roles</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Assign security clearance, authoring permissions, and department classifications
          </p>
        </div>
      </div>

      {/* User Directory Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        {loading ? (
          <div className="py-16 flex justify-center items-center">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Department & Title</th>
                  <th className="p-3.5">Active Role (RBAC)</th>
                  <th className="p-3.5">Permissions Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((user) => (
                  <tr key={user._id || user.id} className="bg-white dark:bg-slate-900 hover:bg-slate-50/60 dark:hover:bg-slate-850/50">
                    
                    {/* User Avatar + Name */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                          alt={user.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">ID: {user._id}</div>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="p-3.5 font-mono text-slate-600 dark:text-slate-400">
                      {user.email}
                    </td>

                    {/* Department & Title */}
                    <td className="p-3.5">
                      <div className="text-slate-800 dark:text-slate-200 font-medium">{user.title}</div>
                      <span className="text-[10px] text-slate-500">{user.department}</span>
                    </td>

                    {/* Role Select */}
                    <td className="p-3.5">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                        disabled={updatingId === user._id}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg border focus:outline-none ${
                          user.role === 'admin'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                            : user.role === 'editor'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                        }`}
                      >
                        <option value="admin">Admin (Full Access)</option>
                        <option value="editor">Editor (Author & Edit)</option>
                        <option value="viewer">Viewer (Read Only)</option>
                      </select>
                    </td>

                    {/* Permission Description */}
                    <td className="p-3.5 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                      {user.role === 'admin' && 'Restricted & Confidential Docs, User Governance, Audit Log Inspection'}
                      {user.role === 'editor' && 'Confidential & Internal Docs, Document Authoring, SOP Workflows'}
                      {user.role === 'viewer' && 'Public & Internal Docs, Semantic AI Search, FAQ Helpfulness Voting'}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
