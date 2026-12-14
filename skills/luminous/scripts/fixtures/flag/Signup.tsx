export function Signup() {
  const [newsletter, setNewsletter] = useState(true);
  return (
    <form>
      <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} /> Send me the newsletter
      <input type="checkbox" onChange={(e) => track(e)} defaultChecked /> Email me promotions
      <Checkbox defaultChecked name="marketing" /> Marketing emails
      <label>Add me to the mailing list <input type="checkbox" defaultChecked /></label>
    </form>
  );
}
