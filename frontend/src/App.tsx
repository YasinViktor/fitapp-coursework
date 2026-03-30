import { useState, useEffect } from 'react';

const WORKOUT_SUBCATEGORIES: Record<string, string[]> = {
  cardio: ['Бігова доріжка Abarqs BZ-402', 'Велотренажер', 'Орбітрек', 'Стрибки на скакалці'],
  strength: ['Вправи з гантелями', 'Віджимання та прес', 'Присідання зі штангою', 'Підтягування'],
  yoga: ['Базова розтяжка', 'Хатха-йога', 'Медитація та дихання', 'Пілатес']
};

interface HistoryItem { id: number; category: string; subCategory: string; duration: string; weight: number; calories: number; date: string; }
interface Achievement { title: string; icon: string; desc: string; }
interface PlanItem { day: string; type: string; ex: string; time: string; }

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState(''); 
  const [userRole, setUserRole] = useState('user'); 
  const [totalCalories, setTotalCalories] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [workoutPlan, setWorkoutPlan] = useState<{goal: string, plan: PlanItem[]} | null>(null);
  
  const [isAdminView, setIsAdminView] = useState(false);
  const [adminUsersList, setAdminUsersList] = useState<any[]>([]);

  const loadUserStats = async (token: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/users/me/stats', { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setTotalCalories(data.total_calories);
        setAchievements(data.achievements);
        setUserRole(data.role);
      }
      const planRes = await fetch('http://localhost:8000/api/users/me/plan', { headers: { 'Authorization': `Bearer ${token}` } });
      if (planRes.ok) setWorkoutPlan(await planRes.json());
    } catch (error) { console.error(error); }
  };

  const loadAdminData = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:8000/api/users/admin/all-users', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { setAdminUsersList(await res.json()); setIsAdminView(true); }
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('userEmail');
    if (token) {
      setIsLoggedIn(true);
      if (savedEmail) setUserEmail(savedEmail);
      loadUserStats(token); 
    }
  }, []);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('');
  const [workoutWeight, setWorkoutWeight] = useState('70');
  const [workoutIntensity, setWorkoutIntensity] = useState('1');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const openWorkoutModal = (type: string) => { setSelectedWorkout(type); setSelectedSubCategory(WORKOUT_SUBCATEGORIES[type][0]); setSeconds(0); setIsTimerRunning(false); };

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    else clearInterval(interval);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (s: number) => { const mins = Math.floor(s / 60); const secs = s % 60; return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`; };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isReg = !isLogin;
      const url = isLogin ? 'login' : 'register';
      const body = isLogin ? new URLSearchParams({username: email, password}) : JSON.stringify({email, password, gender, age: parseInt(age), weight: parseFloat(weight), height: parseFloat(height)});
      const headers = isLogin ? {'Content-Type': 'application/x-www-form-urlencoded'} : {'Content-Type': 'application/json'};

      const res = await fetch(`http://localhost:8000/api/users/${url}`, { method: 'POST', headers, body: body.toString() });
      if (res.ok) {
        if (isReg) {
            const logRes = await fetch('http://localhost:8000/api/users/login', { method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({username: email, password}).toString() });
            const data = await logRes.json();
            localStorage.setItem('token', data.access_token); localStorage.setItem('userEmail', email);
            setUserEmail(email); setIsLoggedIn(true); loadUserStats(data.access_token);
        } else {
            const data = await res.json();
            localStorage.setItem('token', data.access_token); localStorage.setItem('userEmail', email);
            setUserEmail(email); setIsLoggedIn(true); loadUserStats(data.access_token);
        }
      } else alert('Помилка авторизації.');
    } catch (e) { alert('Помилка з\'єднання.'); }
  };

  const handleLogout = () => {
    localStorage.clear(); setIsLoggedIn(false); setUserEmail(''); setHistory([]); setAchievements([]); setTotalCalories(0); setIsAdminView(false); setWorkoutPlan(null);
  };

  const handleFinishWorkout = async () => {
    const token = localStorage.getItem('token');
    const duration = Math.max(1, Math.ceil(seconds / 60));
    try {
      const response = await fetch('http://localhost:8000/api/workouts/log', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ workout_type: selectedWorkout, duration_minutes: duration, user_weight: parseFloat(workoutWeight), intensity: parseFloat(workoutIntensity) })
      });
      if (response.ok) {
        const data = await response.json();
        const newRecord = { id: Date.now(), category: selectedWorkout === 'cardio' ? '🏃 Кардіо' : selectedWorkout === 'strength' ? '🏋️ Силове' : '🧘 Йога', subCategory: selectedSubCategory, duration: formatTime(seconds), weight: parseFloat(workoutWeight), calories: data.calories_burned, date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        setHistory((prev) => [newRecord, ...prev]); setSelectedWorkout(null); setSeconds(0); 
        if (token) loadUserStats(token);
      }
    } catch (e) { alert('Помилка збереження.'); }
  };

  const BackgroundPattern = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute top-10 left-10 text-9xl opacity-5 -rotate-12 filter grayscale">🏋️</div>
      <div className="absolute top-1/3 right-10 text-9xl opacity-5 rotate-12 filter grayscale">🏃</div>
      <div className="absolute bottom-20 left-20 text-9xl opacity-5 rotate-45 filter grayscale">⏱️</div>
      <div className="absolute bottom-1/4 right-20 text-8xl opacity-5 -rotate-12 filter grayscale">🧘</div>
      <div className="absolute top-1/2 left-10 text-8xl opacity-5 rotate-12 filter grayscale">🔥</div>
      <div className="absolute top-20 right-32 text-8xl opacity-5 -rotate-45 filter grayscale">💪</div>
    </div>
  );

  if (isLoggedIn) {
    if (isAdminView) {
      return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
          <div className="max-w-4xl mx-auto bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-black text-purple-400">👑 АДМІН-ПАНЕЛЬ</h1>
              <button onClick={() => setIsAdminView(false)} className="bg-gray-700 px-4 py-2 rounded-lg">Назад</button>
            </div>
            <table className="w-full text-left">
              <thead><tr className="text-gray-400 border-b border-gray-700 font-bold uppercase text-xs tracking-widest"><th className="pb-4">User Email</th><th className="pb-4">Role</th></tr></thead>
              <tbody>{adminUsersList.map(u => <tr key={u.id} className="border-b border-gray-700/50"><td className="py-4 font-bold">{u.email}</td><td className="py-4"><span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold">{u.role}</span></td></tr>)}</tbody>
            </table>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 relative">
        <BackgroundPattern />
        <div className="z-10 relative max-w-6xl mx-auto">
          <nav className="flex justify-between items-center mb-8 border-b border-gray-700 pb-4">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">FitApp</h1>
                <p className="text-gray-400 text-sm italic">Smart choice everyday</p>
              </div>
              {userRole === 'admin' && <button onClick={loadAdminData} className="ml-4 bg-purple-600 px-3 py-1 rounded-md text-sm font-bold shadow-lg">👑 Адмін</button>}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-full pl-1 pr-4 py-1 shadow-inner">
                <img src={`https://ui-avatars.com/api/?name=${userEmail}&background=22c55e&color=fff&rounded=true&bold=true`} alt="Avatar" className="w-8 h-8 rounded-full" />
                <span className="text-sm text-gray-300 font-medium">{userEmail}</span>
              </div>
              <button onClick={handleLogout} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg transition text-sm font-bold">Вийти</button>
            </div>
          </nav>

          {/* НАГАДУВАННЯ (ОСТАННІЙ ПУНКТ ТЗ) */}
          {history.length === 0 && (
            <div className="bg-blue-900/40 border border-blue-500/50 p-4 rounded-xl mb-6 flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🔔</span>
                <div>
                  <h4 className="font-bold text-blue-400">Нагадування про тренування</h4>
                  <p className="text-sm text-gray-300">Ти ще не тренувався сьогодні! Обери вправу з плану та почни закривати кільця активності.</p>
                </div>
              </div>
            </div>
          )}

          {/* ДОСЯГНЕННЯ */}
          <div className="flex gap-4 overflow-x-auto pb-6 mb-2 max-w-4xl">
            {achievements.map((ach, idx) => (
              <div key={idx} className="bg-gray-800 border border-yellow-500/30 p-4 rounded-2xl flex items-center gap-4 min-w-[240px] shadow-lg">
                <div className="text-4xl">{ach.icon}</div>
                <div><h4 className="font-bold text-yellow-500">{ach.title}</h4><p className="text-xs text-gray-400">{ach.desc}</p></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* ЛІВА ЧАСТИНА: ОСНОВНИЙ ДАШБОРД */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 flex justify-between items-center shadow-lg">
                <div><h2 className="text-2xl font-bold mb-2">Привіт! 🚀</h2><p className="text-gray-400">Твій прогрес за весь час:</p></div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">Спалено</p>
                  <p className="text-4xl font-extrabold text-green-400">{totalCalories.toFixed(1)} <span className="text-lg text-gray-500">ккал</span></p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button onClick={() => openWorkoutModal('cardio')} className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-2xl text-left hover:scale-105 transition shadow-lg border border-blue-500/30">
                  <h3 className="text-xl font-bold mb-2">🏃 Кардіо</h3>
                  <p className="text-blue-200 text-sm">Доріжка, велосипед, орбітрек</p>
                </button>
                <button onClick={() => openWorkoutModal('strength')} className="bg-gradient-to-br from-red-600 to-red-800 p-6 rounded-2xl text-left hover:scale-105 transition shadow-lg border border-red-500/30">
                  <h3 className="text-xl font-bold mb-2">🏋️ Силове</h3>
                  <p className="text-red-200 text-sm">Гантелі, власна вага, штанга</p>
                </button>
                <button onClick={() => openWorkoutModal('yoga')} className="bg-gradient-to-br from-purple-600 to-purple-800 p-6 rounded-2xl text-left hover:scale-105 transition shadow-lg border border-purple-500/30">
                  <h3 className="text-xl font-bold mb-2">🧘 Йога</h3>
                  <p className="text-purple-200 text-sm">Розтяжка та пілатес</p>
                </button>
              </div>

              {history.length > 0 && (
                <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">📜 Історія тренувань</h3>
                  <div className="space-y-4">
                    {history.map((item) => (
                      <div key={item.id} className="bg-gray-700 p-4 rounded-xl flex flex-col md:flex-row justify-between md:items-center gap-4 border border-gray-600">
                        <div><div className="flex items-center gap-2 mb-1"><span className="text-xs bg-gray-800 px-2 py-1 rounded-md text-gray-300 border border-gray-500">{item.category}</span><span className="text-xs text-gray-400">{item.date}</span></div><p className="font-bold text-lg text-white">{item.subCategory}</p></div>
                        <div className="flex gap-6 text-right">
                          <div><p className="text-xs text-gray-400 uppercase">Час</p><p className="font-mono text-lg">{item.duration}</p></div>
                          <div><p className="text-xs text-gray-400 uppercase">Вага до</p><p className="text-lg">{item.weight} <span className="text-sm">кг</span></p></div>
                          <div><p className="text-xs text-gray-400 uppercase">Спалено</p><p className="text-green-400 font-bold text-xl">🔥 {item.calories}</p></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ПРАВА ЧАСТИНА: AI ПЛАН (САЙДБАР) */}
            <div className="space-y-6">
              <div className="bg-gray-800 p-6 rounded-2xl border border-blue-500/30 shadow-xl sticky top-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-400">✨ AI План на тиждень</h3>
                <p className="text-sm text-gray-400 mb-6 italic">Мета: {workoutPlan?.goal || 'Визначення...'}</p>
                <div className="space-y-4">
                  {workoutPlan?.plan.map((p, i) => (
                    <div key={i} className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase">{p.day}</span>
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">{p.time}</span>
                      </div>
                      <p className="font-bold text-gray-200">{p.type}</p>
                      <p className="text-sm text-gray-400">{p.ex}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* МОДАЛКА ТАЙМЕРА */}
        {selectedWorkout && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-gray-800 p-8 rounded-3xl border border-gray-700 w-full max-w-md text-center shadow-2xl">
              <h2 className="text-3xl font-bold mb-6">{selectedWorkout === 'cardio' ? '🏃 Кардіо' : selectedWorkout === 'strength' ? '🏋️ Силове' : '🧘 Йога'}</h2>
              <div className="text-7xl font-mono font-black text-green-400 mb-8 tracking-tighter drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]">{formatTime(seconds)}</div>
              {!isTimerRunning && seconds === 0 ? (
                <div className="space-y-5 text-left mb-6">
                  <select value={selectedSubCategory} onChange={e => setSelectedSubCategory(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-white">
                    {WORKOUT_SUBCATEGORIES[selectedWorkout].map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" step="0.01" value={workoutWeight} onChange={e => setWorkoutWeight(e.target.value)} className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 outline-none" />
                    <select value={workoutIntensity} onChange={e => setWorkoutIntensity(e.target.value)} className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 outline-none text-white">
                      <option value="0.8">Легка</option><option value="1">Середня</option><option value="1.5">Висока</option>
                    </select>
                  </div>
                  <button onClick={() => setIsTimerRunning(true)} className="w-full bg-green-500 text-gray-900 font-black py-4 rounded-xl text-xl transition transform hover:scale-[1.02]">ПОЧАТИ ТРЕНУВАННЯ</button>
                  <button onClick={() => setSelectedWorkout(null)} className="w-full text-gray-500 transition mt-2">Скасувати</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <button onClick={() => setIsTimerRunning(!isTimerRunning)} className={`w-full py-4 rounded-xl font-bold text-xl transition ${isTimerRunning ? 'bg-yellow-500 text-black' : 'bg-green-500 text-black'}`}>{isTimerRunning ? 'ПАУЗА' : 'ПРОДОВЖИТИ'}</button>
                  <button onClick={handleFinishWorkout} className="w-full bg-red-600 text-white font-bold py-4 rounded-xl text-xl shadow-lg">ЗАВЕРШИТИ ТА ЗБЕРЕГТИ</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 relative">
      <BackgroundPattern />
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700 z-10 relative">
        <div className="text-center mb-8"><h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-2">FitApp</h1><p className="text-gray-400 italic text-lg tracking-wide">Smart choice everyday</p></div>
        <form className="space-y-4" onSubmit={handleAuthSubmit}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500" placeholder="Email" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500" placeholder="Пароль" />
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-gray-300"><option value="male">Чоловік</option><option value="female">Жінка</option></select>
              <input type="number" placeholder="Вік" value={age} onChange={e => setAge(e.target.value)} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-3" />
              <input type="number" step="0.01" placeholder="Вага" value={weight} onChange={e => setWeight(e.target.value)} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-3" />
              <input type="number" placeholder="Зріст" value={height} onChange={e => setHeight(e.target.value)} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-3" />
            </div>
          )}
          <button type="submit" className="w-full bg-gradient-to-r from-green-400 to-blue-500 text-white font-bold py-4 rounded-lg mt-4 transition transform hover:scale-[1.02]">{isLogin ? 'Увійти' : 'Зареєструватися'}</button>
        </form>
        <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-6 text-sm text-gray-400 hover:text-white underline">{isLogin ? 'Створити акаунт' : 'Вже маю акаунт'}</button>
      </div>
    </div>
  );
}

export default App;