import React, { useState, useEffect } from 'react';
import api from './services/api';
import {
  Target, CheckCircle2, TrendingUp, Award, Zap,
  ChevronRight, BookOpen, Layers, LogIn, User,
  LayoutDashboard, ClipboardList, Settings, LogOut, MoreVertical
} from 'lucide-react';

const calculateGPA = (results) => {
  if (!results || results.length === 0) return '0.00';
  const graded = results.filter(r => r.score !== null);
  if (graded.length === 0) return '0.00';
  const sum = graded.reduce((acc, r) => acc + (r.score || 0), 0);
  return (sum / (graded.length * 4) * 4).toFixed(2);
};

const competencyLevels = [
  { level: 1, title: "ปฏิบัติงานในหน้าที่ให้ถูกต้อง", description: "ตั้งใจทำงานตามที่ได้รับมอบหมายให้ถูกต้องครบถ้วน", icon: <CheckCircle2 className="w-5 h-5 text-blue-500" />, color: "bg-blue-50" },
  { level: 2, title: "พัฒนาการทำงานให้ดีขึ้น", description: "ปรับปรุงวิธีการทำงานให้มีประสิทธิภาพมากขึ้น", icon: <TrendingUp className="w-5 h-5 text-emerald-500" />, color: "bg-emerald-50" },
  { level: 3, title: "กำหนดมาตรฐานการทำงาน", description: "สร้างเกณฑ์และกระบวนการทำงานที่เป็นมาตรฐาน", icon: <Layers className="w-5 h-5 text-amber-500" />, color: "bg-amber-50" },
  { level: 4, title: "ริเริ่มท้าทายเป้าหมายใหม่", description: "กล้าที่จะตั้งเป้าหมายที่ท้าทายขึ้น", icon: <Zap className="w-5 h-5 text-purple-500" />, color: "bg-purple-50" },
  { level: 5, title: "เป็นต้นแบบของความสำเร็จ", description: "สร้างผลงานระดับแนวหน้า เป็นที่ยอมรับ", icon: <Award className="w-5 h-5 text-rose-500" />, color: "bg-rose-50" }
];

const Nav = ({ user, serverStatus, logout, setView }) => (
  <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
      <div className="p-1.5 bg-blue-600 rounded-lg shadow-sm">
        <Target className="w-5 h-5 text-white" />
      </div>
      <h1 className="text-lg font-bold text-slate-800">แบบประเมิน<span className="text-blue-600">บุคคลากร</span></h1>
    </div>

    <div className="flex items-center gap-6">
      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold">
        <div className={`w-1.5 h-1.5 rounded-full ${serverStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
        <span className={serverStatus === 'online' ? 'text-emerald-700' : 'text-rose-700'}>
          SERVER {serverStatus.toUpperCase()}
        </span>
      </div>

      {user ? (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
              {user.role[0]}
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-slate-800 leading-tight">{user.name}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-tighter">{user.role}</span>
            </div>
          </div>
          <button onClick={logout} className="p-2 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-500 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button onClick={() => setView('login')} className="text-slate-600 px-4 py-2 text-sm font-medium hover:text-blue-600 transition-colors">เข้าสู่ระบบ</button>
          <button onClick={() => setView('register')} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <User className="w-4 h-4" />
            ลงทะเบียน
          </button>
        </div>
      )}
    </div>
  </nav>
);

const DashboardLayout = ({ children, title, user, serverStatus, logout, setView }) => (
  <div className="min-h-screen bg-slate-50">
    <Nav user={user} serverStatus={serverStatus} logout={logout} setView={setView} />
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-slate-500">ยินดีต้อนรับกลับ, คุณ {user?.name}</p>
      </header>
      {children}
    </div>
  </div>
);
const AdminUserManager = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'Evaluatee', password: '' });

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data || []);
    } catch (err) { alert('โหลดผู้ใช้ล้มเหลว'); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.patch(`/users/${editingUser.id}`, form);
      } else {
        await api.post('/users', form);
      }
      fetchUsers();
      setShowModal(false);
      setEditingUser(null);
      setForm({ name: '', email: '', role: 'Evaluatee', password: '' });
    } catch (err) { alert(err.response?.data?.error || 'ดำเนินการล้มเหลว'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('ยืนยันการลบผู้ใช้?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) { alert('ลบผู้ใช้ล้มเหลว'); }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center">
        <h4 className="font-bold text-slate-800">รายชื่อผู้ใช้งานทั้งหมด</h4>
        <button onClick={() => { setEditingUser(null); setForm({ name: '', email: '', role: 'Evaluatee', password: '' }); setShowModal(true); }} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
          <User className="w-4 h-4" /> เพิ่มผู้ใช้ใหม่
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">ชื่อ</th>
              <th className="px-6 py-4">อีเมล</th>
              <th className="px-6 py-4">บทบาท</th>
              <th className="px-6 py-4 text-right">ดำเนินการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-800">{u.name}</td>
                <td className="px-6 py-4 text-slate-500 text-sm">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-black border uppercase ${u.role === 'Admin' ? 'bg-purple-50 text-purple-600 border-purple-100' : u.role === 'Evaluator' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right flex justify-end gap-2">
                  <button onClick={() => { setEditingUser(u); setForm({ name: u.name, email: u.email, role: u.role, password: '' }); setShowModal(true); }} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Settings className="w-4 h-4" /></button>
                  <button onClick={() => deleteUser(u.id)} className="p-2 hover:bg-rose-50 rounded-lg text-rose-400"><LogOut className="w-4 h-4 rotate-180" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
            <h3 className="text-xl font-bold mb-6">{editingUser ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">ชื่อ-นามสกุล</label>
                <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">อีเมล</label>
                <input type="email" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required disabled={!!editingUser} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">บทบาท</label>
                <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="Evaluatee">Evaluatee</option>
                  <option value="Evaluator">Evaluator</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium mb-1">รหัสผ่าน</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 text-slate-500 font-medium">ยกเลิก</button>
                <button type="submit" className="flex-1 btn-primary py-2 rounded-lg font-bold">บันทึก</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminStatsOverview = () => {
  const [stats, setStats] = useState({ totalUsers: 0, activeAssignments: 0, completionRate: 0 });

  const fetchStats = async () => {
    try {
      const [usersRes, assignmentsRes] = await Promise.all([
        api.get('/users'),
        api.get('/assignments')
      ]);
      const users = usersRes.data.data || [];
      const assignments = assignmentsRes.data.data || [];
      const completed = assignments.filter(a => a.status === 'locked').length;
      setStats({
        totalUsers: users.length,
        activeAssignments: assignments.length,
        completionRate: assignments.length > 0 ? Math.round((completed / assignments.length) * 100) : 0
      });
    } catch (err) {
      console.error('Failed to fetch admin stats');
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
          <User className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Users</p>
          <h4 className="text-2xl font-black text-slate-800">{stats.totalUsers}</h4>
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
          <Target className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Assignments</p>
          <h4 className="text-2xl font-black text-slate-800">{stats.activeAssignments}</h4>
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completion Rate</p>
          <div className="flex items-baseline gap-2">
            <h4 className="text-2xl font-black text-slate-800">{stats.completionRate}%</h4>
            <div className="flex-1 h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.completionRate}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminIndicatorManager = () => {
  const [topics, setTopics] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    if (selectedTopic) fetchIndicators(selectedTopic.id);
    else setIndicators([]);
  }, [selectedTopic]);

  const fetchTopics = async () => {
    try {
      const res = await api.get('/topics');
      setTopics(res.data.data || []);
    } catch (err) { alert('โหลดหัวข้อล้มเหลว'); }
  };

  const fetchIndicators = async (topicId) => {
    try {
      const res = await api.get(`/indicators?topic_id=${topicId}`);
      setIndicators(res.data.data || []);
    } catch (err) { alert('โหลดตัวชี้วัดล้มเหลว'); }
  };

  const editIndicator = async (indicator) => {
    const name = prompt('ชื่อตัวชี้วัด:', indicator.name);
    if (!name) return;
    try {
      await api.patch(`/indicators/${indicator.id}`, { name });
      fetchIndicators(selectedTopic.id);
    } catch (err) { alert('แก้ไขตัวชี้วัดล้มเหลว'); }
  };

  const addIndicator = async () => {
    const title = prompt('ชื่อตัวชี้วัด:');
    if (!title) return;
    try {
      await api.post('/indicators', {
        topic_id: selectedTopic.id,
        title,
        type: 'score_1_4',
        weight: 1,
        is_evidence_required: true
      });
      fetchIndicators(selectedTopic.id);
    } catch (err) { alert('เพิ่มตัวชี้วัดล้มเหลว'); }
  };

  const toggleEvidence = async (indicator) => {
    try {
      await api.patch(`/indicators/${indicator.id}`, {
        is_evidence_required: !indicator.is_evidence_required
      });
      fetchIndicators(selectedTopic.id);
    } catch (err) { alert('แก้ไขตัวชี้วัดล้มเหลว'); }
  };

  const deleteIndicator = async (id) => {
    if (!confirm('ยืนยันการลบ?')) return;
    try {
      await api.delete(`/indicators/${id}`);
      fetchIndicators(selectedTopic.id);
    } catch (err) { alert('ลบตัวชี้วัดล้มเหลว'); }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h4 className="font-bold">หัวข้อการประเมิน</h4>
          <button className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg transition-colors"><Settings className="w-4 h-4" /></button>
        </div>
        <div className="p-2">
          {topics.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTopic(t)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all mb-1 ${selectedTopic?.id === t.id ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'hover:bg-slate-50 text-slate-700'}`}
            >
              <p className="font-bold text-sm">{t.name}</p>
              <p className={`text-[10px] ${selectedTopic?.id === t.id ? 'opacity-70' : 'text-slate-400'}`}>ID: #{t.id}</p>
            </button>
          ))}

        </div>
      </div>

      <div className="md:col-span-2 space-y-4">
        {selectedTopic ? (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h4 className="text-lg font-bold text-slate-800">{selectedTopic.name}</h4>
                <p className="text-sm text-slate-500">จัดการตัวชี้วัดในหัวข้อนี้</p>
              </div>

              <button onClick={addIndicator} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                <Target className="w-4 h-4" /> เพิ่มตัวชี้วัด
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {indicators.length === 0 ? (
                <div className="p-12 text-center text-slate-400 italic">ยังไม่มีตัวชี้วัด</div>
              ) : indicators.map(ind => (
                <div key={ind.id} className="p-6 flex items-start justify-between group">
                  <div className="flex-1 pr-8">
                    <h5 className="font-bold text-slate-800 mb-1">{ind.name}</h5>

                    <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wider">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200">TYPE: {ind.type}</span>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded border border-blue-200 font-black">WEIGHT: {ind.weight}</span>
                      <button
                        onClick={() => toggleEvidence(ind)}
                        className={`px-2 py-0.5 rounded border transition-colors ${ind.is_evidence_required ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-400 border-slate-200'}`}
                      >
                        {ind.is_evidence_required ? 'EVIDENCE REQUIRED' : 'NO EVIDENCE NEEDED'}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => editIndicator(ind)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Settings className="w-4 h-4" /></button>
                    <button onClick={() => deleteIndicator(ind.id)} className="p-2 hover:bg-rose-50 rounded-lg text-rose-400"><LogOut className="w-4 h-4 rotate-180" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
              <ChevronRight className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-slate-400">โปรดเลือกหัวข้อเพื่อจัดการ</h4>
          </div>
        )}
      </div>
    </div>
  );
};
const AdminMatchingManager = () => {
  const [users, setUsers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [evaluatorId, setEvaluatorId] = useState('');
  const [evaluateeId, setEvaluateeId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchAssignments();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data || []);
    } catch (err) { alert('โหลดผู้ใช้ล้มเหลว'); }
  };

  const fetchAssignments = async () => {
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data.data || []);
    } catch (err) { alert('โหลดการจับคู่ล้มเหลว'); }
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    if (!evaluatorId || !evaluateeId) return;
    setLoading(true);
    try {
      await api.post('/assignments', {
        evaluator_id: evaluatorId,
        evaluatee_id: evaluateeId,
        period_id: 1 // Hardcoded for demo
      });
      fetchAssignments();
      setEvaluatorId('');
      setEvaluateeId('');
    } catch (err) {
      alert(err.response?.data?.error || 'การจับคู่ล้มเหลว (อาจจะมีการจับคู่นี้อยู่แล้ว)');
    } finally {
      setLoading(false);
    }
  };

  const deleteAssignment = async (id) => {
    if (!confirm('ยืนยันการลบการจับคู่?')) return;
    try {
      await api.delete(`/assignments/${id}`);
      fetchAssignments();
    } catch (err) { alert('ลบการจับคู่ล้มเหลว'); }
  };

  const evaluators = users.filter(u => u.role === 'Evaluator');
  const evaluatees = users.filter(u => u.role === 'Evaluatee');

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h4 className="font-bold mb-6 flex items-center gap-2"><Target className="w-5 h-5 text-blue-600" /> สร้างการจับคู่ใหม่</h4>
        <form onSubmit={createAssignment} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">ผู้ประเมิน (Evaluator)</label>
            <select
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
              value={evaluatorId}
              onChange={(e) => setEvaluatorId(e.target.value)}
              required
            >
              <option value="">เลือกผู้ประเมิน</option>
              {evaluators.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mb-1 hidden md:flex">
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">ผู้รับการประเมิน (Evaluatee)</label>
            <select
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
              value={evaluateeId}
              onChange={(e) => setEvaluateeId(e.target.value)}
              required
            >
              <option value="">เลือกผู้รับการประเมิน</option>
              {evaluatees.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-2 px-8 h-10">
            {loading ? '...' : 'ยืนยันการจับคู่'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-200">
          <h4 className="font-bold">รายการจับคู่ทั้งหมด</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-4">ผู้ประเมิน</th>
                <th className="px-6 py-4">ผู้รับการประเมิน</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 italic text-sm">
              {assignments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-400">ยังไม่มีการจับคู่ในระบบ</td>
                </tr>
              ) : assignments.map(a => (
                <tr key={a.id} className="hover:bg-slate-50 transition-colors not-italic">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">ER</div>
                      <div>
                        <p className="font-bold text-slate-800">{a.evaluator_name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-black">ID: {a.evaluator_id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">EE</div>
                      <div>
                        <p className="font-bold text-slate-800">{a.evaluatee_name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-black">ID: {a.evaluatee_id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black border border-amber-100">IN PROGRESS</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => deleteAssignment(a.id)} className="p-2 hover:bg-rose-50 rounded-lg text-rose-400 transition-colors">
                      <LogOut className="w-4 h-4 rotate-180" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const EvaluatorDashboard = ({ user, serverStatus, logout, setView }) => {
  const [assignments, setAssignments] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [results, setResults] = useState([]);
  const [gpa, setGpa] = useState('0.00');
  const [stats, setStats] = useState({ total: 0, completed: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchAssignments(); }, []);

  const fetchAssignments = async () => {
    try {
      const res = await api.get(`/assignments?evaluator_id=${user.id}`);
      const data = res.data.data || [];
      setAssignments(data);
      const completedCount = data.filter(a => a.status === 'locked').length;
      setStats({ total: data.length, completed: completedCount });
    } catch (err) { alert('โหลดข้อมูลผู้ประเมินล้มเหลว'); }
  };

  const selectEvaluatee = async (assignment) => {
    try {
      const res = await api.get(`/results?assignment_id=${assignment.id}`);
      const data = res.data.data || [];
      setResults(data);
      setSelectedResult(assignment);
      setGpa(calculateGPA(data));
    } catch (err) { alert('โหลดผลการประเมินล้มเหลว'); }
  };

  const updateScore = async (resultId, score) => {
    try {
      await api.patch(`/results/${resultId}`, { score });
      const updatedResults = results.map(r => r.id === resultId ? { ...r, score } : r);
      setResults(updatedResults);
      setGpa(calculateGPA(updatedResults));
    } catch (err) {
      alert(err.response?.data?.error || 'บันทึกคะแนนล้มเหลว');
    }
  };

  const submitFinalAssessment = async () => {
    if (!selectedResult) return;
    if (!confirm('ยืนยันการส่งผลการประเมิน? หลังจากส่งแล้วจะไม่สามารถแก้ไขได้')) return;

    try {
      setLoading(true);
      await Promise.all(results.map(r => api.post(`/results/${r.id}/submit`)));
      await api.patch(`/assignments/${selectedResult.id}`, { status: 'locked' });
      alert('ส่งผลการประเมินเรียบร้อยแล้ว');
      fetchAssignments();
      setSelectedResult(null);
    } catch (err) {
      alert(err.response?.data?.error || 'การส่งผลการประเมินล้มเหลว (ตัวชี้วัดบางตัวอาจยังไม่มีหลักฐาน)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="ระบบการประเมิน (Evaluator Portfolio)" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-200 mb-6 font-sans">
            <h4 className="text-[10px] font-black uppercase tracking-widest opacity-70">Progress Tracker</h4>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-black">{stats.completed}</span>
              <span className="text-xl font-bold opacity-50">/ {stats.total}</span>
            </div>
            <p className="text-xs mt-1 opacity-70 font-bold uppercase tracking-tighter">Students Fully Graded</p>
            <div className="mt-4 h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${(stats.completed / (stats.total || 1)) * 100}%` }} />
            </div>
          </div>
          <h4 className="font-bold text-slate-400 uppercase tracking-widest text-[10px] px-2">รายชื่อผู้รับการประเมิน</h4>
          {assignments.length === 0 ? (
            <div className="p-4 bg-white rounded-xl border border-dashed border-slate-200 text-slate-400 text-sm italic">ไม่มีผู้รับการประเมินที่ถูกมอบหมาย</div>
          ) : assignments.map(a => (
            <button
              key={a.id}
              onClick={() => selectEvaluatee(a)}
              className={`w-full text-left p-4 rounded-2xl transition-all border ${selectedResult?.id === a.id ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-slate-200 hover:border-blue-300'}`}
            >
              <p className="font-bold">{a.evaluatee_name}</p>
              <p className={`text-[10px] ${selectedResult?.id === a.id ? 'text-blue-100' : 'text-slate-400'}`}>STATUS: IN PROGRESS</p>
            </button>
          ))}
        </div>

        <div className="md:col-span-3">
          {selectedResult ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-8 bg-slate-50 border-b border-slate-200 flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-slate-800">{selectedResult.evaluatee_name}</h3>
                  <p className="text-slate-500">ประเมินรอบปีการศึกษา 2569</p>
                </div>
                <div className="text-right">
                  <span className="text-4xl font-black text-blue-600">{gpa}</span>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">GPA Calculation</p>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {results.map(r => (
                  <div key={r.id} className="p-8 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start gap-8">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">{r.topic_title}</span>
                          {r.is_evidence_required && <span className="text-[10px] font-black bg-amber-100 text-amber-700 px-2 py-0.5 rounded uppercase">EVIDENCE REQ</span>}
                        </div>
                        <h4 className="font-bold text-slate-800 text-lg mb-1">{r.indicator_title}</h4>
                        <p className="text-sm text-slate-500">{r.indicator_description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4].map(score => (
                          <button
                            key={score}
                            disabled={selectedResult.status === 'locked'}
                            onClick={() => updateScore(r.id, score)}
                            className={`w-10 h-10 rounded-xl font-bold transition-all border-2 ${r.score === score ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-100 hover:border-blue-200 text-slate-400'} ${selectedResult.status === 'locked' ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedResult.status !== 'locked' && results.length > 0 && (
                <div className="p-8 border-t border-slate-100 bg-slate-50 flex justify-end">
                  <button
                    onClick={submitFinalAssessment}
                    disabled={loading}
                    className="btn-primary py-3 px-10 flex items-center gap-2 shadow-xl shadow-blue-200"
                  >
                    <CheckCircle2 className="w-5 h-5" /> ยืนยันและส่งผลการประเมิน (Submit)
                  </button>
                </div>
              )}

              {selectedResult.status === 'locked' && (
                <div className="p-8 border-t border-slate-100 bg-emerald-50 flex items-center gap-3 text-emerald-700 font-bold justify-center">
                  <Award className="w-6 h-6" /> ผลการประเมินถูกส่งและบันทึกเรียบร้อยแล้ว
                </div>
              )}
            </div>
          ) : (
            <div className="h-full bg-slate-100 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-12 text-center">
              <Award className="w-16 h-16 mb-4 opacity-20" />
              <h4 className="text-xl font-bold">เลือกผู้รับการประเมินทางซ้ายมือ</h4>
              <p className="max-w-xs mt-2 text-sm italic">คลิกที่รายชื่อผู้รับการประเมินเพื่อดูตัวชี้วัดและให้คะแนน</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

const EvaluateeDashboard = ({ user, serverStatus, logout, setView }) => {
  const [results, setResults] = useState([]);
  const [gpa, setGpa] = useState('0.00');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchMyResults(); }, []);

  const fetchMyResults = async () => {
    try {
      const res = await api.get('/results');
      const data = res.data.data || [];
      setResults(data);
      setGpa(calculateGPA(data));
    } catch (err) { alert('โหลดข้อมูลพอร์ตโฟลิโอล้มเหลว'); }
  };

  const handleUpload = async (resultId, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('evidence', file);
    formData.append('result_id', resultId);

    try {
      setLoading(true);
      await api.post('/evidence/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchMyResults();
      alert('อัปโหลดหลักฐานสำเร็จ');
    } catch (err) {
      alert(err.response?.data?.error || 'อัปโหลดล้มเหลว');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="บันทึกผลการเรียนของคุณ (My Assessment)" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h4 className="font-bold flex items-center gap-2"><BookOpen className="w-5 h-5 text-blue-600" /> รายการประเมินและหลักฐาน</h4>
            </div>
            <div className="divide-y divide-slate-100">
              {results.length === 0 ? (
                <div className="p-12 text-center text-slate-400 italic">ยังไม่มีรายการประเมินที่ได้รับมอบหมาย</div>
              ) : results.map(r => (
                <div key={r.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase mb-2 inline-block">{r.topic_title}</span>
                      <h4 className="font-bold text-slate-800">{r.indicator_name || r.indicator_title}</h4>
                      <p className="text-sm text-slate-500 mt-1">{r.indicator_description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {r.score ? (
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex flex-col items-center justify-center font-black shadow-lg shadow-blue-200">
                          <span className="text-[8px] opacity-70">SCORE</span>
                          {r.score}
                        </div>
                      ) : (
                        <span className="px-3 py-1 bg-amber-50 text-amber-600 text-[10px] font-bold rounded-full border border-amber-100">PENDING</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-slate-50">
                    <div className="flex-1 w-full">
                      {r.attachments && r.attachments.length > 0 ? (
                        <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 text-xs font-bold">
                          <CheckCircle2 className="w-4 h-4" /> ส่งหลักฐานแล้ว ({r.attachments.length} ไฟล์)
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-slate-50 text-slate-400 rounded-xl border border-slate-100 text-xs italic">
                          <Zap className="w-4 h-4 opacity-30" /> ยังไม่มีการแนบหลักฐาน
                        </div>
                      )}
                    </div>
                    <label className="flex-shrink-0 cursor-pointer btn-outline py-2.5 px-6 text-xs font-black hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all rounded-xl border-2 uppercase tracking-tight flex items-center gap-2">
                      <ClipboardList className="w-4 h-4" /> {r.attachments?.length > 0 ? 'อัปโหลดเพิ่ม' : 'อัปโหลดหลักฐาน'}
                      <input type="file" className="hidden" onChange={(e) => handleUpload(r.id, e.target.files[0])} disabled={loading} />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-200 mb-6">
              <Award className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">สรุปคะแนนประเมินของคุณ</h3>
            <p className="text-slate-500 text-sm mt-1">GPA โดยประมาณ (ฐาน 4.00)</p>
            <div className="mt-8 text-center">
              <span className="text-6xl font-black text-slate-900 tracking-tighter">{gpa}</span>
              <p className="text-xs font-black text-blue-600 mt-2 uppercase tracking-widest">Calculated GPA</p>
            </div>
          </div>
          <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-2xl shadow-slate-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-20 h-20" />
            </div>
            <h4 className="font-bold text-xl relative z-10">คำแนะนำ</h4>
            <p className="text-slate-400 text-sm mt-2 relative z-10">คะแนนของคุณคำนวณจากตัวชี้วัดที่ประเมินแล้ว คุณสามารถพัฒนาสมรรถนะได้โดยดูจากเกณฑ์มาตรฐาน</p>
            <button onClick={() => setView('landing')} className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all font-bold text-sm">ดูเกณฑ์มาตรฐานสมรรถนะ</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const AdminResultsManager = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [results, setResults] = useState([]);

  const fetchAllAssignments = async () => {
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data.data || []);
    } catch (err) { alert('โหลดข้อมูลการมอบหมายล้มเหลว'); }
  };

  useEffect(() => { fetchAllAssignments(); }, []);

  const selectEvaluatee = async (assignment) => {
    try {
      const res = await api.get(`/results?assignment_id=${assignment.id}`);
      setResults(res.data.data || []);
      setSelectedResult(assignment);
    } catch (err) { alert('โหลดผลการประเมินล้มเหลว'); }
  };

  const adminUpdateScore = async (resultId, score) => {
    try {
      await api.patch(`/results/${resultId}`, { score });
      setResults(results.map(r => r.id === resultId ? { ...r, score } : r));
    } catch (err) {
      alert(err.response?.data?.error || 'บันทึกคะแนนล้มเหลว');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <div className="space-y-4">
        <h4 className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">เลือกคู่ประเมิน (Admin Control)</h4>
        {assignments.map(a => (
          <button
            key={a.id}
            onClick={() => selectEvaluatee(a)}
            className={`w-full text-left p-4 rounded-2xl transition-all border ${selectedResult?.id === a.id ? 'bg-purple-600 border-purple-600 text-white shadow-lg' : 'bg-white border-slate-200 hover:border-purple-300'}`}
          >
            <p className="font-bold text-sm">ผู้รับ: {a.evaluatee_name}</p>
            <p className={`text-[10px] ${selectedResult?.id === a.id ? 'text-purple-100' : 'text-slate-400'}`}>ผู้ประเมิน: {a.evaluator_name}</p>
          </button>
        ))}
      </div>

      <div className="md:col-span-3">
        {selectedResult ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-8 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-800">ผลประเมินของ {selectedResult.evaluatee_name}</h3>
                <p className="text-slate-500 text-sm">จัดการโดย Admin: แก้ไขคะแนนได้อิสระ</p>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {results.map(r => (
                <div key={r.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-center gap-8">
                    <div className="flex-1">
                      <p className="text-[10px] font-black text-blue-600 uppercase mb-1">{r.topic_title}</p>
                      <h4 className="font-bold text-slate-800">{r.indicator_title}</h4>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4].map(score => (
                        <button
                          key={score}
                          onClick={() => adminUpdateScore(r.id, score)}
                          className={`w-8 h-8 rounded-lg font-bold transition-all border ${r.score === score ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white border-slate-200 text-slate-400 hover:border-purple-300'}`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full bg-slate-100 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-12 text-center italic">
            เลือกผู้รับการประเมินเพื่อจัดการข้อมูล
          </div>
        )}
      </div>
    </div>
  );
};

const AdminReportViewer = () => {
  const [reports, setReports] = useState([]);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports/normalized?period_id=1');
      setReports(res.data || []);
    } catch (err) { alert('โหลดรายงานล้มเหลว'); }
  };

  useEffect(() => { fetchReports(); }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-200">
        <h4 className="font-bold text-slate-800">รายงานสรุปผลการประเมินรายบุคคล (Admin View)</h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">ผู้รับการประเมิน</th>
              <th className="px-6 py-4">แผนก</th>
              <th className="px-6 py-4">คะแนนเต็ม (60)</th>
              <th className="px-6 py-4">GPA โดยประมาณ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map(r => (
              <tr key={r.evaluatee_id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-800">{r.evaluatee_name}</td>
                <td className="px-6 py-4 text-slate-500 text-sm">{r.department || '-'}</td>
                <td className="px-6 py-4">
                  <span className="text-lg font-black text-blue-600">{r.total_normalized_score}</span>
                  <span className="text-slate-400 text-xs"> / 60</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-lg font-black text-emerald-600">{(r.total_normalized_score / 60 * 4).toFixed(2)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

function App() {
  const [view, setView] = useState('landing'); // landing, login, register, admin, evaluator, evaluatee
  const [adminSubView, setAdminSubView] = useState('main'); // main, indicators, matching, reports
  const [serverStatus, setServerStatus] = useState('checking');

  const [user, setUser] = useState(null);
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '', role: 'Evaluatee' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        await api.get('/health');
        setServerStatus('online');
      } catch (err) {
        setServerStatus('offline');
      }
    };
    checkStatus();

    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      if (parsedUser.role === 'Admin') setView('admin');
      else if (parsedUser.role === 'Evaluator') setView('evaluator');
      else setView('evaluatee');
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: authForm.email,
        password: authForm.password
      });
      const { token, user: userData } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);

      if (userData.role === 'Admin') setView('admin');
      else if (userData.role === 'Evaluator') setView('evaluator');
      else setView('evaluatee');
    } catch (err) {
      alert(err.response?.data?.error || 'เข้าสู่ระบบล้มเหลว');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', {
        email: authForm.email,
        password: authForm.password,
        name: authForm.name,
        role: authForm.role
      });
      alert('ลงทะเบียนสำเร็จ กรุณาเข้าสู่ระบบ');
      setAuthForm({ ...authForm, email: '', password: '', name: '' });
      setView('login');
    } catch (err) {
      alert(err.response?.data?.error || 'ลงทะเบียนล้มเหลว');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setView('landing');
  };

  // VIEWS
  if (view === 'login' || view === 'register') {
    const isLogin = view === 'login';
    return (
      <div className="min-h-screen bg-slate-50 font-sans">
        <div className="max-w-md mx-auto pt-24 px-6">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
            <div className="text-center mb-8">
              <div className="inline-block p-4 bg-blue-50 rounded-2xl mb-4">
                <Target className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">{isLogin ? 'เข้าสู่ระบบ' : 'สร้างบัญชีใหม่'}</h2>
              <p className="text-slate-500 text-sm mt-1">{isLogin ? 'ยินดีต้อนรับกลับ' : 'เริ่มต้นการประเมินของคุณ'}</p>
            </div>
            <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                      placeholder="กรอกชื่อของคุณ"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      required
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ประเภทบัญชี</label>
                <select
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500 transition-all"
                  value={authForm.role}
                  onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                >
                  <option value="Evaluatee">ผู้รับการประเมิน (Evaluatee)</option>
                  <option value="Evaluator">ผู้ประเมิน (Evaluator)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">อีเมล</label>
                <input
                  type="email"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500 transition-all"
                  placeholder="name@example.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
                <input
                  type="password"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500 transition-all"
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  required
                />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary mt-4 py-3 disabled:opacity-50">
                {loading ? 'กำลังดำเนินการ...' : isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
              </button>
              <div className="text-center pt-2">
                <button type="button" onClick={() => setView(isLogin ? 'register' : 'login')} className="text-blue-600 text-sm hover:underline">
                  {isLogin ? 'ยังไม่มีบัญชี? สมัครสมาชิก' : 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ'}
                </button>
              </div>
              <button type="button" onClick={() => setView('landing')} className="w-full text-slate-400 text-xs hover:text-slate-600 mt-2">ย้อนกลับหน้าแรก</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'admin') {
    if (adminSubView === 'indicators') {
      return (
        <DashboardLayout title="จัดการหัวข้อและตัวชี้วัด" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
          <div className="mb-4">
            <button onClick={() => setAdminSubView('main')} className="text-blue-600 flex items-center gap-1 text-sm hover:underline">
              <ChevronRight className="w-4 h-4 rotate-180" /> ย้อนกลับ
            </button>
          </div>
          <AdminIndicatorManager />
        </DashboardLayout>
      );
    }

    if (adminSubView === 'matching') {
      return (
        <DashboardLayout title="จับคู่ผู้ประเมิน" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
          <div className="mb-4">
            <button onClick={() => setAdminSubView('main')} className="text-blue-600 flex items-center gap-1 text-sm hover:underline">
              <ChevronRight className="w-4 h-4 rotate-180" /> ย้อนกลับ
            </button>
          </div>
          <AdminMatchingManager />
        </DashboardLayout>
      );
    }

    if (adminSubView === 'users') {
      return (
        <DashboardLayout title="จัดการผู้ใช้งาน" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
          <div className="mb-4">
            <button onClick={() => setAdminSubView('main')} className="text-blue-600 flex items-center gap-1 text-sm hover:underline">
              <ChevronRight className="w-4 h-4 rotate-180" /> ย้อนกลับ
            </button>
          </div>
          <AdminUserManager />
        </DashboardLayout>
      );
    }

    if (adminSubView === 'reports') {
      return (
        <DashboardLayout title="รายงานการประเมินทั้งหมด" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
          <div className="mb-4">
            <button onClick={() => setAdminSubView('main')} className="text-blue-600 flex items-center gap-1 text-sm hover:underline">
              <ChevronRight className="w-4 h-4 rotate-180" /> ย้อนกลับ
            </button>
          </div>
          <AdminReportViewer />
        </DashboardLayout>
      );
    }

    if (adminSubView === 'results') {
      return (
        <DashboardLayout title="จัดการผลการประเมินและคะแนน" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
          <div className="mb-4">
            <button onClick={() => setAdminSubView('main')} className="text-blue-600 flex items-center gap-1 text-sm hover:underline">
              <ChevronRight className="w-4 h-4 rotate-180" /> ย้อนกลับ
            </button>
          </div>
          <AdminResultsManager />
        </DashboardLayout>
      );
    }

    return (
      <DashboardLayout title="แผงควบคุมผู้ดูแลระบบ (Admin Dashboard)" user={user} serverStatus={serverStatus} logout={logout} setView={setView}>
        <AdminStatsOverview />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setAdminSubView('indicators')}>
            <h3 className="font-bold flex items-center gap-2 mb-4"><Settings className="w-4 h-4" /> จัดการแบบประเมิน</h3>
            <p className="text-sm text-slate-500 mb-4">สถานะหัวข้อและตัวชี้วัด</p>
            <button className="w-full btn-outline py-2">เข้าสู่ระบบจัดการ</button>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setAdminSubView('matching')}>
            <h3 className="font-bold flex items-center gap-2 mb-4"><Target className="w-4 h-4" /> จับคู่การประเมิน</h3>
            <p className="text-sm text-slate-500 mb-4">กำหนดผู้ประเมิน</p>
            <button className="w-full btn-outline py-2">จัดการการจับคู่</button>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setAdminSubView('results')}>
            <h3 className="font-bold flex items-center gap-2 mb-4"><Award className="w-4 h-4" /> จัดการคะแนน</h3>
            <p className="text-sm text-slate-500 mb-4">แก้ไขคะแนนรายตัวชึ้วัด</p>
            <button className="w-full btn-outline py-2">แก้ไขคะแนน</button>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setAdminSubView('reports')}>
            <h3 className="font-bold flex items-center gap-2 mb-4"><ClipboardList className="w-4 h-4" /> รายงานสรุป</h3>
            <p className="text-sm text-slate-500 mb-4">ดูผลการประเมินทั้งหมด</p>
            <button className="w-full btn-outline py-2">ดูรายงาน</button>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors cursor-pointer md:col-span-2 lg:col-span-1" onClick={() => setAdminSubView('users')}>
            <h3 className="font-bold flex items-center gap-2 mb-4"><User className="w-4 h-4" /> จัดการผู้ใช้งาน</h3>
            <p className="text-sm text-slate-500 mb-4">เพิ่ม/ลบ/แก้ไข รายชื่อ</p>
            <button className="w-full btn-outline py-2">จัดการผู้ใช้</button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (view === 'evaluator') return <EvaluatorDashboard user={user} serverStatus={serverStatus} logout={logout} setView={setView} />;
  if (view === 'evaluatee') return <EvaluateeDashboard user={user} serverStatus={serverStatus} logout={logout} setView={setView} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Nav user={user} serverStatus={serverStatus} logout={logout} setView={setView} />

      <main className="flex-1 max-w-6xl mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-8 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 uppercase tracking-widest">
            Employee Competency Assessment
          </div>
          <h2 className="text-5xl md:text-6xl font-black text-slate-900 leading-[1.1]">
            ยกระดับความสามารถ<br />
            <span className="text-blue-600">ด้วยมาตรฐานที่เป็นธรรม</span>
          </h2>
          <p className="text-lg text-slate-500 leading-relaxed font-light max-w-xl mx-auto md:mx-0">
            ระบบประเมินสมรรถนะบุคลากรที่ช่วยให้คุณติดตามความคืบหน้า
            และพัฒนาทักษะวิชาชีพได้อย่างมีประสิทธิภาพ
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-4">
            <button onClick={() => setView('login')} className="btn-primary flex items-center gap-2 py-3 px-8">
              เริ่มต้นใช้งาน
              <ChevronRight className="w-4 h-4" />
            </button>
            <button className="btn-outline py-3 px-8">รายละเอียดคู่มือ</button>
          </div>
        </div>

        <div className="flex-1 w-full max-w-md hidden md:block">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-px opacity-20 blur-2xl animate-pulse" />
            <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 mb-6">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800">ระบบประเมิน 2026</h3>
              <p className="text-slate-500 mt-2">โปร่งใส ตรวจสอบได้ และช่วยพัฒนาศักยภาพรายบุคคล</p>
              <div className="w-full mt-8 pt-8 border-t border-slate-50 flex justify-between items-center px-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">3</p>
                  <p className="text-[10px] text-slate-400 uppercase font-black">Core Roles</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">100%</p>
                  <p className="text-[10px] text-slate-400 uppercase font-black">Digitalized</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 bg-white border-t border-slate-100 text-center">
        <p className="text-slate-400 text-xs tracking-wide">© 2026 ระบบประเมินสมรรถนะบุคลากร | แบบประเมินบุคคลากร</p>
      </footer>
    </div>
  );
}


export default App;