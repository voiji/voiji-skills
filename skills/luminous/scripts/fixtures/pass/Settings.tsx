export function Settings({ user }) {
  const [newsletter, setNewsletter] = useState(false);
  return (
    <form>
      <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} /> Newsletter
      <input type="checkbox" checked={user.prefs.marketing} onChange={save} /> Marketing emails
      <input type="checkbox" checked={false} /> Promotions
    </form>
  );
}
