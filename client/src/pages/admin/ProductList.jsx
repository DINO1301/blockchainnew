import React, { useEffect, useState } from 'react';
import { db } from '../../services/firebase';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { Edit3, Save, Loader2, Plus, X, Pill, Clock, FileText, ShieldAlert, Archive, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, 'products'));
    setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const startEdit = (p) => {
    setEditing(p.id);
    setForm({
      name: p.name || '',
      price: p.price || '',
      description: p.description || '',
      imageUrl: p.imageUrl || '',
      imageUrlsText: Array.isArray(p.imageUrls) ? p.imageUrls.join(', ') : '',
      dosageForm: p.dosageForm || '',
      expiryMonths: p.expiryMonths ?? '',
      ingredients: p.ingredients || '',
      uses: p.uses || '',
      directions: p.directions || '',
      sideEffects: p.sideEffects || '',
      storage: p.storage || '',
      precautions: p.precautions || ''
    });
  };

  const cancel = () => {
    setEditing(null);
    setForm({});
  };

  const save = async () => {
    setSaving(true);
    try {
      const extraUrls = (form.imageUrlsText || '').split(',').map(u => u.trim()).filter(Boolean);
      await updateDoc(doc(db, 'products', editing), {
        ...form,
        imageUrls: extraUrls,
        imageUrl: form.imageUrl || extraUrls[0] || '',
        price: Number(form.price),
        expiryMonths: form.expiryMonths ? Number(form.expiryMonths) : null,
        updatedAt: new Date().toISOString()
      });
      await load();
      cancel();
      alert('✅ Đã cập nhật sản phẩm');
    } catch (e) {
      alert('Lỗi: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Quản lý sản phẩm</h1>
        <Link to="/admin/products/new" className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg">
          <Plus size={18}/> Thêm sản phẩm
        </Link>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-2 text-left">Tên</th>
              <th className="px-4 py-2 text-left">Giá</th>
              <th className="px-4 py-2 text-left">Dạng</th>
              <th className="px-4 py-2 text-left">HSD</th>
              <th className="px-4 py-2">Sửa</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-4" colSpan="5">Đang tải...</td></tr>
            ) : products.length === 0 ? (
              <tr><td className="px-4 py-4 text-gray-500" colSpan="5">Chưa có sản phẩm</td></tr>
            ) : (
              products.map(p => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-2">{p.name}</td>
                  <td className="px-4 py-2">{p.price?.toLocaleString()} ₫</td>
                  <td className="px-4 py-2">{p.dosageForm || '-'}</td>
                  <td className="px-4 py-2">{p.expiryMonths ? p.expiryMonths + ' tháng' : '-'}</td>
                  <td className="px-4 py-2 text-center">
                    <button onClick={() => startEdit(p)} className="inline-flex items-center gap-1 text-primary hover:text-indigo-700">
                      <Edit3 size={16}/> Sửa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div 
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
          onClick={cancel}
        >
          <div 
            className="bg-white w-full md:max-w-5xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl border p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header giống form Thêm */}
            <div className="flex items-center gap-3 mb-6 border-b pb-4 sticky top-0 bg-white z-10">
              <div className="p-3 bg-indigo-100 rounded-full text-primary">
                <Edit3 size={22} />
              </div>
              <div className="mr-auto">
                <h2 className="text-2xl font-bold text-gray-800">Sửa Sản Phẩm</h2>
                <p className="text-gray-500 text-sm">Chỉnh sửa thông tin và xác nhận để cập nhật</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={cancel} className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">Hủy sửa</button>
                <button onClick={save} disabled={saving} className="px-4 py-2 bg-primary text-white rounded-lg inline-flex items-center gap-2">
                  {saving ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>}
                  Xác nhận
                </button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tên thuốc / Sản phẩm</label>
                  <input
                    className="w-full px-3 py-2 border rounded"
                    placeholder="VD: Panadol Extra"
                    value={form.name}
                    onChange={e=>setForm({...form, name:e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giá bán niêm yết (VNĐ)</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded"
                    placeholder="VD: 50000"
                    value={form.price}
                    onChange={e=>setForm({...form, price:e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><Pill size={14}/> Dạng bào chế</label>
                    <input
                      className="w-full px-3 py-2 border rounded"
                      placeholder="VD: Viên nén bao phim"
                      value={form.dosageForm}
                      onChange={e=>setForm({...form, dosageForm:e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><Clock size={14}/> Hạn sử dụng (tháng)</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border rounded"
                      placeholder="VD: 36"
                      value={form.expiryMonths}
                      onChange={e=>setForm({...form, expiryMonths:e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FileText size={14}/> Mô tả công dụng</label>
                  <textarea
                    rows="4"
                    className="w-full px-3 py-2 border rounded"
                    placeholder="VD: Giảm đau, hạ sốt nhanh chóng..."
                    value={form.description}
                    onChange={e=>setForm({...form, description:e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FileText size={14}/> Thành phần</label>
                  <textarea
                    rows="3"
                    className="w-full px-3 py-2 border rounded"
                    placeholder="Mỗi viên chứa..."
                    value={form.ingredients}
                    onChange={e=>setForm({...form, ingredients:e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FileText size={14}/> Công dụng</label>
                    <textarea
                      rows="3"
                      className="w-full px-3 py-2 border rounded"
                      placeholder="Chỉ định, điều trị..."
                      value={form.uses}
                      onChange={e=>setForm({...form, uses:e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FileText size={14}/> Cách dùng</label>
                    <textarea
                      rows="3"
                      className="w-full px-3 py-2 border rounded"
                      placeholder="Liều dùng, thời điểm..."
                      value={form.directions}
                      onChange={e=>setForm({...form, directions:e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><ShieldAlert size={14}/> Tác dụng phụ</label>
                    <textarea
                      rows="3"
                      className="w-full px-3 py-2 border rounded"
                      placeholder="Buồn ngủ, chóng mặt..."
                      value={form.sideEffects}
                      onChange={e=>setForm({...form, sideEffects:e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><Archive size={14}/> Bảo quản</label>
                    <textarea
                      rows="3"
                      className="w-full px-3 py-2 border rounded"
                      placeholder="Nhiệt độ, tránh ẩm..."
                      value={form.storage}
                      onChange={e=>setForm({...form, storage:e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><ShieldAlert size={14}/> Lưu ý</label>
                  <textarea
                    rows="3"
                    className="w-full px-3 py-2 border rounded"
                    placeholder="Chống chỉ định, thận trọng..."
                    value={form.precautions}
                    onChange={e=>setForm({...form, precautions:e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Link Ảnh sản phẩm (URL)</label>
                  <div className="flex gap-2">
                    <input
                      className="w-full px-3 py-2 border rounded"
                      placeholder="https://..."
                      value={form.imageUrl || ''}
                      onChange={e=>setForm({...form, imageUrl:e.target.value})}
                    />
                    <div className="p-2 bg-gray-100 rounded border">
                      <ImageIcon size={20} className="text-gray-500" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">*Tip: Dán URL ảnh để xem trước.</p>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-xl h-48 flex items-center justify-center overflow-hidden bg-gray-50">
                  {form.imageUrl ? (
                    <img src={form.imageUrl} alt="Preview" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-gray-400 text-sm">Xem trước hình ảnh</span>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Danh sách ảnh bổ sung (phân tách bằng dấu phẩy)</label>
                  <textarea
                    rows="3"
                    className="w-full px-3 py-2 border rounded"
                    placeholder="https://..., https://..., ..."
                    value={form.imageUrlsText || ''}
                    onChange={e=>setForm({...form, imageUrlsText: e.target.value})}
                  />
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {(form.imageUrlsText || '').split(',').map(u => u.trim()).filter(Boolean).map((u, i) => (
                      <div key={i} className="w-full h-16 border rounded overflow-hidden">
                        <img src={u} className="w-full h-full object-cover" alt={`extra-${i}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
