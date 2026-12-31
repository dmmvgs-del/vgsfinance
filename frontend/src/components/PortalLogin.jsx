import { useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, CircleAlert, Eye, EyeOff, Headphones,
  IndianRupee, LoaderCircle, LockKeyhole, Mail, MapPin, Phone, ShieldCheck, UserRound
} from 'lucide-react';
import logo from '../assets/Logo.jpeg';
import towers from '../assets/gallery/property.jpg';
import office from '../assets/gallery/corporate.jpg';
import home from '../assets/gallery/villa.jpg';
import './PortalLogin.css';

const portals = {
  employee: {
    name: 'Employee', title: 'Workspace', icon: BriefcaseBusiness, photo: office,
    description: 'Review applications, verify documents and follow up with customers.',
    prompt: 'Sign in with your employee email and password.'
  },
  admin: {
    name: 'Admin', title: 'Portal', icon: ShieldCheck, photo: towers,
    description: 'Manage your team, monitor applications and review lending decisions.',
    prompt: 'Sign in with your administrator account.'
  },
  customer: {
    name: 'Customer', title: 'Portal', icon: UserRound, photo: home,
    description: 'Apply for a loan, track your application and manage repayments.',
    prompt: 'Sign in to continue your loan application.'
  }
};

function Field({ label, icon: Icon, name, form, setForm, type = 'text', optional, ...props }) {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  const id = 'portal-' + name;
  return (
    <div className="portal-field">
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      <div className="portal-input">
        <Icon size={18} aria-hidden="true" />
        <input id={id} name={name} type={password && visible ? 'text' : type}
          required={!optional} value={form[name]} {...props}
          onChange={e => setForm({ ...form, [name]: e.target.value })} />
        {password && (
          <button type="button" aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function PortalLogin({
  portal, form, setForm, onSubmit, error, loading, onBack, onModeChange, registering = false
}) {
  const { name, title, icon: Icon, description, photo, prompt } = portals[portal];
  const customer = portal === 'customer';
  const modes = customer ? [['login', 'Sign in'], ['register', 'Create account']] : [['admin', 'Admin'], ['employee', 'Employee']];
  const mode = customer ? (registering ? 'register' : 'login') : portal;
  const fields = { form, setForm };
  useEffect(() => {
    const previous = document.title;
    document.title = name + ' ' + title + ' | VGS Finance';
    return () => { document.title = previous; };
  }, [name, title]);

  return (
    <main className="portal-login">
      <section className="portal-cover" aria-label={name + ' ' + title}>
        <img className="portal-photo" src={photo} alt="" />
        <div className="portal-brand">
          <img src={logo} alt="" />
          <span>VGS Finance</span>
        </div>
        <div className="portal-copy">
          <h1>{name} <em>{title}</em></h1>
          <p>{description}</p>
        </div>
        <svg className="portal-lines" viewBox="0 0 600 235" fill="none" aria-hidden="true">
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M -30 ${87+i*11} C 170 ${305-i*3} 359 ${8+i*18} 635 ${40+i*14}`}
              stroke={i === 0 ? '#bded7e' : '#abedf0'} strokeOpacity={i === 0 ? .85 : .24} />
          ))}
        </svg>
      </section>
      <section className="portal-panel">
        <button className="portal-back" type="button" onClick={onBack}><ArrowLeft size={16} /> Back to website</button>
        <div className="portal-box">
          <div className="portal-tag"><Icon size={17} /> {name} access</div>
          <h2>{registering ? 'Create your account' : 'Welcome back'}</h2>
          <p>{registering ? 'Enter your details to get started.' : prompt}</p>
          {onModeChange && (
            <div className="portal-modes" role="group" aria-label={customer ? 'Account options' : 'Staff portal'}>
              {modes.map(([key, label]) => (
                <button key={key} type="button" aria-pressed={mode === key} disabled={loading}
                  onClick={() => mode !== key && onModeChange(key)}>{label}</button>
              ))}
            </div>
          )}
          <form key={mode} onSubmit={onSubmit}>
            {registering ? (
              <>
                <div className="portal-pair">
                  <Field {...fields} name="fullName" label="Full name" icon={UserRound} placeholder="Your name" autoComplete="name" />
                  <Field {...fields} name="phone" label="Mobile number" icon={Phone} type="tel" placeholder="Mobile number" autoComplete="tel" />
                </div>
                <Field {...fields} name="email" label="Email address" icon={Mail} type="email" optional placeholder="you@example.com" autoComplete="email" />
                <div className="portal-pair">
                  <Field {...fields} name="city" label="City" icon={MapPin} optional autoComplete="address-level2" />
                  <Field {...fields} name="monthlyIncome" label="Monthly income" icon={IndianRupee} optional type="number" min="0" />
                </div>
              </>
            ) : (
              <Field {...fields} name={customer ? 'identifier' : 'email'} icon={Mail}
                label={customer ? 'Email or mobile number' : 'Email address'} type={customer ? 'text' : 'email'}
                placeholder={customer ? 'Enter your email or mobile number' : 'you@company.com'} autoComplete="username" />
            )}
            <Field {...fields} name="password" type="password" icon={LockKeyhole}
              label={registering ? 'Create password' : 'Password'} autoComplete={registering ? 'new-password' : 'current-password'}
              placeholder={registering ? 'Choose a password' : 'Enter your password'} />
            {error && <div role="alert" className="portal-error"><CircleAlert size={17} />{error}</div>}
            <button className="portal-submit" type="submit" disabled={loading}>
              {loading ? <><LoaderCircle size={18} className="animate-spin" />{registering ? 'Creating account...' : 'Signing in...'}</>
                : <>{registering ? 'Create account' : 'Sign in'}<ArrowRight size={18} /></>}
            </button>
          </form>
          <div className="portal-help"><Headphones size={16} /> Need help? <a href="mailto:loans@vgsfinance.in">Contact support</a></div>
        </div>
        <footer><a href="/contact#privacy">Privacy Policy</a><span aria-hidden="true" /><a href="/contact#terms">Terms of Service</a></footer>
      </section>
    </main>
  );
}
