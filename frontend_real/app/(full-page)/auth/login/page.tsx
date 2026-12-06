'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { sciApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useFeedback } from '@/context/FeedbackContext';
import { SciUser } from '@/types/sci';
import styles from './login.module.scss';

const highlights = [
  { icon: 'pi pi-box', title: 'Inventario centralizado', detail: 'Artículos y existencias en un solo lugar.' },
  { icon: 'pi pi-chart-line', title: 'Control en tiempo real', detail: 'Movimientos claros para cada operación.' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const { notify } = useFeedback();
  const [form, setForm] = useState({ nombre_usuario: '', password: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated()) {
      router.replace('/');
    }
  }, [authLoading, isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await sciApi.post('/auth/login', {
        nombre_usuario: form.nombre_usuario,
        password: form.password,
      }) as { token: string; user: SciUser };
      login(data.token, data.user);
      router.push('/');
    } catch (err: any) {
      notify('error', 'No se pudo iniciar sesión', err.message || 'Verifica tu usuario y contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.loginPage}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.gridPattern} aria-hidden="true" />

      <div className={styles.shell}>
        <section className={styles.brandPanel} aria-label="Global Star">
          <div className={styles.brand}>
            <div className={styles.brandMark}><i className="pi pi-box" /></div>
            <div>
              <div className={styles.companyName}>GLOBAL STAR</div>
              <div className={styles.systemName}>INVENTARIO GLOBAL</div>
            </div>
          </div>

          <div className={styles.brandCopy}>
            <span className={styles.eyebrow}>SISTEMA DE CONTROL DE INVENTARIO</span>
            <h1>Tu inventario,<br /><span>siempre bajo control.</span></h1>
            <p>Gestiona existencias, movimientos y recursos de Global Star desde un solo lugar.</p>
          </div>

          <div className={styles.highlights}>
            {highlights.map((item) => (
              <div className={styles.highlight} key={item.title}>
                <span className={styles.highlightIcon}><i className={item.icon} /></span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.loginCard} aria-labelledby="login-title">
          <div className={styles.cardTopline}>
            <span className={styles.secureBadge}><i className="pi pi-shield" /> Acceso seguro</span>
            <span className={styles.cardAccent} aria-hidden="true" />
          </div>

          <div className={styles.formHeading}>
            <h2 id="login-title">Bienvenido</h2>
            <p>Ingresa con la cuenta que te asignó el administrador.</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="login-username">Usuario</label>
              <div className={styles.inputShell}>
                <i className="pi pi-user" aria-hidden="true" />
                <InputText
                  id="login-username"
                  value={form.nombre_usuario}
                  onChange={(e) => setForm({ ...form, nombre_usuario: e.target.value })}
                  placeholder="Tu nombre de usuario"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="login-password">Contraseña</label>
              <div className={`${styles.inputShell} ${styles.passwordShell}`}>
                <i className="pi pi-lock" aria-hidden="true" />
                <Password
                  inputId="login-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  required
                  toggleMask
                  feedback={false}
                  className={styles.passwordControl}
                  inputClassName={styles.passwordInput}
                />
              </div>
            </div>

            <Button
              type="submit"
              label={loading ? 'Ingresando...' : 'Ingresar al sistema'}
              icon={loading ? undefined : 'pi pi-arrow-right'}
              iconPos="right"
              disabled={loading || authLoading}
              loading={loading}
              className={styles.submitButton}
            />
          </form>

          <div className={styles.securityNote}>
            <i className="pi pi-lock" aria-hidden="true" />
            <span>Tu sesión está protegida y es exclusiva para tu cuenta.</span>
          </div>
        </section>
      </div>

      <footer className={styles.footer}>© {new Date().getFullYear()} Global Star · SCI</footer>
    </main>
  );
}
