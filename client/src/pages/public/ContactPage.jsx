import { useForm } from 'react-hook-form';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ContactPage() {
  const { addToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/contact', data);
      addToast('Inquiry submitted successfully. Our team will contact you shortly.', 'success');
      reset();
    } catch (err) {
      addToast(err.message || 'Failed to send inquiry.', 'error');
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-black text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Contact & Procurement Desk
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-2">Get in Touch</h1>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-xl font-bold tracking-tight">Corporate Headquarters</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Reach out to our Dhaka headquarters for bulk material quotations, project tenders, or
              logistics scheduling.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3 p-4 border border-neutral-200">
                <MapPin className="w-5 h-5 text-black shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">Office Address</div>
                  <div className="text-sm text-neutral-600 mt-1">
                    Level 12, Omega Tower, Gulshan Avenue, Dhaka 1212, Bangladesh
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 border border-neutral-200">
                <Phone className="w-5 h-5 text-black shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">Telephone</div>
                  <div className="text-sm font-mono text-neutral-600 mt-1">+880 2-55048210</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 border border-neutral-200">
                <Mail className="w-5 h-5 text-black shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">Email</div>
                  <div className="text-sm font-mono text-neutral-600 mt-1">
                    supply@omegaconstruction-demo.bd
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 border border-neutral-200">
                <Clock className="w-5 h-5 text-black shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">Business Hours</div>
                  <div className="text-sm text-neutral-600 mt-1">
                    Saturday – Thursday: 9:00 AM – 6:00 PM (BST)
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-neutral-200 p-6 sm:p-8 bg-neutral-50">
            <h2 className="text-xl font-bold tracking-tight mb-6">Send an Inquiry</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <input
                    {...register('name', { required: 'Full name is required' })}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                    placeholder="Engr. Hasan Mahmud"
                  />
                  {errors.name && (
                    <p className="text-xs text-black font-medium mt-1">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email', { required: 'Valid email is required' })}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                    placeholder="hasan@company.bd"
                  />
                  {errors.email && (
                    <p className="text-xs text-black font-medium mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <input
                    {...register('phone')}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                    placeholder="+880 1711-000000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Subject *
                  </label>
                  <input
                    {...register('subject', { required: 'Subject is required' })}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                    placeholder="Bulk Material Quotation"
                  />
                  {errors.subject && (
                    <p className="text-xs text-black font-medium mt-1">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={5}
                  {...register('message', {
                    required: 'Message is required',
                    minLength: { value: 10, message: 'Please provide at least 10 characters' },
                  })}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
                  placeholder="Describe your material requirements, site location, and timeline..."
                />
                {errors.message && (
                  <p className="text-xs text-black font-medium mt-1">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 disabled:opacity-50"
              >
                {isSubmitting ? 'Sending...' : 'Submit Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
