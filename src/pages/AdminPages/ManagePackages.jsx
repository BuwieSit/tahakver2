import React, { useEffect, useRef, useState } from 'react';
import { Plus, Edit2, Trash2, Search, Package, X, CheckCircle2, AlertTriangle, PartyPopper } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../supaBaseClient';

const toAppPackage = (row, fallback = {}) => ({
  ...fallback,
  ...row,
  group: row.group_size ?? row.group ?? fallback.group ?? '',
  desc: row.description ?? row.desc ?? fallback.desc ?? '',
  img: row.image_url ?? fallback.img,
});

const ManagePackages = () => {
  const { packages, setPackages } = useData();
  const packagesRef = useRef(packages);
  const [localPackages, setLocalPackages] = useState(packages);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [packageToDelete, setPackageToDelete] = useState(null);
  const [editingPackage, setEditingPackage] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDuration, setFilterDuration] = useState("All Durations");
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    duration: "Day Trip",
    group: "",
    desc: ""
  });

  useEffect(() => {
    packagesRef.current = packages;
  }, [packages]);

  useEffect(() => {
    let isMounted = true;
    const fetchPackages = async () => {
      setLoading(true);
      setFetchError('');
      const { data, error } = await supabase.from('packages').select('*').order('id');
      if (!isMounted) return;
      if (error) {
        setFetchError(error.message || 'Unable to load packages. Please try again.');
      } else {
        const mappedPackages = (data || []).map(row => toAppPackage(
          row,
          packagesRef.current.find(pkg => String(pkg.id) === String(row.id)),
        ));
        setLocalPackages(mappedPackages);
      }
      setLoading(false);
    };

    fetchPackages().catch(error => {
      if (isMounted) {
        setFetchError(error.message || 'Unable to load packages. Please try again.');
        setLoading(false);
      }
    });
    return () => { isMounted = false; };
  }, [setPackages]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setIsSuccessModalOpen(true);
    // Automatically close after 3 seconds
    setTimeout(() => {
      setIsSuccessModalOpen(false);
    }, 3000);
  };

  const handleOpenModal = (pkg = null) => {
    setFormError('');
    if (pkg) {
      setEditingPackage(pkg);
      setFormData({
        title: pkg.title,
        price: pkg.price,
        duration: pkg.duration,
        group: pkg.group,
        desc: pkg.desc
      });
    } else {
      setEditingPackage(null);
      setFormData({
        title: "",
        price: "",
        duration: "Day Trip",
        group: "",
        desc: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingPackage(null);
    setFormError('');
  };

  const handleOpenDeleteModal = (pkg) => {
    setPackageToDelete(pkg);
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    if (saving) return;
    setIsDeleteModalOpen(false);
    setPackageToDelete(null);
    setDeleteError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericPrice = Number(formData.price) || 0;
    const action = editingPackage ? "updated" : "added";

    setSaving(true);
    setFormError('');
    try {
      const packageValues = {
        title: formData.title,
        price: numericPrice,
        duration: formData.duration,
        group_size: formData.group,
        description: formData.desc,
      };

      const { data, error } = editingPackage
        ? await supabase.from('packages').update(packageValues).eq('id', editingPackage.id).select().single()
        : await supabase.from('packages').insert(packageValues).select().single();
      if (error) throw error;

      const savedPackage = toAppPackage(data, editingPackage || {});
      const nextPackages = editingPackage
        ? localPackages.map(pkg => pkg.id === editingPackage.id ? savedPackage : pkg)
        : [savedPackage, ...localPackages];
      setLocalPackages(nextPackages);
      setPackages(nextPackages.filter(pkg => pkg.is_active !== false));
      handleCloseModal();
      showSuccess(`Package ${action} successfully!`);
    } catch (error) {
      setFormError(error.message || 'Unable to save package. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (packageToDelete) {
      setSaving(true);
      setDeleteError('');
      try {
        const { error } = await supabase.from('packages').delete().eq('id', packageToDelete.id);
        if (error) throw error;
        const nextPackages = localPackages.filter(pkg => pkg.id !== packageToDelete.id);
        setLocalPackages(nextPackages);
        setPackages(nextPackages.filter(pkg => pkg.is_active !== false));
        handleCloseDeleteModal();
        showSuccess("Package deleted successfully!");
      } catch (error) {
        setDeleteError(error.message || 'Unable to delete package. Please try again.');
      } finally {
        setSaving(false);
      }
    }
  };

  const filteredPackages = localPackages.filter(pkg => {
    const matchesSearch = String(pkg.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          String(pkg.desc || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDuration = filterDuration === "All Durations" || pkg.duration === filterDuration;
    return matchesSearch && matchesDuration;
  });

  return (
    <div className="admin-page admin-catalog-page space-y-7">
      <div className="admin-page-heading">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-100">Packages</h1>
          <p className="mt-1 text-sm text-gray-400">Add, edit or remove tour packages.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="admin-control admin-control-primary"
        >
          <Plus size={20} />
          <span>Add New Package</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="admin-filter-bar">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input 
            type="text" 
            placeholder="Search packages..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-search-input"
          />
        </div>
        <select 
          value={filterDuration}
          onChange={(e) => setFilterDuration(e.target.value)}
          className="admin-select"
        >
          <option>All Durations</option>
          <option>Day Trip</option>
          <option>2 Days, 1 Night</option>
          <option>3 Days, 2 Nights</option>
        </select>
      </div>

      {fetchError && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{fetchError}</p>}

      {/* Packages Table */}
      <div className="admin-table-wrap">
        <div className="overflow-x-auto">
          <table className="admin-data-table w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm">
                <th className="px-5 py-3 font-medium">Package name</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Duration</th>
                <th className="px-5 py-3 font-medium">Group size</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? Array.from({ length: 3 }, (_, index) => (
                <tr key={`loading-${index}`}>
                  <td colSpan="5" className="px-5 py-5"><div className="h-4 animate-pulse rounded bg-gray-800" /></td>
                </tr>
              )) : filteredPackages.map((pkg) => (
                <tr key={pkg.id} className="admin-data-row">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="admin-row-icon">
                        <Package size={20} />
                      </div>
                      <div>
                        <span className="font-medium text-gray-200 block">{pkg.title}</span>
                        <span className="mt-0.5 block max-w-[34rem] truncate text-xs text-gray-500">{pkg.desc}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-gray-200">&#8369;{Number(pkg.price).toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-gray-400">{pkg.duration}</td>
                  <td className="px-5 py-3.5 text-gray-400">{pkg.group}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleOpenModal(pkg)}
                        aria-label={`Edit ${pkg.title}`}
                        className="admin-icon-button"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleOpenDeleteModal(pkg)}
                        aria-label={`Delete ${pkg.title}`}
                        className="admin-icon-button admin-icon-button-danger"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredPackages.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-14 text-center text-gray-400">
                    No packages found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/85" onClick={handleCloseModal}></div>
          <div className="relative bg-gray-900 border border-gray-800 w-full max-w-lg rounded-2xl overflow-hidden animate__animated animate__zoomIn animate__faster">
            <div className="p-8 border-b border-gray-800 flex justify-between items-center bg-gray-900">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-xl">
                  {editingPackage ? <Edit2 size={24} className="text-emerald-500" /> : <Plus size={24} className="text-emerald-500" />}
                </div>
                {editingPackage ? 'Edit Package' : 'Add New Package'}
              </h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-gray-800 rounded-xl transition-colors text-gray-400">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Package Title</label>
                <input 
                  type="text" 
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Ugnayan: The Connection" 
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-300">Price (₱)</label>
                  <input 
                    type="number" 
                    name="price"
                    required
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="2500" 
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-300">Duration</label>
                  <select 
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    <option>Day Trip</option>
                    <option>2 Days, 1 Night</option>
                    <option>3 Days, 2 Nights</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Group Size</label>
                <input 
                  type="text" 
                  name="group"
                  required
                  value={formData.group}
                  onChange={handleInputChange}
                  placeholder="e.g. 2-4 persons" 
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Description</label>
                <textarea 
                  name="desc"
                  required
                  rows="3"
                  value={formData.desc}
                  onChange={handleInputChange}
                  placeholder="Describe the experience..." 
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-gray-200 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                ></textarea>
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
                  {saving ? <span>Saving…</span> : <><CheckCircle2 size={18} /><span>{editingPackage ? 'Update' : 'Save'} Package</span></>}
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
                You are about to delete <span className="text-gray-200 font-bold">"{packageToDelete?.title}"</span>. This action cannot be undone.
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

export default ManagePackages;
