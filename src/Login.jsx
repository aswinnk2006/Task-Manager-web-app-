export default function Login({ onLogin }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={onLogin} className="fade-in flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-3xl font-bold text-balance">TaskFlow</h1>
          <p className="text-muted text-pretty">Plan your day. Finish what matters.</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Email
          <input className="field" type="email" name="email" autoComplete="email" placeholder="you@example.com" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Password
          <input className="field" type="password" name="password" autoComplete="current-password" placeholder="Password" />
        </label>
        <button className="primary">Log in</button>
        <p className="text-center text-xs text-muted">Demo login: any email and password will work. Your tasks stay in this browser.</p>
      </form>
    </main>
  );
}
