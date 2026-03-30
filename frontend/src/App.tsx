import { useState } from 'react';

function App() {
  // Стан, який визначає, що зараз показувати: Логін чи Реєстрацію
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
      {/* Головна картка форми */}
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700">
        
        {/* Заголовок та Слоган */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-2">
            FitApp
          </h1>
          <p className="text-gray-400 italic text-lg tracking-wide">
            Smart choice everyday
          </p>
        </div>

        <form className="space-y-4">
          {/* Спільні поля: Email та Пароль */}
          <div>
            <label className="block text-sm font-medium text-gray-300">Email</label>
            <input 
              type="email" 
              className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500" 
              placeholder="user@example.com" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">Пароль</label>
            <input 
              type="password" 
              className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500" 
              placeholder="••••••••" 
            />
          </div>

          {/* Додаткові поля, які з'являються ТІЛЬКИ при реєстрації */}
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-700 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-300">Стать</label>
                <select className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="male">Чоловіча</option>
                  <option value="female">Жіноча</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Вік</label>
                <input type="number" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Вага (кг)</label>
                <input type="number" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="70.5" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Зріст (см)</label>
                <input type="number" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="175" />
              </div>
            </div>
          )}

          {/* Кнопка відправки */}
          <button 
            type="button" 
            className="w-full bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition hover:scale-[1.02] mt-4"
          >
            {isLogin ? 'Увійти' : 'Зареєструватися'}
          </button>
        </form>

        {/* Перемикач між екранами */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-gray-400 hover:text-white transition underline"
          >
            {isLogin ? 'Немає акаунту? Створити новий' : 'Вже є акаунт? Увійти'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;