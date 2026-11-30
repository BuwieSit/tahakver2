import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search, Activity, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../supaBaseClient';

const ManageActivities = () => {
  const { activities, setActivities } = useData();
  const [localActivities, setLocalActivities] = useState(activities);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [activityToDelete, setActivityToDelete] = useState(null);
  const [editingActivity, setEditingActivity] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All Categories");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    icon: "Activity",
    category: "Wellness"
  });

  useEffect(() => {
    let isMounted = true;
    const fetchActivities = async () => {
      setLoading(true);
      setFetchError('');
      const { data, error } = await supabase.from('activities').select('*').order('id');
      if (!isMounted) return;
      if (error) {
        setFetchError(error.message || 'Unable to load activities. Please try again.');
      } else {
        const fetchedActivities = data || [];
        setLocalActivities(fetchedActivities);
      }
      setLoading(false);
    };

    fetchActivities().catch(error => {
      if (isMounted) {
        setFetchError(error.message || 'Unable to load activities. Please try again.');
        setLoading(false);
      }
    });
    return () => { isMounted = false; };
  }, [setActivities]);

  const categories = ["Wellness", "Adventure", "Food", "Leisure", "Culture"];

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setIsSuccessModalOpen(true);
    setTimeout(() => setIsSuccessModalOpen(false), 3000);
  };

  const handleOpenModal = (activity = null) => {
    setFormError('');
    if (activity) {
      setEditingActivity(activity);
      setFormData({
        name: activity.name,
        price: activity.price.toString(),
        icon: activity.icon,
        category: activity.category
      });
    } else {
      setEditingActivity(null);
      setFormData({
        name: "",
        price: "",
        icon: "Activity",
        category: "Wellness"
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingActivity(null);
    setFormError('');
  };

  const handleOpenDeleteModal = (activity) => {
    setActivityToDelete(activity);
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    if (saving) return;
    setIsDeleteModalOpen(false);
    setActivityToDelete(null);
    setDeleteError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const action = editingActivity ? "updated" : "added";

    setSaving(true);
    setFormError('');
    try {
      const activityValues = {
        name: formData.name,
        price: parseInt(formData.price, 10) || 0,
        icon: formData.icon,
        category: formData.category,
      };
      const { data, error } = editingActivity
        ? await supabase.from('activities').update(activityValues).eq('id', editingActivity.id).select().single()
        : await supabase.from('activities').insert(activityValues).select().single();
      if (error) throw error;

      const nextActivities = editingActivity
        ? localActivities.map(activity => activity.id === editingActivity.id ? data : activity)
        : [data, ...localActivities];
      setLocalActivities(nextActivities);
      setActivities(nextActivities.filter(activity => activity.is_active !== false));
      handleCloseModal();
      showSuccess(`Activity ${action} successfully!`);
    } catch (error) {
      setFormError(error.message || 'Unable to save activity. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (activityToDelete) {
      setSaving(true);
      setDeleteError('');
      try {
        const { error } = await supabase.from('activities').delete().eq('id', activityToDelete.id);
        if (error) throw error;
        const nextActivities = localActivities.filter(activity => activity.id !== activityToDelete.id);
        setLocalActivities(nextActivities);
        setActivities(nextActivities.filter(activity => activity.is_active !== false));
        handleCloseDeleteModal();
        showSuccess("Activity deleted successfully!");
      } catch (error) {
        setDeleteError(error.message || 'Unable to delete activity. Please try again.');
      } finally {
        setSaving(false);
      }
    }
  };

  const filteredActivities = localActivities.filter(activity => {
    const matchesSearch = String(activity.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "All Categories" || activity.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-page admin-catalog-page space-y-7">
      <div className="admin-page-heading">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-100">Activities</h1>
          <p className="mt-1 text-sm text-gray-400">Individual experiences for custom bookings.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="admin-control admin-control-primary"
        >
          <Plus size={20} />
          <span>Add New Activity</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="admin-filter-bar">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input 
            type="text" 
            placeholder="Search activities..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-search-input admin-search-input-plain"
          />
        </div>
        <select 
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="admin-select"
        >
          <option>All Categories</option>
          {categories.map(cat => <option key={cat}>{cat}</option>)}
        </select>
      </div>

      {fetchError && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{fetchError}</p>}

      <div className="admin-table-wrap">
        <div className="overflow-x-auto">
          <table className="admin-data-table w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm">
                <th className="px-5 py-3 font-medium">Activity</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price per person</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? Array.from({ length: 3 }, (_, index) => (
                <tr key={`loading-${index}`}>
                  <td colSpan="4" className="px-5 py-5"><div className="h-4 animate-pulse rounded bg-gray-800" /></td>
                </tr>
              )) : filteredActivities.map((activity) => (
                <tr key={activity.id} className="admin-data-row">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="admin-row-icon"><Activity size={18} aria-hidden="true" /></div>
                      <div>
                        <span className="block font-medium text-gray-200">{activity.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-400">{activity.category}</td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-gray-200">&#8369;{Number(activity.price).toLocaleString()}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => handleOpenModal(activity)} aria-label={`Edit ${activity.name}`} className="admin-icon-button">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleOpenDeleteModal(activity)} aria-label={`Delete ${activity.name}`} className="admin-icon-button admin-icon-button-danger">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredActivities.length === 0 && (
                <tr><td colSpan="4" className="px-5 py-14 text-center text-gray-400">No activities found matching your criteria.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Main Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/85" onClick={handleCloseModal}></div>
          <div className="relative bg-gray-900 border border-gray-800 w-full max-w-md rounded-2xl overflow-hidden animate__animated animate__zoomIn animate__faster">
            <div className="p-8 border-b border-gray-800 flex justify-between items-center bg-gray-900">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-xl">
                  {editingActivity ? <Edit2 size={24} className="text-emerald-500" /> : <Plus size={24} className="text-emerald-500" />}
                </div>
                {editingActivity ? 'Edit Activity' : 'Add New Activity'}
              </h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-gray-800 rounded-xl transition-colors text-gray-400">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-sm font-medium text-gray-300">Icon name</label>
                  <input 
                    type="text" 
                    name="icon"
                    required
                    maxLength="2"
                    value={formData.icon}
                    onChange={handleInputChange}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-center text-xl text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-3">
                  <label className="text-sm font-medium text-gray-300">Activity Name</label>
                  <input 
                    type="text" 
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Forest Bathing" 
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Category</label>
                <select 
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  {categories.map(cat => <option key={cat}>{cat}</option>)}
                </select>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Price (₱)</label>
                <input 
                  type="number" 
                  name="price"
                  required
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="500" 
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              
              {formError && <p role="alert" className="text-sm text-red-400">{formError}</p>}
              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <button 
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded-xl transition-colors order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 order-1 sm:order-2"
                >
                  {saving ? <span>Saving…</span> : <><CheckCircle2 size={18} /><span>{editingActivity ? 'Update' : 'Save'}</span></>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={handleCloseDeleteModal}></div>
          <div className="relative bg-gray-900 border border-gray-800 w-full max-w-sm rounded-3xl overflow-hidden animate__animated animate__headShake animate__faster">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Are you sure?</h2>
              <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                You are about to delete <span className="text-gray-200 font-bold">"{activityToDelete?.name}"</span>. This action cannot be undone.
              </p>
              {deleteError && <p role="alert" className="mb-4 text-sm text-red-400">{deleteError}</p>}
              <div className="flex gap-3">
                <button 
                  onClick={handleCloseDeleteModal}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  No, Keep it
                </button>
                <button 
                  disabled={saving}
                  onClick={confirmDelete}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-red-900/20"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setIsSuccessModalOpen(false)}></div>
          <div className="relative bg-emerald-600 w-full max-w-xs rounded-3xl shadow-2xl overflow-hidden animate__animated animate__bounceIn">
            <div className="p-8 text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="text-xl font-bold mb-1">Success!</h2>
              <p className="text-emerald-50 text-sm">{successMessage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageActivities;
