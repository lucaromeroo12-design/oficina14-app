export default async function Login({ searchParams }) {
  const { e } = await searchParams;
  return (
    <div className="login">
      <form className="card" method="post" action="/api/login">
        <div className="logo" style={{ justifyContent: 'center', marginBottom: 18 }}><span>14</span> Oficina 14</div>
        <label className="campo" style={{ textAlign: 'left' }}>Clave<input type="password" name="clave" autoFocus required /></label>
        {e && <p className="aviso" style={{ color: 'var(--bad)' }}>Clave incorrecta.</p>}
        <button className="btn" style={{ width: '100%' }}>Entrar</button>
      </form>
    </div>
  );
}
