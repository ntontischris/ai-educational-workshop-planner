import { useState } from 'react'
import { AuthService } from '../../services/authService'

interface AuthFormProps {
  onSuccess: () => void
  onClose: () => void
}

export default function AuthForm({ onSuccess, onClose }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    try {
      if (isLogin) {
        const { user, error } = await AuthService.signIn(email, password)
        if (error) {
          setError(error.message)
        } else if (user) {
          setMessage('Επιτυχής σύνδεση!')
          onSuccess()
        }
      } else {
        const { user, error } = await AuthService.signUp(email, password)
        if (error) {
          setError(error.message)
        } else if (user) {
          setMessage('Επιτυχής εγγραφή! Ελέγξτε το email σας για επιβεβαίωση.')
          // Don't call onSuccess for signup, user needs to confirm email first
        }
      }
    } catch (err) {
      setError('Κάτι πήγε στραβά. Παρακαλώ δοκιμάστε ξανά.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {isLogin ? 'Σύνδεση' : 'Εγγραφή'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Εισάγετε το email σας"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Κωδικός
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Εισάγετε τον κωδικό σας"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Παρακαλώ περιμένετε...' : (isLogin ? 'Σύνδεση' : 'Εγγραφή')}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin)
              setError(null)
              setMessage(null)
            }}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {isLogin ? 'Δεν έχετε λογαριασμό; Εγγραφείτε εδώ' : 'Έχετε ήδη λογαριασμό; Συνδεθείτε εδώ'}
          </button>
        </div>

        {isLogin && (
          <div className="mt-2 text-center">
            <button
              onClick={async () => {
                if (!email) {
                  setError('Παρακαλώ εισάγετε το email σας')
                  return
                }
                setLoading(true)
                const { error } = await AuthService.resetPassword(email)
                if (error) {
                  setError(error.message)
                } else {
                  setMessage('Στάλθηκε email επαναφοράς κωδικού!')
                }
                setLoading(false)
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
              disabled={loading}
            >
              Ξεχάσατε τον κωδικό σας;
            </button>
          </div>
        )}
      </div>
    </div>
  )
}