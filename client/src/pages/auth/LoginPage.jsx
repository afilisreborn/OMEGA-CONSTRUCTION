import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Building2, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    setAuthError('');
    try {
      const loggedInUser = await login(data.username, data.password);
      addToast(`Signed in as ${loggedInUser.fullName} (${loggedInUser.role})`, 'success');
      navigate('/dashboard');
    } catch (err) {
      setAuthError(err.message || 'Invalid username or password.');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-black mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Website
        </Link>

        <div className="bg-white border border-black p-8 shadow-card">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-neutral-200">
            <div className="w-10 h-10 bg-black text-white flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold uppercase tracking-wider text-black">
                Omega Portal Login
              </h1>
              <p className="text-xs text-neutral-500">
                Authorized Supply & Infrastructure Management
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-4 p-3 border border-black bg-neutral-100 text-xs font-medium text-black"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-bold uppercase tracking-wider mb-1.5"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                {...register('username', { required: 'Username is required' })}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                placeholder="admin, staff, or customer"
              />
              {errors.username && (
                <p className="text-xs text-black font-medium mt-1">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password', { required: 'Password is required' })}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                placeholder="Enter account password"
              />
              {errors.password && (
                <p className="text-xs text-black font-medium mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              {isSubmitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-neutral-200">
            <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 mb-2.5">
              Demo Role Quick-Select Username
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['admin', 'staff', 'customer'].map((roleName) => (
                <button
                  key={roleName}
                  type="button"
                  onClick={() => setValue('username', roleName)}
                  className="py-1.5 border border-neutral-300 text-xs font-mono uppercase hover:border-black hover:bg-neutral-100 transition-colors"
                >
                  {roleName}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] text-neutral-500 leading-relaxed">
              Use the seeded demonstration credentials provided in the project documentation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
